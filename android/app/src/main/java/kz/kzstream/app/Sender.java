package kz.kzstream.app;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/** Отправка уведомлений на сервер KZStream + журнал последних событий. */
public final class Sender {
    public static final String PREFS = "kzstream";
    private static final ExecutorService POOL = Executors.newSingleThreadExecutor();

    public interface Callback { void done(boolean ok, String message); }

    public static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    public static final String DEFAULT_SERVER = "https://kzstream.online";

    public static String link(Context c) {
        return prefs(c).getString("link", "").trim();
    }

    public static String server(Context c) {
        return prefs(c).getString("server", DEFAULT_SERVER);
    }

    public interface Result { void done(int code, JSONObject json); }

    /** Простой HTTP-запрос к серверу KZStream (в фоне), ответ — JSON. */
    public static void request(final String method, final String url, final JSONObject body, final Result cb) {
        POOL.execute(() -> {
            int code = 0;
            JSONObject json = new JSONObject();
            HttpURLConnection con = null;
            try {
                con = (HttpURLConnection) new URL(url).openConnection();
                con.setConnectTimeout(15000);
                con.setReadTimeout(60000); // бесплатный сервер может «просыпаться» до минуты
                con.setRequestMethod(method);
                con.setRequestProperty("Accept", "application/json");
                if (body != null) {
                    con.setDoOutput(true);
                    con.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                    try (OutputStream os = con.getOutputStream()) { os.write(body.toString().getBytes(StandardCharsets.UTF_8)); }
                }
                code = con.getResponseCode();
                InputStream is = code < 400 ? con.getInputStream() : con.getErrorStream();
                String resp = is == null ? "{}" : new String(readAll(is), StandardCharsets.UTF_8);
                try { json = new JSONObject(resp); } catch (Exception e) { json = new JSONObject(); }
            } catch (Exception e) {
                try { json.put("error", "Нет связи с сервером: " + e.getMessage()); } catch (Exception ignored) { }
            } finally {
                if (con != null) con.disconnect();
            }
            if (cb != null) cb.done(code, json);
        });
    }

    public static void send(final Context ctx, final JSONObject body, final Callback cb) {
        final Context app = ctx.getApplicationContext();
        final String link = link(app);
        if (link.isEmpty()) {
            if (cb != null) cb.done(false, "Ссылка подключения не указана");
            return;
        }
        POOL.execute(() -> {
            String result = "";
            boolean ok = false;
            for (int attempt = 0; attempt < 3 && !ok; attempt++) {
                HttpURLConnection con = null;
                try {
                    con = (HttpURLConnection) new URL(link).openConnection();
                    con.setConnectTimeout(8000);
                    con.setReadTimeout(60000);
                    con.setRequestMethod("POST");
                    con.setDoOutput(true);
                    con.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                    byte[] data = body.toString().getBytes(StandardCharsets.UTF_8);
                    try (OutputStream os = con.getOutputStream()) { os.write(data); }
                    int code = con.getResponseCode();
                    InputStream is = code < 400 ? con.getInputStream() : con.getErrorStream();
                    String resp = is == null ? "" : new String(readAll(is), StandardCharsets.UTF_8);
                    ok = code < 400;
                    result = ok ? describe(resp) : ("Ошибка сервера " + code + ": " + resp);
                    if (code == 404) break; // неверная ссылка — повторять бессмысленно
                } catch (Exception e) {
                    result = "Нет связи: " + e.getMessage();
                    try { Thread.sleep(1500L * (attempt + 1)); } catch (InterruptedException ignored) { }
                } finally {
                    if (con != null) con.disconnect();
                }
            }
            log(app, (ok ? "✓ " : "✗ ") + result);
            if (cb != null) cb.done(ok, result);
        });
    }

    // ===== Очередь донатов: нет интернета или сервер не ответил — донат ждёт на телефоне и уходит позже =====
    private static final ScheduledExecutorService QUEUE = Executors.newSingleThreadScheduledExecutor();
    private static final long KEEP_MS = 6 * 3600000L;
    private static boolean retryPlanned = false;

    private static JSONArray queue(Context c) {
        try { return new JSONArray(prefs(c).getString("queue", "[]")); } catch (Exception e) { return new JSONArray(); }
    }

    /** Донаты, которые ждут отправки: «Kaspi.kz — Пополнение: 500 ₸ …». */
    public static synchronized java.util.List<String> queueText(Context c) {
        java.util.List<String> out = new java.util.ArrayList<>();
        JSONArray q = queue(c);
        for (int i = 0; i < q.length(); i++) {
            JSONObject b = q.optJSONObject(i) == null ? null : q.optJSONObject(i).optJSONObject("body");
            if (b != null) out.add(b.optString("title") + "\n" + b.optString("text"));
        }
        return out;
    }

    public static synchronized int queued(Context c) { return queue(c).length(); }

    public static void enqueue(Context ctx, JSONObject body, long eventAt) {
        final Context app = ctx.getApplicationContext();
        String link = link(app);
        if (link.isEmpty()) { log(app, "Пополнение поймано, но вы не вошли в аккаунт"); return; }
        try {
            JSONObject it = new JSONObject();
            it.put("link", link);
            it.put("at", System.currentTimeMillis());
            it.put("event", eventAt);
            it.put("body", body);
            synchronized (Sender.class) {
                JSONArray q = queue(app);
                q.put(it);
                prefs(app).edit().putString("queue", q.toString()).commit();
            }
        } catch (Exception e) { log(app, "Ошибка очереди: " + e.getMessage()); }
        flush(app);
    }

    public static void flush(Context ctx) {
        final Context app = ctx.getApplicationContext();
        QUEUE.execute(() -> drain(app));
    }

    private static synchronized JSONObject first(Context c) { return queue(c).optJSONObject(0); }

    private static synchronized void dropFirst(Context c, JSONObject it) {
        JSONArray q = queue(c), left = new JSONArray();
        // очередь могли очистить при выходе из аккаунта — убираем только тот донат, который отправляли
        int from = q.length() > 0 && String.valueOf(q.opt(0)).equals(it.toString()) ? 1 : 0;
        for (int i = from; i < q.length(); i++) left.put(q.opt(i));
        prefs(c).edit().putString("queue", left.toString()).commit();
    }

    private static void drain(final Context app) {
        JSONObject it;
        while ((it = first(app)) != null) {
            boolean done;
            String result;
            if (System.currentTimeMillis() - it.optLong("at") > KEEP_MS) { done = true; result = "✗ Донат не отправлен за 6 часов"; }
            else {
                HttpURLConnection con = null;
                try {
                    con = (HttpURLConnection) new URL(it.optString("link")).openConnection();
                    con.setConnectTimeout(10000);
                    con.setReadTimeout(60000);
                    con.setRequestMethod("POST");
                    con.setDoOutput(true);
                    con.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                    // возраст уведомления: старый донат сервер запишет, но алерт уже не покажет
                    JSONObject b = new JSONObject(it.optJSONObject("body").toString());
                    b.put("age", Math.max(0, (System.currentTimeMillis() - it.optLong("event", it.optLong("at"))) / 1000));
                    try (OutputStream os = con.getOutputStream()) { os.write(b.toString().getBytes(StandardCharsets.UTF_8)); }
                    int code = con.getResponseCode();
                    InputStream is = code < 400 ? con.getInputStream() : con.getErrorStream();
                    String resp = is == null ? "" : new String(readAll(is), StandardCharsets.UTF_8);
                    boolean ours = resp.trim().startsWith("{"); // страница-заглушка хостинга — не ответ KZStream
                    done = ours && (code < 400 || code == 400 || code == 404);
                    result = code < 400 && ours ? "✓ " + describe(resp) : "✗ Сервер ответил " + code + (done ? "" : " — повторим");
                } catch (Exception e) {
                    done = false;
                    result = "✗ Нет связи — донат сохранён, отправим позже";
                } finally {
                    if (con != null) con.disconnect();
                }
            }
            log(app, result);
            if (!done) {
                if (!retryPlanned) {
                    retryPlanned = true;
                    QUEUE.schedule(() -> { retryPlanned = false; drain(app); }, 10, TimeUnit.SECONDS);
                }
                return;
            }
            dropFirst(app, it);
        }
    }

    private static String describe(String resp) {
        try {
            JSONObject j = new JSONObject(resp);
            if (j.has("message")) return j.optString("message") + " (" + j.optString("nick") + ")";
            if (j.optBoolean("duplicate")) return "повтор, пропущено";
            String r = j.optString("result");
            if ("ignored".equals(r)) return "не перевод, пропущено";
            JSONObject d = j.optJSONObject("donation");
            if (d != null) return "донат " + d.optString("name") + " — " + d.optInt("amount") + " ₸";
            return r;
        } catch (Exception e) { return resp; }
    }

    private static byte[] readAll(InputStream is) throws java.io.IOException {
        java.io.ByteArrayOutputStream bos = new java.io.ByteArrayOutputStream();
        byte[] buf = new byte[4096];
        int n;
        while ((n = is.read(buf)) > 0) bos.write(buf, 0, n);
        return bos.toByteArray();
    }

    public static synchronized void log(Context c, String line) {
        SharedPreferences p = prefs(c);
        String time = new SimpleDateFormat("dd.MM HH:mm", Locale.getDefault()).format(new Date());
        String old = p.getString("log", "");
        String all = time + "  " + line + "\n" + old;
        String[] lines = all.split("\n");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < Math.min(lines.length, 60); i++) sb.append(lines[i]).append('\n');
        p.edit().putString("log", sb.toString()).apply();
    }
}

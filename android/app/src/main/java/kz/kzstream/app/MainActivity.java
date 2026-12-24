package kz.kzstream.app;

import android.app.Activity;
import android.app.Dialog;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ComponentName;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.NumberFormat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final int HOME = 0, JOURNAL = 1, STATS = 2, SETTINGS = 3;
    private static final String[] RANGES = {"today", "7d", "30d", "year"};

    private final Handler ui = new Handler(Looper.getMainLooper());
    private Ui u;
    private FrameLayout frame;
    private LinearLayout page, live, nums, lastList;
    private int tab = HOME, seg = 0, range = 1;
    private boolean connecting, updateAsked;
    private String liveKey = "";
    private JSONObject me = new JSONObject(), update;
    private final Runnable refresher = new Runnable() {
        @Override public void run() { loadMe(); ui.postDelayed(this, 15000); }
    };
    /** Статус приёма меняется сам (телефон отключил или вернул службу) — следим каждые 2 секунды. */
    private final Runnable watcher = new Runnable() {
        @Override public void run() { if (tab == HOME) { fillLive(false); fillNums(); } ui.postDelayed(this, 2000); }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        u = new Ui(this);
        getWindow().setStatusBarColor(Ui.BG);
        getWindow().setNavigationBarColor(Ui.BG);
        if (Build.VERSION.SDK_INT >= 33) {
            try { requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 1); } catch (Exception ignored) { }
        }
        if (b != null) tab = b.getInt("tab", HOME);
        show();
    }

    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putInt("tab", tab); }

    private boolean logged() { return !Sender.link(this).isEmpty(); }

    @Override
    protected void onResume() {
        super.onResume();
        if (!logged()) return;
        KeepAliveService.start(this);
        if (KaspiListener.hasAccess(this) && !KaspiListener.connected) KaspiListener.rebind(this);
        if (connecting) { connecting = false; afterSettings(); }
        if (tab == SETTINGS) show();
        ui.removeCallbacks(refresher);
        ui.removeCallbacks(watcher);
        ui.post(refresher);
        ui.post(watcher);
    }

    @Override
    protected void onPause() {
        super.onPause();
        ui.removeCallbacks(refresher);
        ui.removeCallbacks(watcher);
    }

    @Override
    public void onBackPressed() {
        if (logged() && tab != HOME) go(HOME); else super.onBackPressed();
    }

    private void go(int t) { tab = t; show(); }

    private boolean gone() { return isFinishing() || isDestroyed(); }

    // ================= КАРКАС =================
    private void show() {
        frame = new FrameLayout(this);
        frame.addView(new Ui.Back(this), new FrameLayout.LayoutParams(-1, -1));
        ScrollView scroll = new ScrollView(this);
        scroll.setVerticalScrollBarEnabled(false);
        scroll.setFillViewport(true);
        page = u.col();
        scroll.addView(page);
        frame.addView(scroll, new FrameLayout.LayoutParams(-1, -1));
        live = nums = lastList = null;
        if (!logged()) {
            page.setPadding(u.dp(20), u.dp(40), u.dp(20), u.dp(30));
            login();
        } else {
            page.setPadding(u.dp(16), u.dp(18), u.dp(16), u.dp(112));
            if (tab == HOME) home(); else if (tab == JOURNAL) journal(); else if (tab == STATS) stats(); else settings();
            View fade = new View(this); // список плавно гаснет под нижним меню
            fade.setBackground(new android.graphics.drawable.GradientDrawable(android.graphics.drawable.GradientDrawable.Orientation.BOTTOM_TOP, new int[]{0xFF07080D, 0xE607080D, 0x0007080D}));
            frame.addView(fade, new FrameLayout.LayoutParams(-1, u.dp(112), Gravity.BOTTOM));
            frame.addView(nav(), navLp());
        }
        setContentView(frame);
    }

    private FrameLayout.LayoutParams navLp() {
        FrameLayout.LayoutParams p = new FrameLayout.LayoutParams(-1, u.dp(72), Gravity.BOTTOM);
        p.setMargins(u.dp(14), 0, u.dp(14), u.dp(14));
        return p;
    }

    private View nav() {
        LinearLayout n = u.row();
        n.setBackground(u.box(0xFF14161F, 0x2EFFFFFF, 26));
        n.setPadding(u.dp(6), u.dp(6), u.dp(6), u.dp(6));
        n.setElevation(u.dp(12));
        int[] ic = {R.drawable.i_home, R.drawable.i_clock, R.drawable.i_chart, R.drawable.i_settings};
        String[] nm = {"Главная", "Журнал", "Статистика", "Настройки"};
        for (int i = 0; i < 4; i++) {
            final int t = i;
            boolean on = i == tab;
            LinearLayout c = u.col();
            c.setGravity(Gravity.CENTER);
            if (on) c.setBackground(u.box(Ui.alpha(Ui.RED, .18f), Ui.alpha(Ui.RED, .45f), 21));
            c.addView(u.icon(ic[i], on ? 0xFFFF7A6B : Ui.MUTED, 22));
            TextView l = u.one(u.text(nm[i], 11, on ? 0xFFFF8F7E : Ui.MUTED, true));
            l.setTextSize(android.util.TypedValue.COMPLEX_UNIT_DIP, 11);
            l.setPadding(0, u.dp(5), 0, 0);
            c.addView(l, Ui.lp(-2, -2));
            c.setContentDescription(nm[i]);
            c.setOnClickListener(v -> { if (tab != t) go(t); });
            n.addView(c, new LinearLayout.LayoutParams(0, -1, 1f));
        }
        return n;
    }

    private void title(String s) { page.addView(u.text(s, 32, Ui.INK, true)); }

    // ================= ВХОД =================
    private void login() {
        page.setGravity(Gravity.CENTER_HORIZONTAL);
        page.addView(u.logo(84));
        TextView t = u.text("KZStream", 32, Ui.INK, true);
        LinearLayout.LayoutParams tp = Ui.lp(-2, -2);
        tp.topMargin = u.dp(16);
        page.addView(t, tp);
        TextView s = u.text("Донаты с банков Казахстана на ваш стрим", 15, Ui.MUTED, false);
        s.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams sp = Ui.lp(-2, -2);
        sp.topMargin = u.dp(8);
        page.addView(s, sp);

        LinearLayout c = u.card(26);
        c.addView(u.text("Вход", 22, Ui.INK, true));
        TextView h = u.text("Тот же email и пароль, что на сайте", 14, Ui.MUTED, false);
        h.setLayoutParams(u.full(6));
        c.addView(h);
        final EditText email = input("Email или ник", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS);
        final EditText pass = input("Пароль", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        c.addView(email);
        c.addView(pass);
        final LinearLayout go = u.button("Войти", Ui.MAIN, 0, null);
        final TextView label = go.findViewWithTag("label");
        go.setOnClickListener(v -> {
            String e = email.getText().toString().trim(), p = pass.getText().toString();
            if (e.isEmpty() || p.isEmpty()) { toast("Введите email и пароль"); return; }
            go.setEnabled(false);
            label.setText("Вход… (до 1 минуты)");
            try {
                JSONObject body = new JSONObject();
                body.put("email", e);
                body.put("password", p);
                Sender.request("POST", Sender.server(this) + "/api/app/login", body, (code, j) -> ui.post(() -> {
                    if (gone()) return;
                    go.setEnabled(true);
                    label.setText("Войти");
                    if (code == 200 && j.optBoolean("ok")) {
                        Sender.prefs(this).edit()
                                .putString("link", j.optString("ingest"))
                                .putString("token", j.optString("token"))
                                .putString("nick", j.optString("nick"))
                                .putString("plan", j.optString("plan"))
                                .putLong("since", System.currentTimeMillis())
                                .putBoolean("paused", false)
                                .apply();
                        Sender.log(this, "Вход выполнен: " + j.optString("nick"));
                        tab = HOME;
                        show();
                        onResume();
                    } else toast(j.optString("error", "Ошибка входа"));
                }));
            } catch (Exception ex) { go.setEnabled(true); }
        });
        c.addView(go);
        c.addView(u.button("Регистрация на сайте", Ui.SOFT, 0, v -> open(Sender.server(this) + "/")));
        page.addView(c);

        TextView adv = u.text("Сервер: " + Sender.server(this), 11, 0xFF5A6078, false);
        adv.setPadding(0, u.dp(18), 0, 0);
        adv.setOnLongClickListener(v -> { askServer(); return true; });
        page.addView(adv, Ui.lp(-2, -2));
    }

    private void askServer() {
        LinearLayout b = u.col();
        final EditText e = input("https://...", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        e.setText(Sender.server(this));
        b.addView(e);
        final Dialog[] d = new Dialog[1];
        b.addView(u.button("Сохранить", Ui.MAIN, 0, v -> {
            String x = e.getText().toString().trim().replaceAll("/+$", "");
            if (x.startsWith("http")) Sender.prefs(this).edit().putString("server", x).apply();
            d[0].dismiss();
            show();
        }));
        d[0] = u.sheet("Адрес сервера", null, b);
    }

    // ================= ГЛАВНАЯ =================
    private void home() {
        LinearLayout head = u.row();
        head.addView(u.logo(44));
        LinearLayout hv = u.col();
        hv.addView(u.one(u.text("KZStream", 22, Ui.INK, true)));
        TextView nk = u.one(u.text(Sender.prefs(this).getString("nick", ""), 13, Ui.MUTED, false));
        nk.setPadding(0, u.dp(4), 0, 0);
        hv.addView(nk);
        LinearLayout.LayoutParams hp = u.grow();
        hp.leftMargin = u.dp(12);
        hp.rightMargin = u.dp(10);
        head.addView(hv, hp);
        head.addView(u.pill(plan().toUpperCase(), Ui.ORANGE, v -> open(Sender.server(this) + "/app")));
        page.addView(head);

        if (update != null) page.addView(updateCard());

        live = u.card(18);
        page.addView(live);
        fillLive(true);

        nums = u.card(12);
        nums.setOrientation(LinearLayout.HORIZONTAL);
        page.addView(nums);
        fillNums();

        page.addView(u.section("Действия"));
        page.addView(u.pair(
                u.tile(R.drawable.i_heart, Ui.RED, "Тестовый донат", v -> testDonation()),
                u.tile(R.drawable.i_trophy, Ui.YELLOW, "Сбросить ТОП", v -> topSheet())));
        page.addView(u.pair(
                u.tile(R.drawable.i_skip, Ui.ORANGE, "Скип алерта", v -> skip("alert", "Алерт пропущен")),
                u.tile(R.drawable.i_mic, Ui.VIOLET, "Скип озвучки", v -> skip("voice", "Озвучка пропущена"))));
        page.addView(u.pair(
                u.tile(R.drawable.i_video, Ui.CYAN, "Скип видео", v -> skip("media", null)),
                u.tile(R.drawable.i_cabinet, Ui.GREEN, "Кабинет", v -> open(Sender.server(this) + "/app"))));

        page.addView(u.section("Последние донаты"));
        lastList = u.card(10);
        page.addView(lastList);
        fillLast();
    }

    private String plan() { return Sender.prefs(this).getString("plan", "").split("\n")[0]; }

    /** Главная карточка: приём идёт / остановлен / нет доступа. Одна понятная кнопка на каждое состояние. */
    private void fillLive(boolean force) {
        if (live == null) return;
        final boolean access = KaspiListener.hasAccess(this), on = access && KaspiListener.connected, paused = KaspiListener.paused(this);
        String key = access + "|" + on + "|" + paused;
        if (!force && key.equals(liveKey)) return;
        liveKey = key;
        live.removeAllViews();
        int color = !access ? Ui.RED : paused ? Ui.MUTED : on ? Ui.GREEN : Ui.YELLOW;
        String big = !access ? "Нет доступа к уведомлениям" : paused ? "Приём остановлен" : on ? "Приём идёт" : "Подключаемся…";
        String small = !access ? "Приложение не видит пополнения, алертов не будет. Нажмите кнопку и включите KZStream."
                : paused ? "Пополнения не отправляются на стрим" : on ? "Ловим пополнения банков" : "Если не подключилось за минуту — нажмите кнопку";
        LinearLayout r = u.row();
        r.addView(u.chip(access && !paused ? R.drawable.i_bell : R.drawable.i_belloff, color, 48));
        LinearLayout t = u.col();
        t.addView(u.text(big, 18, Ui.INK, true));
        TextView sm = u.text(small, 13, Ui.MUTED, false);
        sm.setPadding(0, u.dp(5), 0, 0);
        t.addView(sm);
        LinearLayout.LayoutParams p = u.grow();
        p.leftMargin = u.dp(14);
        r.addView(t, p);
        live.addView(r);
        live.setBackground(u.box(0xD914161F, Ui.alpha(color, .5f), 22));
        LinearLayout b;
        if (!access) b = u.button("Подключить", Ui.MAIN, R.drawable.i_bell, v -> connectCatch());
        else if (paused) b = u.button("Запустить", Ui.GO, R.drawable.i_play, v -> setPaused(false));
        else if (on) b = u.button("Остановить", Ui.SOFT, R.drawable.i_stop, v -> askStop());
        else b = u.button("Переподключить", Ui.MAIN, R.drawable.i_refresh, v -> reconnect());
        ((LinearLayout.LayoutParams) b.getLayoutParams()).topMargin = u.dp(16);
        live.addView(b);
        if (!access && Build.VERSION.SDK_INT >= 33) live.addView(u.button("Не включается?", Ui.SOFT, 0, v -> restrictedHelp()));
    }

    private void askStop() {
        LinearLayout b = u.col();
        final Dialog[] d = new Dialog[1];
        b.addView(u.button("Остановить приём", Ui.MAIN, 0, v -> { d[0].dismiss(); setPaused(true); }));
        b.addView(u.button("Отмена", Ui.SOFT, 0, v -> d[0].dismiss()));
        d[0] = u.sheet("Остановить приём?", "Пополнения, которые придут, пока приём остановлен, не попадут на стрим и в статистику.", b);
    }

    private void setPaused(boolean p) {
        Sender.prefs(this).edit().putBoolean("paused", p).putLong("since", System.currentTimeMillis()).apply();
        Sender.log(this, p ? "Приём остановлен" : "Приём запущен");
        if (p) KeepAliveService.stop(this);
        else { KeepAliveService.start(this); if (!KaspiListener.connected) KaspiListener.rebind(this); }
        fillLive(true);
    }

    private String numsKey = "";

    private void fillNums() {
        if (nums == null) return;
        String[] v = {String.valueOf(me.optInt("today_count")), String.valueOf(Sender.queued(this)), money(me.optInt("today"))};
        String key = String.join("|", v);
        if (nums.getChildCount() > 0 && key.equals(numsKey)) return;
        numsKey = key;
        nums.removeAllViews();
        String[] n = {"Сегодня", "Очередь", "Сумма"};
        int[] c = {Ui.INK, Sender.queued(this) > 0 ? Ui.YELLOW : Ui.INK, Ui.ORANGE};
        for (int i = 0; i < 3; i++) {
            LinearLayout x = u.col();
            x.setGravity(Gravity.CENTER);
            x.addView(u.one(u.text(v[i], 22, c[i], true)), Ui.lp(-2, -2));
            TextView l = u.text(n[i], 13, Ui.MUTED, false);
            l.setPadding(0, u.dp(6), 0, 0);
            x.addView(l, Ui.lp(-2, -2));
            nums.addView(x, new LinearLayout.LayoutParams(0, -2, i == 2 ? 1.5f : 1f));
            if (i < 2) { View d = new View(this); d.setBackgroundColor(Ui.LINE); nums.addView(d, Ui.lp(Math.max(1, u.dp(1)), u.dp(40))); }
        }
    }

    private void fillLast() {
        if (lastList == null) return;
        lastList.removeAllViews();
        JSONArray a = me.optJSONArray("last");
        if (a == null || a.length() == 0) { lastList.addView(u.text(a == null ? "Загрузка…" : "Донатов пока нет", 14, Ui.MUTED, false)); return; }
        for (int i = 0; i < Math.min(3, a.length()); i++) donation(lastList, a.optJSONObject(i));
        if (a.length() > 3) lastList.addView(u.button("Весь журнал", Ui.SOFT, 0, v -> { seg = 0; go(JOURNAL); }));
    }

    private void donation(LinearLayout box, JSONObject d) {
        if (d == null) return;
        LinearLayout r = u.row();
        r.setPadding(0, u.dp(box.getChildCount() == 0 ? 0 : 14), 0, 0);
        LinearLayout c = u.col();
        c.addView(u.one(u.text(d.optString("name"), 16, Ui.INK, true)));
        String m = d.optString("message").trim();
        TextView s = u.text(time(d.optLong("done_at")) + (m.isEmpty() ? "" : "  ·  " + m), 13, Ui.MUTED, false);
        s.setPadding(0, u.dp(5), 0, 0);
        s.setMaxLines(3);
        c.addView(s);
        LinearLayout.LayoutParams p = u.grow();
        p.rightMargin = u.dp(12);
        r.addView(c, p);
        r.addView(u.text(money(d.optInt("amount")), 16, Ui.ORANGE, true));
        box.addView(r);
    }

    private static String time(long t) {
        if (t <= 0) return "";
        SimpleDateFormat day = new SimpleDateFormat("dd.MM", Locale.getDefault());
        String d = day.format(new Date(t));
        return (d.equals(day.format(new Date())) ? "" : d + " ") + new SimpleDateFormat("HH:mm", Locale.getDefault()).format(new Date(t));
    }

    private void loadMe() {
        String token = Sender.prefs(this).getString("token", "");
        if (token.isEmpty()) return;
        Sender.request("GET", Sender.server(this) + "/api/app/me/" + token + "?v=6", null, (code, j) -> ui.post(() -> {
            if (gone() || !logged()) return;
            if (code == 404 && j.has("error")) { toast("Сессия устарела — войдите снова"); logout(); return; }
            if (code != 200) return;
            boolean same = String.valueOf(j.optJSONArray("last")).equals(String.valueOf(me.optJSONArray("last")));
            me = j;
            String pl = j.optString("plan");
            if (!pl.equals(Sender.prefs(this).getString("plan", ""))) { Sender.prefs(this).edit().putString("plan", pl).apply(); if (tab == HOME || tab == SETTINGS) { show(); return; } }
            fillNums();
            if (!same) fillLast();
        }));
        checkUpdate();
    }

    // ================= ЖУРНАЛ =================
    private void journal() {
        title("Журнал");
        final int q = Sender.queued(this);
        page.addView(u.segment(new String[]{"История", q > 0 ? "Очередь " + q : "Очередь", "События"}, seg, i -> { seg = i; show(); }));
        final LinearLayout c = u.card(14);
        page.addView(c);
        if (seg == 0) {
            c.addView(u.text("Загрузка…", 14, Ui.MUTED, false));
            overview("today", 50, j -> {
                c.removeAllViews();
                JSONArray a = j == null ? null : j.optJSONArray("recent");
                if (a == null) { c.addView(u.text("Нет связи с сервером. Откройте вкладку ещё раз.", 14, Ui.MUTED, false)); return; }
                if (a.length() == 0) c.addView(u.text("Донатов пока нет", 14, Ui.MUTED, false));
                for (int i = 0; i < a.length(); i++) donation(c, a.optJSONObject(i));
            });
        } else if (seg == 1) {
            List<String> l = Sender.queueText(this);
            c.addView(u.text(l.isEmpty() ? "Очередь пустая — всё отправлено" : "Ждут связи с сервером, отправятся сами:", 14, Ui.MUTED, false));
            for (String x : l) { TextView t = u.text(x, 14, Ui.INK, false); t.setLayoutParams(u.full(14)); c.addView(t); }
            if (!l.isEmpty()) c.addView(u.button("Отправить сейчас", Ui.MAIN, R.drawable.i_send, v -> { Sender.flush(this); ui.postDelayed(() -> { if (!gone() && tab == JOURNAL) show(); }, 2500); }));
        } else {
            String l = Sender.prefs(this).getString("log", "").trim();
            TextView t = u.text(l.isEmpty() ? "Пока пусто" : l, 13, 0xFFC5C9DA, false);
            t.setLineSpacing(u.dp(7), 1f);
            t.setTextIsSelectable(true);
            c.addView(t);
        }
    }

    // ================= СТАТИСТИКА =================
    private interface Got { void on(JSONObject j); }

    private void overview(String r, int n, Got cb) {
        final LinearLayout at = page;
        Sender.request("GET", Sender.server(this) + "/api/app/" + Sender.prefs(this).getString("token", "") + "/overview?range=" + r + "&n=" + n, null,
                (code, j) -> ui.post(() -> { if (!gone() && page == at) cb.on(code == 200 ? j : null); }));
    }

    private void stats() {
        title("Статистика");
        page.addView(u.segment(new String[]{"Сегодня", "7 дней", "30 дней", "Год"}, range, i -> { range = i; show(); }));
        final LinearLayout c = u.card(14);
        page.addView(c);
        c.addView(u.text("Загрузка…", 14, Ui.MUTED, false));
        overview(RANGES[range], 6, j -> {
            c.removeAllViews();
            if (j == null) { c.addView(u.text("Нет связи с сервером. Откройте вкладку ещё раз.", 14, Ui.MUTED, false)); return; }
            JSONArray s = j.optJSONArray("series");
            int n = s == null ? 0 : s.length(), sum = 0, cnt = 0;
            int[] v = new int[n];
            String[] lab = new String[n];
            for (int i = 0; i < n; i++) {
                JSONObject o = s.optJSONObject(i);
                v[i] = o.optInt("sum");
                sum += v[i];
                cnt += o.optInt("cnt");
                lab[i] = o.optString("label");
            }
            c.addView(u.text(money(sum), 34, Ui.ORANGE, true));
            TextView k = u.text("Донатов: " + cnt + (cnt > 0 ? "  ·  средний " + money(Math.round((float) sum / cnt)) : ""), 14, Ui.MUTED, false);
            k.setLayoutParams(u.full(8));
            c.addView(k);
            LinearLayout.LayoutParams bp = Ui.lp(-1, u.dp(170));
            bp.topMargin = u.dp(18);
            c.addView(new Ui.Bars(this, v, lab, u.medium), bp);

            JSONObject cards = j.optJSONObject("cards");
            if (cards != null) {
                page.addView(u.pair(small("Этот месяц", cards.optJSONObject("month")), small("Прошлый месяц", cards.optJSONObject("prev"))));
                page.addView(u.pair(small("За 7 дней", cards.optJSONObject("week")), small("За всё время", cards.optJSONObject("all"))));
            }
            page.addView(u.section("Топ месяца"));
            LinearLayout t = u.card(10);
            page.addView(t);
            JSONArray top = j.optJSONArray("top");
            if (top == null || top.length() == 0) t.addView(u.text("В этом месяце донатов ещё не было", 14, Ui.MUTED, false));
            else for (int i = 0; i < top.length(); i++) {
                JSONObject o = top.optJSONObject(i);
                LinearLayout r = u.row();
                r.setPadding(0, u.dp(i == 0 ? 0 : 14), 0, 0);
                TextView num = u.text(String.valueOf(i + 1), 16, i == 0 ? Ui.YELLOW : Ui.MUTED, true);
                r.addView(num, Ui.lp(u.dp(28), -2));
                LinearLayout.LayoutParams p = u.grow();
                p.rightMargin = u.dp(12);
                r.addView(u.one(u.text(o.optString("name"), 16, Ui.INK, true)), p);
                r.addView(u.text(money(o.optInt("total")), 16, Ui.ORANGE, true));
                t.addView(r);
            }
        });
    }

    private View small(String name, JSONObject o) {
        LinearLayout c = u.card(0);
        c.addView(u.text(name, 13, Ui.MUTED, false));
        TextView v = u.one(u.text(money(o == null ? 0 : o.optInt("s")), 19, Ui.INK, true));
        v.setLayoutParams(u.full(8));
        c.addView(v);
        TextView k = u.text("донатов: " + (o == null ? 0 : o.optInt("c")), 12, Ui.MUTED, false);
        k.setLayoutParams(u.full(6));
        c.addView(k);
        return c;
    }

    // ================= НАСТРОЙКИ =================
    private void settings() {
        title("Настройки");
        LinearLayout acc = u.card(18);
        acc.setOrientation(LinearLayout.HORIZONTAL);
        acc.setGravity(Gravity.CENTER_VERTICAL);
        String nick = Sender.prefs(this).getString("nick", "");
        TextView av = u.text(nick.isEmpty() ? "K" : nick.substring(0, 1).toUpperCase(), 22, Color.WHITE, true);
        av.setGravity(Gravity.CENTER);
        android.graphics.drawable.GradientDrawable g = new android.graphics.drawable.GradientDrawable(android.graphics.drawable.GradientDrawable.Orientation.TL_BR, new int[]{0xFFFF3B5C, 0xFFFF7A45});
        g.setShape(android.graphics.drawable.GradientDrawable.OVAL);
        av.setBackground(g);
        acc.addView(av, Ui.lp(u.dp(52), u.dp(52)));
        LinearLayout n = u.col();
        n.addView(u.one(u.text(nick, 18, Ui.INK, true)));
        TextView pl = u.text("Тариф " + plan(), 14, Ui.MUTED, false);
        pl.setPadding(0, u.dp(5), 0, 0);
        n.addView(pl);
        LinearLayout.LayoutParams np = u.grow();
        np.leftMargin = u.dp(14);
        np.rightMargin = u.dp(10);
        acc.addView(n, np);
        acc.addView(u.pill("Тарифы", Ui.ORANGE, v -> open(Sender.server(this) + "/app#billing")));
        page.addView(acc);

        page.addView(u.section("Приём"));
        LinearLayout l = u.list();
        u.item(l, R.drawable.i_bank, Ui.CYAN, "Банки", KaspiListener.banksOn(this) + " из " + KaspiListener.BANKS.length, Ui.MUTED, R.drawable.i_chev, v -> banksSheet());
        u.item(l, R.drawable.i_check, Ui.GREEN, "Проверить ловлю", null, 0, R.drawable.i_chev, v -> checkCatch());
        long at = Sender.prefs(this).getLong("bankAt", 0);
        u.item(l, R.drawable.i_clock, Ui.VIOLET, "Последнее от банка", at == 0 ? "ещё не было" : time(at), Ui.MUTED, 0, null);
        page.addView(l);
        TextView hint = u.text("В приложении банка тоже должны быть включены уведомления о пополнениях.", 13, Ui.MUTED, false);
        LinearLayout.LayoutParams hp = u.full(10);
        hp.leftMargin = hp.rightMargin = u.dp(4);
        page.addView(hint, hp);

        page.addView(u.section("Телефон"));
        l = u.list();
        boolean access = KaspiListener.hasAccess(this), bat = batteryFree();
        u.item(l, access ? R.drawable.i_bell : R.drawable.i_belloff, Ui.YELLOW, "Доступ к уведомлениям", access ? "Есть" : "Нет", access ? Ui.GREEN : Ui.RED, R.drawable.i_chev, v -> connectCatch());
        u.item(l, R.drawable.i_battery, Ui.ORANGE, "Работа в фоне", bat ? "Разрешена" : "Ограничена", bat ? Ui.GREEN : Ui.ORANGE, bat ? 0 : R.drawable.i_chev, bat ? null : v -> askBattery());
        u.item(l, R.drawable.i_refresh, Ui.VIOLET, "Автозапуск", "Открыть", Ui.MUTED, R.drawable.i_chev, v -> autostart());
        if (Build.VERSION.SDK_INT >= 33) u.item(l, R.drawable.i_lock, Ui.CYAN, "Доступ не включается?", null, 0, R.drawable.i_chev, v -> restrictedHelp());
        page.addView(l);

        page.addView(u.section("Приложение"));
        l = u.list();
        String ver = "";
        try { ver = getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception ignored) { }
        u.item(l, R.drawable.i_info, Ui.CYAN, "Версия " + ver, update == null ? null : "есть новая", Ui.GREEN, update == null ? 0 : R.drawable.i_ext, update == null ? null : v -> open(updateUrl()));
        u.item(l, R.drawable.i_send, Ui.CYAN, "Поддержка", "Telegram", Ui.MUTED, R.drawable.i_ext, v -> open("https://t.me/raulanrip"));
        u.item(l, R.drawable.i_news, Ui.YELLOW, "Новости", "Telegram", Ui.MUTED, R.drawable.i_ext, v -> open("https://t.me/KZstream1"));
        u.item(l, R.drawable.i_logout, Ui.RED, "Выйти из аккаунта", null, 0, 0, v -> askLogout());
        page.addView(l);
    }

    private void askLogout() {
        LinearLayout b = u.col();
        final Dialog[] d = new Dialog[1];
        b.addView(u.button("Выйти", Ui.MAIN, 0, v -> { d[0].dismiss(); logout(); }));
        b.addView(u.button("Отмена", Ui.SOFT, 0, v -> d[0].dismiss()));
        d[0] = u.sheet("Выйти из аккаунта?", "Пополнения перестанут приходить на стрим, пока вы не войдёте снова.", b);
    }

    private void logout() {
        Sender.prefs(this).edit().remove("link").remove("token").remove("nick").remove("plan").remove("queue").apply();
        KeepAliveService.stop(this);
        me = new JSONObject();
        tab = HOME;
        show();
    }

    private void banksSheet() {
        LinearLayout b = u.col();
        for (final String[] k : KaspiListener.BANKS) b.addView(toggle(k[0], KaspiListener.bankOn(this, k[0]), on -> {
            StringBuilder off = new StringBuilder();
            for (String[] x : KaspiListener.BANKS)
                if (x[0].equals(k[0]) ? !on : !KaspiListener.bankOn(this, x[0])) off.append(off.length() > 0 ? "," : "").append(x[0]);
            Sender.prefs(this).edit().putString("banksOff", off.toString()).apply();
        }));
        b.addView(toggle("Другие приложения с суммой в ₸", !Sender.prefs(this).getBoolean("onlyBanks", true), on ->
                Sender.prefs(this).edit().putBoolean("onlyBanks", !on).apply()));
        final Dialog[] d = new Dialog[1];
        b.addView(u.button("Готово", Ui.MAIN, 0, v -> d[0].dismiss()));
        d[0] = u.sheet("Банки", "С каких банков показывать пополнения на стриме", b);
        d[0].setOnDismissListener(x -> { if (!gone() && tab == SETTINGS) show(); });
    }

    private interface Flip { void on(boolean v); }

    private View toggle(String name, boolean on, Flip cb) {
        LinearLayout r = u.row();
        r.setPadding(0, u.dp(6), 0, u.dp(6));
        r.setMinimumHeight(u.dp(48));
        r.addView(u.text(name, 16, Ui.INK, true), u.grow());
        final Switch s = new Switch(this);
        s.setContentDescription(name);
        s.setChecked(on);
        int[][] st = {{android.R.attr.state_checked}, {}};
        s.setThumbTintList(new android.content.res.ColorStateList(st, new int[]{Color.WHITE, 0xFFB6BACB}));
        s.setTrackTintList(new android.content.res.ColorStateList(st, new int[]{Ui.RED, 0xFF3A3E50}));
        s.setOnCheckedChangeListener((v, x) -> cb.on(x));
        r.setOnClickListener(v -> s.toggle());
        r.addView(s);
        return r;
    }

    private void topSheet() {
        LinearLayout b = u.col();
        final Dialog[] d = new Dialog[1];
        String[][] p = {{"day", "ТОП дня"}, {"month", "ТОП месяца"}, {"all", "ТОП за всё время"}};
        for (String[] x : p) b.addView(u.button(x[1], Ui.SOFT, R.drawable.i_trophy, v -> { d[0].dismiss(); resetAsk(x[0], x[1]); }));
        d[0] = u.sheet("Какой ТОП сбросить?", "Донаты не удаляются — ТОП просто начнётся заново.", b);
    }

    private void resetAsk(String period, String name) {
        LinearLayout b = u.col();
        final Dialog[] d = new Dialog[1];
        b.addView(u.button("Сбросить", Ui.MAIN, 0, v -> { d[0].dismiss(); resetTop(period, name); }));
        b.addView(u.button("Отмена", Ui.SOFT, 0, v -> d[0].dismiss()));
        d[0] = u.sheet("Сбросить " + name + "?", "ТОП начнётся с нуля.", b);
    }

    private void resetTop(String period, String name) {
        try {
            JSONObject b = new JSONObject();
            b.put("period", period);
            Sender.request("POST", Sender.server(this) + "/api/app/" + Sender.prefs(this).getString("token", "") + "/top-reset", b, (code, j) -> ui.post(() ->
                    toast(code == 200 ? name + " сброшен ✓" : j.optString("error", "Не получилось, проверьте интернет"))));
        } catch (Exception ignored) { }
    }

    /** Автозапуск у каждого производителя спрятан в своём месте; не нашли — открываем страницу приложения. */
    private void autostart() {
        String[][] c = {
                {"com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"},
                {"com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
                {"com.hihonor.systemmanager", "com.hihonor.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
                {"com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity"},
                {"com.oplus.safecenter", "com.oplus.safecenter.startupapp.StartupAppListActivity"},
                {"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"},
                {"com.transsion.phonemaster", "com.cyin.himgr.autostart.AutoStartActivity"}};
        for (String[] x : c) try {
            startActivity(new Intent().setComponent(new ComponentName(x[0], x[1])));
            toast("Включите KZStream в списке");
            return;
        } catch (Exception ignored) { }
        toast("Откройте «Батарея» и выберите «Без ограничений»");
        appInfo();
    }

    private void appInfo() {
        try { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (Exception ignored) { }
    }

    private void skip(String what, String okMsg) {
        try {
            JSONObject b = new JSONObject();
            b.put("what", what);
            Sender.request("POST", Sender.server(this) + "/api/app/" + Sender.prefs(this).getString("token", "") + "/skip", b, (code, j) -> ui.post(() -> {
                if (code != 200) { toast(j.optString("error", "Не получилось, проверьте интернет")); return; }
                if ("media".equals(what)) toast(j.optBoolean("skipped") ? "Видео пропущено — включается следующее" : "Очередь видео пустая");
                else toast(okMsg);
            }));
        } catch (Exception ignored) { }
    }

    private void testDonation() {
        toast("Отправляем тестовый донат 1 000 ₸…");
        try {
            JSONObject j = new JSONObject();
            j.put("title", "Kaspi.kz");
            j.put("text", "Перевод 1 000 ₸ от Тест Т.\nПривет! Это тестовый донат из приложения");
            j.put("key", "test-" + System.currentTimeMillis());
            Sender.send(this, j, (ok, msg) -> ui.post(() -> { toast(ok ? "Тестовый донат отправлен на стрим ✓" : msg); loadMe(); }));
        } catch (Exception ignored) { }
    }

    // ================= ЛОВЛЯ ПОПОЛНЕНИЙ =================
    private void connectCatch() {
        connecting = true;
        toast("Включите KZStream и вернитесь назад");
        ComponentName cn = new ComponentName(this, KaspiListener.class);
        if (Build.VERSION.SDK_INT >= 30) {
            try {
                startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS)
                        .putExtra(Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME, cn.flattenToString()));
                return;
            } catch (Exception ignored) { }
        }
        try { startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)); }
        catch (Exception e) { connecting = false; toast("Откройте настройки телефона → Доступ к уведомлениям → KZStream"); }
    }

    private boolean batteryFree() {
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        return pm != null && pm.isIgnoringBatteryOptimizations(getPackageName());
    }

    /** Вернулись из настроек: доступ дали — подключаемся и просим работу в фоне. */
    private void afterSettings() {
        if (!KaspiListener.hasAccess(this)) {
            if (Build.VERSION.SDK_INT >= 33) restrictedHelp(); else toast("Доступ не включён — нажмите «Подключить» ещё раз");
            return;
        }
        KaspiListener.rebind(this);
        if (!batteryFree()) askBattery();
    }

    /** Android 13+ блокирует этот доступ для приложений, скачанных не из Google Play, пока его не разрешат вручную. */
    private void restrictedHelp() {
        LinearLayout b = u.col();
        final Dialog[] d = new Dialog[1];
        String[] st = {"Нажмите «Открыть» — появится страница KZStream", "Нажмите ⋮ в правом верхнем углу", "Выберите «Разрешить ограниченные настройки»", "Вернитесь сюда и нажмите «Подключить»"};
        for (int i = 0; i < st.length; i++) {
            LinearLayout r = u.row();
            r.setLayoutParams(u.full(14));
            TextView n = u.text(String.valueOf(i + 1), 14, Color.WHITE, true);
            n.setGravity(Gravity.CENTER);
            n.setBackground(u.box(Ui.alpha(Ui.RED, .3f), 0, 14));
            r.addView(n, Ui.lp(u.dp(28), u.dp(28)));
            LinearLayout.LayoutParams p = u.grow();
            p.leftMargin = u.dp(12);
            r.addView(u.text(st[i], 15, Ui.INK, false), p);
            b.addView(r);
        }
        TextView f = u.text("Если ⋮ нет — сначала нажмите «Подключить» и попробуйте включить доступ, потом повторите.", 13, Ui.MUTED, false);
        f.setLayoutParams(u.full(16));
        b.addView(f);
        b.addView(u.button("Открыть", Ui.MAIN, 0, v -> { d[0].dismiss(); appInfo(); }));
        b.addView(u.button("Закрыть", Ui.SOFT, 0, v -> d[0].dismiss()));
        d[0] = u.sheet("Если доступ не включается", "Телефон блокирует его приложениям не из Google Play. Разрешите один раз:", b);
    }

    private void reconnect() {
        toast("Переподключаем…");
        KaspiListener.restart(this);
        ui.postDelayed(() -> {
            if (gone()) return;
            fillLive(true);
            if (KaspiListener.connected) { toast("Готово, пополнения ловятся ✓"); return; }
            LinearLayout b = u.col();
            final Dialog[] d = new Dialog[1];
            b.addView(u.button("Открыть", Ui.MAIN, 0, v -> { d[0].dismiss(); connectCatch(); }));
            b.addView(u.button("Позже", Ui.SOFT, 0, v -> d[0].dismiss()));
            d[0] = u.sheet("Нужно включить заново", "Телефон не вернул приём сам. На следующем экране выключите KZStream и включите снова.", b);
        }, 5000);
    }

    /** Настоящая проверка: показываем уведомление и смотрим, поймала ли его служба. */
    private void checkCatch() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (!KaspiListener.hasAccess(this)) { toast("Сначала дайте доступ к уведомлениям"); go(HOME); return; }
        if (!nm.areNotificationsEnabled()) { toast("Разрешите KZStream показывать уведомления, чтобы провести проверку"); return; }
        final long t0 = System.currentTimeMillis();
        nm.createNotificationChannel(new NotificationChannel("kz_check", "Проверка ловли", NotificationManager.IMPORTANCE_DEFAULT));
        nm.notify(KaspiListener.CHECK_TAG, 77, new Notification.Builder(this, "kz_check").setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("Проверка KZStream").setContentText("Проверяем ловлю уведомлений…").build());
        ui.postDelayed(() -> {
            nm.cancel(KaspiListener.CHECK_TAG, 77);
            if (gone()) return;
            if (Sender.prefs(this).getLong("checkAt", 0) >= t0) toast("Работает: уведомления ловятся ✓");
            else { KaspiListener.connected = false; go(HOME); toast("Уведомление не поймано — нажмите «Переподключить»"); }
        }, 3000);
    }

    private void askBattery() {
        try {
            Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
            i.setData(Uri.parse("package:" + getPackageName()));
            startActivity(i);
        } catch (Exception e) {
            startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
        }
    }

    // ================= ОБНОВЛЕНИЕ =================
    private static String notes(JSONObject j) {
        JSONArray a = j.optJSONArray("android_notes");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; a != null && i < a.length(); i++) sb.append(i > 0 ? "\n" : "").append("•  ").append(a.optString(i));
        return sb.toString();
    }

    private String updateUrl() { return update == null ? "" : update.optString("android_url", Sender.server(this) + "/update/KZStream.apk"); }

    private View updateCard() {
        LinearLayout c = u.card(16);
        c.addView(u.text("Доступно обновление " + update.optString("android_version"), 17, Ui.INK, true));
        TextView t = u.text(notes(update), 13, Ui.MUTED, false);
        t.setLayoutParams(u.full(8));
        c.addView(t);
        c.addView(u.button("Обновить", Ui.MAIN, 0, v -> open(updateUrl())));
        return c;
    }

    private void checkUpdate() {
        if (updateAsked) return;
        updateAsked = true;
        Sender.request("GET", Sender.server(this) + "/api/app/version", null, (code, j) -> ui.post(() -> {
            if (gone()) return;
            if (code != 200) { updateAsked = false; return; }
            int mine = 0;
            try { mine = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception ignored) { }
            if (mine == 0 || j.optInt("android", 0) <= mine) return;
            update = j;
            if (tab == HOME || tab == SETTINGS) show();
        }));
    }

    private void open(String url) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) { }
    }

    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }

    private static String money(int n) { return NumberFormat.getIntegerInstance(new Locale("ru")).format(n) + " ₸"; }

    private EditText input(String hint, int type) {
        EditText e = new EditText(this);
        e.setHint(hint);
        e.setInputType(type);
        e.setTypeface(u.medium);
        e.setTextSize(16);
        e.setTextColor(Ui.INK);
        e.setHintTextColor(0xFF6B7188);
        e.setPadding(u.dp(16), u.dp(15), u.dp(16), u.dp(15));
        e.setBackground(u.box(0xFF0D0F18, Ui.LINE, 16));
        e.setLayoutParams(u.full(12));
        return e;
    }
}

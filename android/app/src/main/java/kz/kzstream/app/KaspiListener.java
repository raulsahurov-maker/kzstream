package kz.kzstream.app;

import android.app.Notification;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.provider.Settings;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import org.json.JSONObject;

import java.util.regex.Pattern;

/** Слушает уведомления банков и отправляет входящие переводы на сервер KZStream. */
public class KaspiListener extends NotificationListenerService {

    // Похоже на денежную сумму в тенге
    private static final Pattern MONEY = Pattern.compile("\\d[\\d\\s\\u00a0\\u202f]*([.,]\\d{1,2})?\\s*(₸|тг|тенге|KZT)|(₸|KZT)\\s*\\d", Pattern.CASE_INSENSITIVE);
    /** Название банка и слова, по которым его узнаём в имени приложения или заголовке. */
    static final String[][] BANKS = {
            {"Kaspi", "kaspi"}, {"Halyk", "halyk", "homebank"}, {"Freedom", "freedom", "ffin"}, {"Alatau City (Jusan)", "jusan", "alatau"},
            {"BCC", "bcc", "centercredit"}, {"ForteBank", "forte"}, {"Home Credit", "homecredit", "home credit"}, {"Евразийский", "eubank", "eurasian"},
            {"Bereke", "bereke"}, {"Отбасы", "otbasy"}, {"RBK", "rbk"}, {"Altyn", "altyn"}, {"Нурбанк", "nurbank"}};

    static boolean bankOn(Context c, String name) {
        return !("," + Sender.prefs(c).getString("banksOff", "") + ",").contains("," + name + ",");
    }

    static int banksOn(Context c) {
        int n = 0;
        for (String[] b : BANKS) if (bankOn(c, b[0])) n++;
        return n;
    }

    static boolean paused(Context c) { return Sender.prefs(c).getBoolean("paused", false); }
    static final String CHECK_TAG = "kz_check";
    /** Система реально подключила приём (одного разрешения мало: телефон может отключить службу). */
    static volatile boolean connected = false;

    static boolean hasAccess(Context c) {
        String flat = Settings.Secure.getString(c.getContentResolver(), "enabled_notification_listeners");
        return flat != null && flat.contains(c.getPackageName() + "/");
    }

    static void rebind(Context c) {
        try { requestRebind(new ComponentName(c, KaspiListener.class)); } catch (Exception ignored) { }
    }

    /** Жёсткое переподключение, если обычное не помогло. */
    static void restart(Context c) {
        try {
            ComponentName cn = new ComponentName(c, KaspiListener.class);
            PackageManager pm = c.getPackageManager();
            pm.setComponentEnabledSetting(cn, PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
            pm.setComponentEnabledSetting(cn, PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
        } catch (Exception ignored) { }
        rebind(c);
    }

    @Override
    public void onListenerConnected() {
        connected = true;
        Sender.log(this, "Ловля пополнений подключена");
        KeepAliveService.start(this);
        Sender.flush(this);
        // то, что пришло, пока приём был отключён, и ещё висит в шторке
        if (!Sender.prefs(this).contains("since")) Sender.prefs(this).edit().putLong("since", System.currentTimeMillis()).apply();
        try {
            long since = Math.max(Sender.prefs(this).getLong("since", System.currentTimeMillis()), System.currentTimeMillis() - 15 * 60000L);
            StatusBarNotification[] all = getActiveNotifications();
            if (all != null) for (StatusBarNotification s : all) if (s.getPostTime() > since) onNotificationPosted(s);
        } catch (Exception ignored) { }
    }

    @Override
    public void onListenerDisconnected() {
        connected = false;
        Sender.log(this, "Телефон отключил ловлю — переподключаемся");
        if (hasAccess(this)) rebind(this);
    }

    @Override
    public void onDestroy() {
        connected = false;
        super.onDestroy();
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        try {
            String pkg = sbn.getPackageName();
            connected = true;
            if (getPackageName().equals(pkg)) {
                if (CHECK_TAG.equals(sbn.getTag())) Sender.prefs(this).edit().putLong("checkAt", System.currentTimeMillis()).apply();
                return;
            }
            Notification n = sbn.getNotification();
            if (n == null || (n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return;
            Bundle ex = n.extras;
            if (ex == null) return;
            String title = str(ex.getCharSequence(Notification.EXTRA_TITLE));
            String text = str(ex.getCharSequence(Notification.EXTRA_BIG_TEXT));
            if (text.isEmpty()) text = str(ex.getCharSequence(Notification.EXTRA_TEXT));
            CharSequence[] lines = ex.getCharSequenceArray(Notification.EXTRA_TEXT_LINES);
            if (lines != null && lines.length > 0) {
                StringBuilder sb = new StringBuilder(text);
                for (CharSequence cs : lines) { String l = str(cs); if (!l.isEmpty() && !text.contains(l)) sb.append('\n').append(l); }
                text = sb.toString().trim();
            }
            String sub = str(ex.getCharSequence(Notification.EXTRA_SUB_TEXT));
            if (!sub.isEmpty() && !text.contains(sub)) text = text + "\n" + sub;
            String full = title + "\n" + text;

            boolean onlyBanks = Sender.prefs(this).getBoolean("onlyBanks", true);
            boolean isBank = false;
            String lp = pkg.toLowerCase();
            String lt = title.toLowerCase();
            String bank = "";
            find:
            for (String[] b : BANKS) for (int k = 1; k < b.length; k++)
                if (lp.contains(b[k]) || lt.contains(b[k])) { isBank = true; bank = b[0]; break find; }
            if (isBank) Sender.prefs(this).edit().putLong("bankAt", sbn.getPostTime()).apply();
            // отправляем только то, что похоже на сумму в тенге — остальные уведомления не покидают телефон
            if (!MONEY.matcher(full).find()) return;
            if (onlyBanks && !isBank) return;
            if (isBank && !bankOn(this, bank)) { Sender.log(this, bank + " выключен в настройках — пропущено"); return; }
            if (paused(this)) { Sender.log(this, "Приём остановлен — пополнение пропущено"); return; }

            JSONObject body = new JSONObject();
            body.put("title", title);
            body.put("text", text);
            body.put("package", pkg);
            String key = sbn.getKey() + "|" + sbn.getPostTime();
            if (!firstTime(key + "|" + full.hashCode())) return;
            // банк заново показал старое уведомление (то же время события и тот же текст) — это не новый донат
            if (n.when > 0 && !firstTime("w" + pkg + n.when + "|" + full.hashCode())) return;
            body.put("key", key);
            Sender.enqueue(this, body, sbn.getPostTime());
        } catch (Exception e) {
            Sender.log(this, "Ошибка: " + e.getMessage());
        }
    }

    /** Одно и то же уведомление не отправляем второй раз (например, после переподключения). */
    private synchronized boolean firstTime(String key) {
        SharedPreferences p = Sender.prefs(this);
        String id = Integer.toHexString(key.hashCode()) + key.length();
        String seen = p.getString("seen", "");
        if ((" " + seen + " ").contains(" " + id + " ")) return false;
        String[] a = (id + " " + seen).trim().split(" ");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < Math.min(a.length, 200); i++) sb.append(i > 0 ? " " : "").append(a[i]);
        p.edit().putString("seen", sb.toString()).apply();
        return true;
    }

    private static String str(CharSequence cs) {
        return cs == null ? "" : cs.toString().trim();
    }
}

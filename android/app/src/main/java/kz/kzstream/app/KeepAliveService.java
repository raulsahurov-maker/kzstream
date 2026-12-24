package kz.kzstream.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

/** Постоянное уведомление «KZStream принимает донаты» — не даёт системе выгрузить приём донатов. */
public class KeepAliveService extends Service {
    static final String CHANNEL = "kzstream_service";
    private final Handler h = new Handler(Looper.getMainLooper());
    private String shown = "";
    /** Раз в минуту проверяем, что телефон не отключил ловлю пополнений, и досылаем неотправленное. */
    private final Runnable watch = new Runnable() {
        @Override public void run() {
            if (KaspiListener.hasAccess(KeepAliveService.this)) { if (!KaspiListener.connected) KaspiListener.rebind(KeepAliveService.this); }
            else KaspiListener.connected = false;
            if (Sender.queued(KeepAliveService.this) > 0) Sender.flush(KeepAliveService.this);
            String t = title();
            if (!t.equals(shown)) try {
                NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                if (nm != null) nm.notify(1, build());
            } catch (Exception ignored) { }
            h.removeCallbacks(this);
            h.postDelayed(this, KaspiListener.connected ? 60000 : 15000);
        }
    };

    private String title() {
        if (!KaspiListener.hasAccess(this)) return "⚠ Пополнения не ловятся — нажмите";
        return KaspiListener.connected ? "KZStream принимает донаты" : "Подключаем ловлю пополнений…";
    }

    private Notification build() {
        shown = title();
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        return new Notification.Builder(this, CHANNEL).setContentTitle(shown)
                .setContentText("Аккаунт: " + Sender.prefs(this).getString("nick", ""))
                .setSmallIcon(R.drawable.ic_stat)
                .setContentIntent(open)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .build();
    }

    @Override
    public void onDestroy() { h.removeCallbacks(watch); super.onDestroy(); }

    public static void start(Context c) {
        if (Sender.link(c).isEmpty() || KaspiListener.paused(c)) return;
        try {
            Intent i = new Intent(c, KeepAliveService.class);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (Exception ignored) { }
    }

    public static void stop(Context c) {
        try { c.stopService(new Intent(c, KeepAliveService.class)); } catch (Exception ignored) { }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm != null && Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Работа KZStream", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        Notification n = build();
        n.color = 0xFFFF3B5C;
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        else startForeground(1, n);
        h.removeCallbacks(watch);
        h.postDelayed(watch, 1500);
        return START_STICKY;
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}

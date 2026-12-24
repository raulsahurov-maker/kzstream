package kz.kzstream.app;

import android.app.Activity;
import android.app.Dialog;
import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Детали интерфейса KZStream: карточки, строки, кнопки, график, фон. */
final class Ui {
    static final int BG = 0xFF07080D, INK = 0xFFF4F5FA, MUTED = 0xFF9A9FB4, LINE = 0x1FFFFFFF;
    static final int RED = 0xFFFF4D66, ORANGE = 0xFFFF8A4C, GREEN = 0xFF3EE6A0, CYAN = 0xFF4CC9F0, VIOLET = 0xFFA58BFF, YELLOW = 0xFFFFC24B;

    private final Activity a;
    final Typeface medium, bold;

    Ui(Activity a) {
        this.a = a;
        medium = font(R.font.onest_medium);
        bold = font(R.font.onest_bold);
    }

    private Typeface font(int id) {
        try { return a.getResources().getFont(id); } catch (Exception e) { return Typeface.DEFAULT_BOLD; }
    }

    int dp(float v) { return Math.round(v * a.getResources().getDisplayMetrics().density); }

    static int alpha(int color, float k) { return Color.argb(Math.round(255 * k), Color.red(color), Color.green(color), Color.blue(color)); }

    TextView text(String s, float size, int color, boolean b) {
        TextView t = new TextView(a);
        t.setText(s);
        t.setTextSize(size);
        t.setTextColor(color);
        t.setTypeface(b ? bold : medium);
        t.setIncludeFontPadding(false);
        t.setLineSpacing(dp(3), 1f);
        return t;
    }

    TextView one(TextView t) { t.setSingleLine(true); t.setEllipsize(TextUtils.TruncateAt.END); return t; }

    LinearLayout col() { LinearLayout l = new LinearLayout(a); l.setOrientation(LinearLayout.VERTICAL); return l; }

    LinearLayout row() { LinearLayout l = new LinearLayout(a); l.setGravity(Gravity.CENTER_VERTICAL); return l; }

    static LinearLayout.LayoutParams lp(int w, int h) { return new LinearLayout.LayoutParams(w, h); }

    LinearLayout.LayoutParams full(int top) { LinearLayout.LayoutParams p = lp(-1, -2); p.topMargin = dp(top); return p; }

    LinearLayout.LayoutParams grow() { return new LinearLayout.LayoutParams(0, -2, 1f); }

    GradientDrawable box(int color, int line, float r) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(color);
        g.setCornerRadius(dp(r));
        if (line != 0) g.setStroke(Math.max(1, dp(1)), line);
        return g;
    }

    private Drawable tap(Drawable d, float r) { return new RippleDrawable(ColorStateList.valueOf(0x26FFFFFF), d, box(Color.WHITE, 0, r)); }

    LinearLayout card(int top) {
        LinearLayout l = col();
        l.setPadding(dp(16), dp(16), dp(16), dp(16));
        l.setBackground(box(0xD914161F, LINE, 22));
        l.setLayoutParams(full(top));
        return l;
    }

    ImageView icon(int res, int color, int size) {
        ImageView i = new ImageView(a);
        i.setImageResource(res);
        i.setImageTintList(ColorStateList.valueOf(color));
        i.setLayoutParams(lp(dp(size), dp(size)));
        return i;
    }

    /** Иконка в цветной плитке. */
    View chip(int res, int color, int size) {
        FrameLayout f = new FrameLayout(a);
        f.setBackground(box(alpha(color, .16f), alpha(color, .30f), size * .3f));
        ImageView i = icon(res, color, 0);
        int s = dp(size * .5f);
        f.addView(i, new FrameLayout.LayoutParams(s, s, Gravity.CENTER));
        f.setLayoutParams(lp(dp(size), dp(size)));
        return f;
    }

    TextView section(String s) {
        TextView t = text(s, 13, MUTED, true);
        t.setAllCaps(true);
        t.setLetterSpacing(.08f);
        LinearLayout.LayoutParams p = full(24);
        p.leftMargin = dp(4);
        t.setLayoutParams(p);
        return t;
    }

    static final int MAIN = 0, SOFT = 1, GO = 2;

    LinearLayout button(String s, int kind, int iconRes, View.OnClickListener cl) {
        LinearLayout b = row();
        b.setGravity(Gravity.CENTER);
        GradientDrawable g;
        if (kind == SOFT) g = box(0x14FFFFFF, LINE, 16);
        else {
            g = new GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, kind == GO ? new int[]{0xFF14A86B, 0xFF25C884} : new int[]{0xFFFF3B5C, 0xFFFF7A45});
            g.setCornerRadius(dp(16));
        }
        b.setBackground(tap(g, 16));
        if (iconRes != 0) { ImageView i = icon(iconRes, Color.WHITE, 18); ((LinearLayout.LayoutParams) i.getLayoutParams()).rightMargin = dp(10); b.addView(i); }
        TextView t = one(text(s, 16, Color.WHITE, true));
        t.setTag("label");
        b.addView(t);
        b.setPadding(dp(12), 0, dp(12), 0);
        LinearLayout.LayoutParams p = lp(-1, dp(kind == SOFT ? 46 : 54));
        p.topMargin = dp(12);
        b.setLayoutParams(p);
        b.setOnClickListener(cl);
        return b;
    }

    /** Плитка действия на главной. */
    View tile(int iconRes, int color, String label, View.OnClickListener cl) {
        LinearLayout l = row();
        l.setPadding(dp(12), dp(12), dp(10), dp(12));
        l.setBackground(tap(box(0xD914161F, LINE, 20), 20));
        l.addView(chip(iconRes, color, 40));
        TextView t = text(label, 14.5f, INK, true);
        t.setMaxLines(2);
        LinearLayout.LayoutParams p = grow();
        p.leftMargin = dp(11);
        l.addView(t, p);
        l.setMinimumHeight(dp(68));
        l.setOnClickListener(cl);
        return l;
    }

    View pair(View x, View y) {
        LinearLayout r = row();
        r.setLayoutParams(full(12));
        LinearLayout.LayoutParams p1 = new LinearLayout.LayoutParams(0, -1, 1f), p2 = new LinearLayout.LayoutParams(0, -1, 1f);
        p1.rightMargin = dp(6);
        p2.leftMargin = dp(6);
        r.addView(x, p1);
        r.addView(y, p2);
        return r;
    }

    /** Карточка-список: строки с иконкой, названием и значением справа. */
    LinearLayout list() {
        LinearLayout l = card(10);
        l.setPadding(0, dp(4), 0, dp(4));
        return l;
    }

    void item(LinearLayout list, int iconRes, int color, String label, String value, int valueColor, int endIcon, View.OnClickListener cl) {
        if (list.getChildCount() > 0) {
            View d = new View(a);
            d.setBackgroundColor(0x14FFFFFF);
            LinearLayout.LayoutParams p = lp(-1, Math.max(1, dp(1)));
            p.leftMargin = dp(66);
            list.addView(d, p);
        }
        LinearLayout r = row();
        r.setPadding(dp(14), dp(11), dp(14), dp(11));
        r.addView(chip(iconRes, color, 38));
        TextView t = one(text(label, 16, INK, true));
        LinearLayout.LayoutParams p = grow();
        p.leftMargin = dp(14);
        p.rightMargin = dp(10);
        r.addView(t, p);
        if (value != null) { TextView v = one(text(value, 14, valueColor, true)); v.setMaxWidth(dp(150)); r.addView(v); }
        if (endIcon != 0) { ImageView e = icon(endIcon, MUTED, 16); ((LinearLayout.LayoutParams) e.getLayoutParams()).leftMargin = dp(8); r.addView(e); }
        if (cl != null) { r.setBackground(tap(new ColorDrawable(0), 18)); r.setOnClickListener(cl); }
        list.addView(r);
    }

    interface Pick { void on(int i); }

    /** Переключатель «История | Очередь | …». */
    View segment(String[] names, int sel, Pick cb) {
        LinearLayout r = row();
        r.setBackground(box(0xD914161F, LINE, 18));
        r.setPadding(dp(4), dp(4), dp(4), dp(4));
        r.setLayoutParams(full(18));
        for (int i = 0; i < names.length; i++) {
            final int n = i;
            TextView t = one(text(names[i], 14, i == sel ? Color.WHITE : MUTED, true));
            t.setGravity(Gravity.CENTER);
            t.setBackground(tap(i == sel ? box(0x2EFFFFFF, 0, 14) : new ColorDrawable(0), 14));
            t.setOnClickListener(v -> cb.on(n));
            r.addView(t, new LinearLayout.LayoutParams(0, dp(42), 1f));
        }
        return r;
    }

    TextView pill(String s, int color, View.OnClickListener cl) {
        TextView t = one(text(s, 14, color, true));
        t.setGravity(Gravity.CENTER);
        t.setPadding(dp(16), dp(10), dp(16), dp(10));
        t.setBackground(tap(box(alpha(color, .12f), alpha(color, .45f), 20), 20));
        if (cl != null) t.setOnClickListener(cl);
        return t;
    }

    /** Окно снизу экрана. Возвращает диалог, содержимое — в box. */
    Dialog sheet(String title, String note, LinearLayout box) {
        Dialog d = new Dialog(a);
        d.requestWindowFeature(Window.FEATURE_NO_TITLE);
        LinearLayout l = col();
        l.setPadding(dp(20), dp(22), dp(20), dp(22));
        l.setBackground(box(0xFF161823, LINE, 26));
        l.addView(text(title, 20, INK, true));
        if (note != null) { TextView n = text(note, 14, MUTED, false); n.setLayoutParams(full(8)); l.addView(n); }
        android.widget.ScrollView s = new android.widget.ScrollView(a);
        s.setVerticalScrollBarEnabled(false);
        s.addView(box);
        l.addView(s, new LinearLayout.LayoutParams(-1, -2, 1f));
        FrameLayout f = new FrameLayout(a);
        f.setPadding(dp(10), 0, dp(10), dp(12));
        f.addView(l);
        d.setContentView(f);
        Window w = d.getWindow();
        if (w != null) {
            w.setBackgroundDrawable(new ColorDrawable(0));
            w.setLayout(-1, -2);
            w.setGravity(Gravity.BOTTOM);
            w.setDimAmount(.65f);
        }
        d.show();
        return d;
    }

    View logo(int size) {
        ImageView i = new ImageView(a);
        i.setImageResource(R.drawable.ic_launcher);
        i.setLayoutParams(lp(dp(size), dp(size)));
        return i;
    }

    /** Фон: мягкие пятна света и крупные кнопки «play» — знак KZStream. */
    static final class Back extends View {
        private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Path path = new Path();
        Back(Context c) { super(c); }

        private void glow(Canvas c, float x, float y, float r, int color) {
            p.setShader(new RadialGradient(x, y, r, color, color & 0xFFFFFF, Shader.TileMode.CLAMP));
            c.drawCircle(x, y, r, p);
            p.setShader(null);
        }

        private void play(Canvas c, float x, float y, float s, float rot, int c1, int c2) {
            c.save();
            c.translate(x, y);
            c.rotate(rot);
            path.reset();
            path.moveTo(-s * .42f, -s * .5f);
            path.lineTo(s * .5f, 0);
            path.lineTo(-s * .42f, s * .5f);
            path.close();
            p.setShader(new LinearGradient(-s / 2, -s / 2, s / 2, s / 2, c1, c2, Shader.TileMode.CLAMP));
            p.setStyle(Paint.Style.FILL_AND_STROKE);
            p.setStrokeJoin(Paint.Join.ROUND);
            p.setStrokeWidth(s * .22f);
            c.drawPath(path, p);
            p.setStyle(Paint.Style.FILL);
            p.setShader(null);
            c.restore();
        }

        @Override protected void onDraw(Canvas c) {
            float w = getWidth(), h = getHeight();
            c.drawColor(BG);
            glow(c, w * .1f, h * .1f, w * .75f, 0x4DFF3B5C);
            glow(c, w * 1.0f, h * .42f, w * .7f, 0x336A4DFF);
            glow(c, w * .1f, h * .9f, w * .75f, 0x33FF7A45);
            play(c, w * .93f, h * .15f, w * .34f, -14, 0x40FF3B5C, 0x1AFF7A45);
            play(c, w * .04f, h * .52f, w * .26f, 18, 0x336A4DFF, 0x14A58BFF);
            play(c, w * .86f, h * .8f, w * .42f, 8, 0x2EFF7A45, 0x14FF3B5C);
        }
    }

    /** Столбики дохода. */
    static final class Bars extends View {
        private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG), t = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final int[] v;
        private final String[] lab;
        private final float d;
        private final RectF r = new RectF();

        Bars(Context c, int[] v, String[] lab, Typeface f) {
            super(c);
            this.v = v;
            this.lab = lab;
            d = c.getResources().getDisplayMetrics().density;
            t.setColor(MUTED);
            t.setTextSize(11 * d);
            t.setTypeface(f);
            t.setTextAlign(Paint.Align.CENTER);
        }

        @Override protected void onDraw(Canvas c) {
            if (v.length == 0) return;
            float w = getWidth(), h = getHeight() - 22 * d, step = w / v.length, bw = Math.min(step * .62f, 28 * d);
            int max = 1;
            for (int x : v) max = Math.max(max, x);
            int every = Math.max(1, (int) Math.ceil(v.length / 7.0));
            for (int i = 0; i < v.length; i++) {
                float x = step * i + step / 2, bh = v[i] == 0 ? 3 * d : Math.max(6 * d, h * v[i] / max);
                r.set(x - bw / 2, h - bh, x + bw / 2, h);
                if (v[i] == 0) { p.setShader(null); p.setColor(0x22FFFFFF); }
                else { p.setColor(Color.WHITE); p.setShader(new LinearGradient(0, h - bh, 0, h, 0xFFFF3B5C, 0xFFFF7A45, Shader.TileMode.CLAMP)); }
                float rad = Math.min(bw / 2, 6 * d);
                c.drawRoundRect(r, rad, rad, p);
                if (i % every == 0) c.drawText(lab[i], Math.max(t.measureText(lab[i]) / 2, Math.min(w - t.measureText(lab[i]) / 2, x)), getHeight() - 4 * d, t);
            }
        }
    }
}

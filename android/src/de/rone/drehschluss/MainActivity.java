package de.rone.drehschluss;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// Drehschluss als Android-App.
// Laedt immer die Live-Version: deren Update-Pruefung (version.json + Service Worker) haelt das Spiel aktuell,
// nach dem ersten Start laeuft es auch offline aus dem Zwischenspeicher. Ohne Netz beim ersten Start: mitgelieferte Version.
// Zusaetzlich prueft die App beim Start, ob es eine neuere APK gibt, und bietet den Download an.
public class MainActivity extends Activity {
    static final String LIVE = "https://robo7722.github.io/Drehschluss/";
    static final int APP_CODE = @CODE@;
    private WebView web;
    private boolean offline = false;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // Spielstaende (localStorage)
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setSupportZoom(false);
        web.addJavascriptInterface(new Bruecke(this), "DrehApp"); // z. B. Vibration beim Klappenschlag
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
                // Live-Seite nicht erreichbar und nicht zwischengespeichert: mitgelieferte Version starten
                if (req.isForMainFrame() && !offline) { offline = true; v.loadUrl("file:///android_asset/index.html"); }
            }
        });
        setContentView(web);
        vollbild();
        if (state != null) web.restoreState(state);
        else web.loadUrl(LIVE);
        pruefeAppUpdate();
    }

    // Neue APK? version.json enthaelt "apk": Versionscode der aktuellen App
    private void pruefeAppUpdate() {
        new Thread(new Runnable() { public void run() {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(LIVE + "version.json?t=" + System.currentTimeMillis()).openConnection();
                c.setConnectTimeout(5000); c.setReadTimeout(5000); c.setUseCaches(false);
                BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), "UTF-8"));
                StringBuilder b = new StringBuilder(); String z; while ((z = r.readLine()) != null) b.append(z); r.close();
                Matcher m = Pattern.compile("\"apk\"\\s*:\\s*(\\d+)").matcher(b.toString());
                Matcher n = Pattern.compile("\"version\"\\s*:\\s*\"([^\"]+)\"").matcher(b.toString());
                if (m.find() && Integer.parseInt(m.group(1)) > APP_CODE) {
                    final String neu = n.find() ? n.group(1) : "";
                    runOnUiThread(new Runnable() { public void run() { zeigeAppUpdate(neu); } });
                }
            } catch (Exception e) { /* offline: einfach weiterspielen */ }
        } }).start();
    }

    private void zeigeAppUpdate(String version) {
        if (isFinishing()) return;
        new AlertDialog.Builder(this)
            .setTitle("Neue App-Version " + version)
            .setMessage("Es gibt eine neue Version der Drehschluss-App. Jetzt herunterladen und installieren? Deine Spielstände bleiben erhalten.")
            .setPositiveButton("Herunterladen", new android.content.DialogInterface.OnClickListener() {
                public void onClick(android.content.DialogInterface d, int w) { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(LIVE + "Drehschluss.apk"))); } })
            .setNegativeButton("Später", null)
            .show();
    }

    private void vollbild() {
        web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) { super.onWindowFocusChanged(hasFocus); if (hasFocus) vollbild(); }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); }   // Musik pausiert im Hintergrund

    @Override
    protected void onResume() { super.onResume(); web.onResume(); vollbild(); }

    @Override
    public void onBackPressed() { moveTaskToBack(true); }          // Zurueck beendet das Spiel nicht versehentlich

    // Bruecke fuers Spiel: DrehApp.vibrieren(ms)
    public static class Bruecke {
        private final Activity a;
        Bruecke(Activity a) { this.a = a; }
        @android.webkit.JavascriptInterface
        public void vibrieren(int ms) {
            try {
                android.os.Vibrator v = (android.os.Vibrator) a.getSystemService(android.content.Context.VIBRATOR_SERVICE);
                if (v == null || !v.hasVibrator()) return;
                if (Build.VERSION.SDK_INT >= 26) v.vibrate(android.os.VibrationEffect.createOneShot(Math.max(1, ms), android.os.VibrationEffect.DEFAULT_AMPLITUDE));
                else v.vibrate(ms);
            } catch (Exception e) { /* keine Vibration moeglich */ }
        }
    }
}

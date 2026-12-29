package com.arena.futbol;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;

public class MainActivity extends Activity {
  private WebView web;
  private android.speech.tts.TextToSpeech tts;
  public class Voz {
    @android.webkit.JavascriptInterface public void hablar(String t, boolean urgente) {
      tts.speak(t, urgente ? 0 : 1, null, "n");
    }
  }
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    // pedir la frecuencia más alta de la pantalla (90/120 Hz)
    android.view.Display pantalla = getWindowManager().getDefaultDisplay();
    android.view.Display.Mode mejor = pantalla.getMode();
    for (android.view.Display.Mode m : pantalla.getSupportedModes())
      if (m.getRefreshRate() > mejor.getRefreshRate() && m.getPhysicalWidth() == mejor.getPhysicalWidth()) mejor = m;
    android.view.WindowManager.LayoutParams lp = getWindow().getAttributes();
    lp.preferredDisplayModeId = mejor.getModeId();
    getWindow().setAttributes(lp);
    web = new WebView(this);
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.getSettings().setAllowFileAccess(true);
    web.getSettings().setMediaPlaybackRequiresUserGesture(false);
    setContentView(web);
    tts = new android.speech.tts.TextToSpeech(this, new android.speech.tts.TextToSpeech.OnInitListener() {
      @Override public void onInit(int s) { if (s == 0) { tts.setLanguage(new java.util.Locale("es", "ES")); tts.setSpeechRate(1.15f); } }
    });
    web.addJavascriptInterface(new Voz(), "Voz");
    web.loadUrl("file:///android_asset/index.html");
  }
  @Override public void onWindowFocusChanged(boolean f) {
    super.onWindowFocusChanged(f);
    if (f) web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
  }
  @Override protected void onPause() { super.onPause(); web.onPause(); tts.stop(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
}

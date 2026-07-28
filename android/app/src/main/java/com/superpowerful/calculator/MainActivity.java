package com.superpowerful.calculator;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
    private WebView calculatorView;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setStatusBarColor(Color.rgb(13, 15, 12));
        getWindow().setNavigationBarColor(Color.rgb(13, 15, 12));
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            getWindow().getDecorView().setSystemUiVisibility(0);
        }

        calculatorView = new WebView(this);
        calculatorView.setBackgroundColor(Color.rgb(13, 15, 12));
        calculatorView.setWebViewClient(new WebViewClient());

        WebSettings settings = calculatorView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setSupportZoom(true);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setUserAgentString(settings.getUserAgentString() + " SuperPowerfulCalculator/1.0");

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            settings.setSafeBrowsingEnabled(true);
        }

        try {
            calculatorView.loadDataWithBaseURL(
                "https://calculator.local/",
                readCalculatorHtml(),
                "text/html",
                "UTF-8",
                null
            );
        } catch (IOException error) {
            calculatorView.loadData(
                "<!doctype html><meta name=\"viewport\" content=\"width=device-width\">"
                    + "<body style=\"background:#10120f;color:#eceade;font-family:sans-serif;padding:24px\">"
                    + "<h1>Calculator asset unavailable</h1><p>Reinstall the application package.</p></body>",
                "text/html",
                "UTF-8"
            );
        }
        setContentView(calculatorView);
    }

    private String readCalculatorHtml() throws IOException {
        try (
            InputStream input = getAssets().open("Calculator.html");
            ByteArrayOutputStream output = new ByteArrayOutputStream()
        ) {
            byte[] buffer = new byte[16384];
            int read;
            while ((read = input.read(buffer)) != -1) {
                output.write(buffer, 0, read);
            }
            return output.toString(StandardCharsets.UTF_8.name());
        }
    }

    @Override
    public void onBackPressed() {
        if (calculatorView != null && calculatorView.canGoBack()) {
            calculatorView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (calculatorView != null) {
            calculatorView.loadUrl("about:blank");
            calculatorView.clearHistory();
            calculatorView.removeAllViews();
            calculatorView.destroy();
            calculatorView = null;
        }
        super.onDestroy();
    }
}

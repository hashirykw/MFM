package com.mohammadfazilmaniya.portal;

import android.os.Bundle;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

/*
 * Sir Fazil Maniya's student portal (mohammadfazilmaniya.com/portal) as an app.
 * FLAG_SECURE: Android blacks the app out in screenshots, screen recordings, screen sharing
 * and the recent-apps preview, so the notes, workbooks, lectures and papers can't be captured on the phone.
 */
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE);
        super.onCreate(savedInstanceState);
    }
}

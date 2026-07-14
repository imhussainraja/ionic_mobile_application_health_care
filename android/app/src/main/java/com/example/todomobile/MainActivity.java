package com.example.todomobile;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NativePdfViewerPlugin.class);
        super.onCreate(savedInstanceState);
    }
}

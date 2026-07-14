package com.example.todomobile;

import android.content.Intent;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;

@CapacitorPlugin(name = "NativePdfViewer")
public class NativePdfViewerPlugin extends Plugin {
    @PluginMethod
    public void open(PluginCall call) {
        String path = call.getString("path");
        String title = call.getString("title", "Report Viewer");

        if (path == null || path.trim().isEmpty()) {
            call.reject("PDF path is required.");
            return;
        }

        File pdfFile = new File(path);

        if (!pdfFile.exists() || !pdfFile.isFile()) {
            call.reject("PDF file does not exist.");
            return;
        }

        Intent intent = new Intent(getActivity(), PdfViewerActivity.class);
        intent.putExtra(PdfViewerActivity.EXTRA_FILE_PATH, pdfFile.getAbsolutePath());
        intent.putExtra(PdfViewerActivity.EXTRA_TITLE, title);
        getActivity().startActivity(intent);
        call.resolve();
    }
}

package com.example.todomobile;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.pdf.PdfRenderer;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class PdfViewerActivity extends AppCompatActivity {
    public static final String EXTRA_FILE_PATH = "filePath";
    public static final String EXTRA_TITLE = "title";

    private static final float MIN_ZOOM = 1.0f;
    private static final float MAX_ZOOM = 2.5f;
    private static final float ZOOM_STEP = 0.25f;

    private final ExecutorService renderExecutor = Executors.newSingleThreadExecutor();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final List<Bitmap> renderedBitmaps = new ArrayList<>();

    private LinearLayout pagesContainer;
    private LinearLayout loadingView;
    private TextView statusText;
    private TextView zoomInButton;
    private TextView zoomOutButton;
    private File pdfFile;
    private float zoom = MIN_ZOOM;
    private int renderVersion = 0;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        String filePath = getIntent().getStringExtra(EXTRA_FILE_PATH);
        String title = getIntent().getStringExtra(EXTRA_TITLE);
        pdfFile = filePath == null ? null : new File(filePath);

        buildLayout(title == null || title.trim().isEmpty() ? "Report Viewer" : title);

        if (pdfFile == null || !pdfFile.exists()) {
            showError("Report file is unavailable.");
            return;
        }

        pagesContainer.post(this::renderDocument);
    }

    @Override
    protected void onDestroy() {
        renderVersion += 1;
        renderExecutor.shutdownNow();
        recycleBitmaps();
        super.onDestroy();
    }

    private void buildLayout(String title) {
        int navy = Color.rgb(16, 42, 77);
        int teal = Color.rgb(24, 140, 130);
        int pageBackground = Color.rgb(245, 251, 250);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.WHITE);
        root.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(
                    0,
                    insets.getSystemWindowInsetTop(),
                    0,
                    insets.getSystemWindowInsetBottom()
            );
            return insets;
        });

        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.setPadding(dp(10), 0, dp(12), 0);
        header.setBackgroundColor(Color.WHITE);
        header.setElevation(dp(3));
        root.addView(header, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                dp(56)
        ));

        TextView backButton = createHeaderButton("\u2190", navy, 28);
        backButton.setContentDescription("Back");
        backButton.setOnClickListener(view -> closeViewer());
        header.addView(backButton, new LinearLayout.LayoutParams(dp(44), dp(44)));

        TextView titleView = new TextView(this);
        titleView.setText(title);
        titleView.setTextColor(navy);
        titleView.setTextSize(18);
        titleView.setGravity(Gravity.CENTER_VERTICAL | Gravity.START);
        titleView.setSingleLine(true);
        titleView.setTypeface(titleView.getTypeface(), android.graphics.Typeface.BOLD);
        header.addView(titleView, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.MATCH_PARENT, 1));

        zoomOutButton = createHeaderButton("-", navy, 24);
        zoomOutButton.setContentDescription("Zoom out");
        zoomOutButton.setOnClickListener(view -> changeZoom(-ZOOM_STEP));
        header.addView(zoomOutButton, new LinearLayout.LayoutParams(dp(44), dp(44)));

        zoomInButton = createHeaderButton("+", navy, 24);
        zoomInButton.setContentDescription("Zoom in");
        zoomInButton.setOnClickListener(view -> changeZoom(ZOOM_STEP));
        header.addView(zoomInButton, new LinearLayout.LayoutParams(dp(44), dp(44)));

        FrameLayout content = new FrameLayout(this);
        content.setBackgroundColor(pageBackground);
        root.addView(content, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                0,
                1
        ));

        ScrollView scrollView = new ScrollView(this);
        scrollView.setFillViewport(true);
        content.addView(scrollView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        pagesContainer = new LinearLayout(this);
        pagesContainer.setOrientation(LinearLayout.VERTICAL);
        pagesContainer.setGravity(Gravity.CENTER_HORIZONTAL);
        pagesContainer.setPadding(dp(10), dp(12), dp(10), dp(18));
        scrollView.addView(pagesContainer, new ScrollView.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        loadingView = new LinearLayout(this);
        loadingView.setOrientation(LinearLayout.VERTICAL);
        loadingView.setGravity(Gravity.CENTER);
        loadingView.setPadding(dp(24), dp(24), dp(24), dp(24));
        loadingView.setBackgroundColor(pageBackground);
        content.addView(loadingView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        ProgressBar progressBar = new ProgressBar(this);
        progressBar.setIndeterminate(true);
        loadingView.addView(progressBar, new LinearLayout.LayoutParams(dp(44), dp(44)));

        statusText = new TextView(this);
        statusText.setTextColor(navy);
        statusText.setTextSize(15);
        statusText.setGravity(Gravity.CENTER);
        statusText.setTypeface(statusText.getTypeface(), android.graphics.Typeface.BOLD);
        LinearLayout.LayoutParams statusParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        );
        statusParams.topMargin = dp(12);
        loadingView.addView(statusText, statusParams);

        setContentView(root);
        getWindow().setStatusBarColor(Color.WHITE);
        getWindow().setNavigationBarColor(Color.WHITE);
        root.requestApplyInsets();
        updateZoomButtons();
        showLoading("Preparing report");
    }

    private TextView createHeaderButton(String label, int textColor, int textSize) {
        TextView button = new TextView(this);
        button.setText(label);
        button.setTextColor(textColor);
        button.setTextSize(textSize);
        button.setIncludeFontPadding(false);
        button.setGravity(Gravity.CENTER);
        button.setTypeface(button.getTypeface(), android.graphics.Typeface.BOLD);
        button.setClickable(true);
        button.setFocusable(true);
        GradientDrawable background = new GradientDrawable();
        background.setColor(Color.TRANSPARENT);
        background.setCornerRadius(dp(8));
        button.setBackground(background);
        return button;
    }

    private void closeViewer() {
        finish();
    }

    private void changeZoom(float delta) {
        float nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom + delta));

        if (Math.abs(nextZoom - zoom) < 0.01f) {
            return;
        }

        zoom = nextZoom;
        updateZoomButtons();
        renderDocument();
    }

    private void updateZoomButtons() {
        if (zoomOutButton != null) {
            zoomOutButton.setEnabled(zoom > MIN_ZOOM);
            zoomOutButton.setAlpha(zoom > MIN_ZOOM ? 1.0f : 0.45f);
        }

        if (zoomInButton != null) {
            zoomInButton.setEnabled(zoom < MAX_ZOOM);
            zoomInButton.setAlpha(zoom < MAX_ZOOM ? 1.0f : 0.45f);
        }
    }

    private void renderDocument() {
        int version = ++renderVersion;
        recycleBitmaps();
        pagesContainer.removeAllViews();
        showLoading("Rendering report");

        int targetWidth = Math.min(
                (int) ((getResources().getDisplayMetrics().widthPixels - dp(20)) * zoom),
                dp(2400)
        );

        renderExecutor.execute(() -> {
            try (
                    ParcelFileDescriptor fileDescriptor = ParcelFileDescriptor.open(pdfFile, ParcelFileDescriptor.MODE_READ_ONLY);
                    PdfRenderer renderer = new PdfRenderer(fileDescriptor)
            ) {
                int pageCount = renderer.getPageCount();

                for (int pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
                    if (Thread.currentThread().isInterrupted() || version != renderVersion) {
                        return;
                    }

                    Bitmap bitmap = renderPage(renderer, pageIndex, targetWidth);
                    int displayPage = pageIndex + 1;
                    mainHandler.post(() -> addPage(version, bitmap, displayPage, pageCount));
                }

                mainHandler.post(() -> {
                    if (version == renderVersion) {
                        hideLoading();
                    }
                });
            } catch (Exception error) {
                mainHandler.post(() -> {
                    if (version == renderVersion) {
                        showError("Unable to render this report.");
                    }
                });
            }
        });
    }

    private Bitmap renderPage(PdfRenderer renderer, int pageIndex, int targetWidth) throws IOException {
        PdfRenderer.Page page = renderer.openPage(pageIndex);

        try {
            int targetHeight = Math.max(
                    1,
                    Math.round((float) page.getHeight() * targetWidth / Math.max(1, page.getWidth()))
            );
            Bitmap bitmap = Bitmap.createBitmap(targetWidth, targetHeight, Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(bitmap);
            canvas.drawColor(Color.WHITE);
            page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
            return bitmap;
        } finally {
            page.close();
        }
    }

    private void addPage(int version, Bitmap bitmap, int pageNumber, int pageCount) {
        if (version != renderVersion) {
            bitmap.recycle();
            return;
        }

        renderedBitmaps.add(bitmap);

        TextView pageLabel = new TextView(this);
        pageLabel.setText("Page " + pageNumber + " of " + pageCount);
        pageLabel.setTextColor(Color.rgb(16, 42, 77));
        pageLabel.setTextSize(12);
        pageLabel.setGravity(Gravity.CENTER);
        pageLabel.setPadding(0, 0, 0, dp(6));

        ImageView imageView = new ImageView(this);
        imageView.setImageBitmap(bitmap);
        imageView.setAdjustViewBounds(true);
        imageView.setBackgroundColor(Color.WHITE);

        LinearLayout pageFrame = new LinearLayout(this);
        pageFrame.setOrientation(LinearLayout.VERTICAL);
        pageFrame.setPadding(dp(8), dp(8), dp(8), dp(8));
        pageFrame.setBackground(createPageBackground());
        pageFrame.addView(pageLabel, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        ));
        pageFrame.addView(imageView, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        HorizontalScrollView horizontalScrollView = new HorizontalScrollView(this);
        horizontalScrollView.setFillViewport(false);
        horizontalScrollView.addView(pageFrame, new HorizontalScrollView.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        LinearLayout.LayoutParams pageParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        );
        pageParams.bottomMargin = dp(12);
        pagesContainer.addView(horizontalScrollView, pageParams);

        statusText.setText("Rendering " + pageNumber + "/" + pageCount);
    }

    private GradientDrawable createPageBackground() {
        GradientDrawable background = new GradientDrawable();
        background.setColor(Color.WHITE);
        background.setStroke(dp(1), Color.rgb(213, 228, 225));
        background.setCornerRadius(dp(2));
        return background;
    }

    private void showLoading(String message) {
        statusText.setText(message);
        loadingView.setVisibility(View.VISIBLE);
    }

    private void hideLoading() {
        loadingView.setVisibility(View.GONE);
    }

    private void showError(String message) {
        recycleBitmaps();
        pagesContainer.removeAllViews();
        statusText.setText(message);
        loadingView.setVisibility(View.VISIBLE);
    }

    private void recycleBitmaps() {
        for (Bitmap bitmap : renderedBitmaps) {
            if (!bitmap.isRecycled()) {
                bitmap.recycle();
            }
        }

        renderedBitmaps.clear();
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}

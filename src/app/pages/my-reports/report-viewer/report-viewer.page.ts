import { AfterViewInit, Component, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Capacitor, CapacitorHttp, registerPlugin } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import {
  IonIcon,
  IonRippleEffect,
  IonSpinner,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  alertCircleOutline,
  documentTextOutline,
  downloadOutline,
  openOutline,
  refreshOutline,
} from 'ionicons/icons';

type ViewerState = 'loading' | 'ready' | 'error';
type LoadingStep = 'download' | 'open';

interface CachedReportFile {
  nativePath: string;
  relativePath: string;
}

interface NativePdfViewerPlugin {
  open(options: NativePdfViewerOpenOptions): Promise<void>;
}

interface NativePdfViewerOpenOptions {
  path: string;
  title: string;
}

const NativePdfViewer = registerPlugin<NativePdfViewerPlugin>('NativePdfViewer');

@Component({
  selector: 'app-report-viewer',
  templateUrl: './report-viewer.page.html',
  styleUrls: ['./report-viewer.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonRippleEffect,
    IonSpinner,
  ],
})
export class ReportViewerPage implements AfterViewInit, OnDestroy {
  private static readonly requestTimeoutMs = 60000;
  private static readonly reportsDirectory = 'reports';
  private isDestroyed = false;
  private nativeReportPath = '';
  private cachedReportRelativePath = '';

  reportUrl = '';
  caseNumber = '';
  viewerState: ViewerState = 'loading';
  loadingStep: LoadingStep = 'download';
  errorMessage = '';
  readonly isNativePlatform = Capacitor.isNativePlatform();

  constructor(private readonly route: ActivatedRoute) {
    addIcons({
      alertCircleOutline,
      documentTextOutline,
      downloadOutline,
      openOutline,
      refreshOutline,
    });
  }

  async ngAfterViewInit(): Promise<void> {
    this.reportUrl = this.route.snapshot.queryParamMap.get('url')?.trim() ?? '';
    this.caseNumber = this.route.snapshot.queryParamMap.get('caseNumber')?.trim() ?? '';

    await this.loadReport();
  }

  ngOnDestroy(): void {
    this.isDestroyed = true;
    void this.deleteCachedReport();
  }

  get hasReportUrl(): boolean {
    return this.isSupportedUrl(this.reportUrl);
  }

  get progressLabel(): string {
    if (this.viewerState === 'loading' && this.loadingStep === 'download') {
      return 'Downloading report';
    }

    if (this.viewerState === 'loading' && this.loadingStep === 'open') {
      return 'Opening report';
    }

    if (this.viewerState === 'ready') {
      return 'Ready to open';
    }

    return 'Preparing report';
  }

  async retry(): Promise<void> {
    await this.loadReport();
  }

  async openReport(): Promise<void> {
    if (!this.hasReportUrl) {
      return;
    }

    if (!this.isNativePlatform) {
      window.open(this.reportUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (this.nativeReportPath) {
      await this.openNativeFile(this.nativeReportPath);
      return;
    }

    await this.loadReport();
  }

  async downloadReport(): Promise<void> {
    if (!this.hasReportUrl) {
      return;
    }

    // if (this.isNativePlatform) {
    //   await this.openReport();
    //   return;
    // }

    const downloadLink = document.createElement('a');
    downloadLink.href = this.reportUrl;
    downloadLink.download = `${this.caseNumber || 'report'}.pdf`;
    downloadLink.target = '_blank';
    downloadLink.rel = 'noopener noreferrer';
    downloadLink.click();
  }

  private async loadReport(): Promise<void> {
    await this.deleteCachedReport();
    this.resetViewerState();

    if (!this.hasReportUrl) {
      this.showError('Report link is unavailable or invalid.');
      return;
    }

    if (!this.isNativePlatform) {
      this.showError('Report viewing is available in the iOS and Android app. Use Open to view it externally.');
      return;
    }

    await this.openNativeReport();
  }

  private async openNativeReport(): Promise<void> {
    try {
      const reportBase64 = await this.fetchPdfBase64WithCapacitor(this.reportUrl);

      if (this.isDestroyed) {
        return;
      }

      this.loadingStep = 'open';
      const reportFile = await this.savePdfToCache(reportBase64);

      if (this.isDestroyed) {
        await this.deleteCachedReport(reportFile.relativePath);
        return;
      }

      this.nativeReportPath = reportFile.nativePath;
      this.cachedReportRelativePath = reportFile.relativePath;
      await this.openNativeFile(reportFile.nativePath);

      if (!this.isDestroyed) {
        this.viewerState = 'ready';
      }
    } catch {
      if (!this.isDestroyed) {
        this.showError('Unable to open this report. Please try again or use download from the reports list.');
      }
    }
  }

  private async fetchPdfBase64WithCapacitor(url: string): Promise<string> {
    const response = await this.withTimeout(
      CapacitorHttp.get({
        url,
        connectTimeout: ReportViewerPage.requestTimeoutMs,
        readTimeout: ReportViewerPage.requestTimeoutMs,
        responseType: 'arraybuffer',
      }),
      'Report request timed out.'
    );

    if (response.status < 200 || response.status >= 300) {
      throw new Error(`Report request failed with status ${response.status}.`);
    }

    const reportBase64 = String(response.data ?? '');

    if (!reportBase64) {
      throw new Error('Report file is empty.');
    }

    return reportBase64;
  }

  private async savePdfToCache(reportBase64: string): Promise<CachedReportFile> {
    const fileName = `${this.getSafeFileName(this.caseNumber || 'report')}.pdf`;
    const relativePath = `${ReportViewerPage.reportsDirectory}/${fileName}`;
    const writeResult = await Filesystem.writeFile({
      data: reportBase64,
      directory: Directory.Cache,
      path: relativePath,
      recursive: true,
    });
    const fileUri = writeResult.uri || (await Filesystem.getUri({
      directory: Directory.Cache,
      path: relativePath,
    })).uri;

    return {
      nativePath: this.toNativeFilePath(fileUri),
      relativePath,
    };
  }

  private async openNativeFile(path: string): Promise<void> {
    await NativePdfViewer.open({
      path,
      title: this.caseNumber ? `Report ${this.caseNumber}` : 'Report Viewer',
    });
  }

  private resetViewerState(): void {
    this.errorMessage = '';
    this.loadingStep = 'download';
    this.viewerState = 'loading';
    this.nativeReportPath = '';
    this.cachedReportRelativePath = '';
  }

  private showError(message: string): void {
    this.errorMessage = message;
    this.viewerState = 'error';
  }

  private isSupportedUrl(url: string): boolean {
    try {
      const parsedUrl = new URL(url);

      return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
    } catch {
      return false;
    }
  }

  private async withTimeout<T>(task: Promise<T>, timeoutMessage: string): Promise<T> {
    let timeoutId = 0;
    const timeout = new Promise<never>((_, reject) => {
      timeoutId = window.setTimeout(() => reject(new Error(timeoutMessage)), ReportViewerPage.requestTimeoutMs);
    });

    try {
      return await Promise.race([task, timeout]);
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  private getSafeFileName(value: string): string {
    const safeName = value.trim().replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');

    return safeName || 'report';
  }

  private toNativeFilePath(uri: string): string {
    if (!uri.startsWith('file://')) {
      return uri;
    }

    try {
      return decodeURI(new URL(uri).pathname);
    } catch {
      return uri.replace(/^file:\/\//, '');
    }
  }

  private async deleteCachedReport(path = this.cachedReportRelativePath): Promise<void> {
    if (!path || !this.isNativePlatform) {
      return;
    }

    try {
      await Filesystem.deleteFile({
        directory: Directory.Cache,
        path,
      });
    } catch {
      // Cache cleanup should not block navigation if the OS already removed the file.
    } finally {
      if (path === this.cachedReportRelativePath) {
        this.cachedReportRelativePath = '';
        this.nativeReportPath = '';
      }
    }
  }
}

import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { Observable, catchError, finalize, map, tap, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { LoaderService } from './loader.service';
import { ToastService, ToastType } from './toast.service';

export interface RequestOptions {
  headers?: HttpHeaders | Record<string, string | string[]>;
  params?: HttpParams | Record<string, string | number | boolean | ReadonlyArray<string | number | boolean>>;
  useDefaultBearer?: boolean;
}

export interface NormalizedHttpError {
  status: number;
  message: string;
  url: string;
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

@Injectable({
  providedIn: 'root',
})
export class GlobalHttpService {
  private readonly baseUrl = environment.baseUrl;
  private readonly bearerTokenStorageKey = 'nexuspro.auth.bearerToken';
  private readonly dataKeyHeaderName = 'X-Data-Key';
  private readonly verifyAuthCodeEndpoint = '/auth/verifyAuthCode';
  private readonly defaultBearerToken = '1SdGb06fioVbJ7UTkLkyAp+YZSGffGZRVVCg1PMKZ9NhA0PovOuwE1LcMjrCKnFfm5MTaxRE6AJd64aiKhOHLmSyVy6IrT34ip51/9YBFEE=';
  private bearerToken = this.defaultBearerToken;

  constructor(
    private readonly http: HttpClient,
    private readonly toastService: ToastService,
    private readonly loaderService: LoaderService
  ) {}

  get<T>(endpoint: string, options?: RequestOptions): Observable<T> {
    return this.request<T>('GET', endpoint, undefined, options);
  }

  post<T>(endpoint: string, body: unknown, options?: RequestOptions): Observable<T> {
    return this.request<T>('POST', endpoint, body, options);
  }

  put<T>(endpoint: string, body: unknown, options?: RequestOptions): Observable<T> {
    return this.request<T>('PUT', endpoint, body, options);
  }

  patch<T>(endpoint: string, body: unknown, options?: RequestOptions): Observable<T> {
    return this.request<T>('PATCH', endpoint, body, options);
  }

  delete<T>(endpoint: string, options?: RequestOptions): Observable<T> {
    return this.request<T>('DELETE', endpoint, undefined, options);
  }

  async restoreBearerToken(): Promise<void> {
    const { value } = await Preferences.get({ key: this.bearerTokenStorageKey });
    const token = this.normalizeBearerToken(value);

    this.bearerToken = token ?? this.defaultBearerToken;
  }

  async clearBearerToken(): Promise<void> {
    this.bearerToken = this.defaultBearerToken;
    await Preferences.remove({ key: this.bearerTokenStorageKey });
  }

  private request<T>(method: HttpMethod, endpoint: string, body?: unknown, options?: RequestOptions): Observable<T> {
    this.loaderService.show();

    return this.http.request<T>(method, this.buildUrl(endpoint), this.createRequestOptions(options, body)).pipe(
      tap((response) => this.captureVerifyAuthToken(endpoint, response)),
      map((response) => response.body as T),
      catchError((error) => this.handleError(error)),
      finalize(() => this.loaderService.hide())
    );
  }

  private createRequestOptions(options?: RequestOptions, body?: unknown) {
    const requestOptions = {
      ...this.withDefaultBearerAuthorization(options),
      observe: 'response' as const,
    };

    return body === undefined ? requestOptions : { ...requestOptions, body };
  }

  private withDefaultBearerAuthorization(options?: RequestOptions): RequestOptions {
    if (options?.useDefaultBearer === false) {
      return options;
    }

    if (this.hasAuthorizationHeader(options?.headers)) {
      return options ?? {};
    }

    const authorizationHeader = this.createAuthorizationHeader();

    if (options?.headers instanceof HttpHeaders) {
      return {
        ...options,
        headers: options.headers.set('Authorization', authorizationHeader),
      };
    }

    return {
      ...options,
      headers: {
        ...options?.headers,
        Authorization: authorizationHeader,
      },
    };
  }

  private createAuthorizationHeader(): string {
    return `Bearer ${this.bearerToken}`;
  }

  private hasAuthorizationHeader(headers: RequestOptions['headers']): boolean {
    if (!headers) {
      return false;
    }

    if (headers instanceof HttpHeaders) {
      return headers.has('Authorization');
    }

    return Object.keys(headers).some((headerName) => headerName.toLowerCase() === 'authorization');
  }

  private captureVerifyAuthToken(endpoint: string, response: HttpResponse<unknown>): void {
    if (!this.isVerifyAuthEndpoint(endpoint)) {
      return;
    }

    const token = this.normalizeBearerToken(response.headers.get(this.dataKeyHeaderName));

    if (!token) {
      return;
    }

    this.bearerToken = token;
    void this.persistBearerToken(token);
  }

  private async persistBearerToken(token: string): Promise<void> {
    await Preferences.set({
      key: this.bearerTokenStorageKey,
      value: token,
    });
  }

  private isVerifyAuthEndpoint(endpoint: string): boolean {
    return this.normalizeEndpoint(endpoint) === this.normalizeEndpoint(this.verifyAuthCodeEndpoint);
  }

  private normalizeBearerToken(token: string | null): string | null {
    const normalizedToken = token?.trim().replace(/^Bearer\s+/i, '') ?? '';

    return normalizedToken || null;
  }

  private normalizeEndpoint(endpoint: string): string {
    return endpoint.replace(/^https?:\/\/[^/]+/i, '').replace(/^\/+/, '').toLowerCase();
  }

  private buildUrl(endpoint: string): string {
    if (/^https?:\/\//i.test(endpoint)) {
      return endpoint;
    }

    const normalizedBaseUrl = this.baseUrl.replace(/\/+$/, '');
    const normalizedEndpoint = endpoint.replace(/^\/+/, '');

    return normalizedBaseUrl ? `${normalizedBaseUrl}/${normalizedEndpoint}` : `/${normalizedEndpoint}`;
  }

  private handleError(error: unknown): Observable<never> {
    if (error instanceof HttpErrorResponse) {
      const message = this.resolveErrorMessage(error);
      const title = error.status === 401 ? 'Unauthorized' : 'Request Failed';

      this.toastService.showToast(message, title, ToastType.danger);

      return throwError((): NormalizedHttpError => ({
        status: error.status,
        message,
        url: error.url ?? '',
      }));
    }

    this.toastService.showToast('Unexpected error occurred', 'Unexpected Error', ToastType.danger);

    return throwError((): NormalizedHttpError => ({
      status: -1,
      message: 'Something went wrong.',
      url: '',
    }));
  }

  private resolveErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Unable to reach the server. Please check network access or CORS settings.';
    }

    if (error.status === 401) {
      return 'Your session is not authorized. Please sign in again.';
    }

    if (error.status === 400) {
      const payload = error.error as { errors?: Record<string, unknown> } | null;
      const errors = payload?.errors;
      const dtoMessage = this.extractValidationMessage(errors, 'dto');

      if (dtoMessage) {
        return dtoMessage;
      }

      const fallbackValidationMessage = this.extractFirstValidationMessage(errors);

      if (fallbackValidationMessage) {
        return fallbackValidationMessage;
      }
    }

    return 'Something went wrong.';
  }

  private extractValidationMessage(errors: Record<string, unknown> | undefined, key: string): string | null {
    if (!errors || !(key in errors)) {
      return null;
    }

    const value = errors[key];

    if (Array.isArray(value) && value.length > 0) {
      return String(value[0]);
    }

    return typeof value === 'string' ? value : null;
  }

  private extractFirstValidationMessage(errors: Record<string, unknown> | undefined): string | null {
    if (!errors) {
      return null;
    }

    for (const key of Object.keys(errors)) {
      const value = errors[key];

      if (Array.isArray(value) && value.length > 0) {
        return String(value[0]);
      }

      if (typeof value === 'string' && value.trim() !== '') {
        return value;
      }
    }

    return null;
  }
}

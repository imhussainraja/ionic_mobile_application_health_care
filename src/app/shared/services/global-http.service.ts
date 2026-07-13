import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, finalize, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { LoaderService } from './loader.service';
import { ToastService, ToastType } from './toast.service';

export interface RequestOptions {
  headers?: HttpHeaders | Record<string, string | string[]>;
  params?: HttpParams | Record<string, string | number | boolean | ReadonlyArray<string | number | boolean>>;
}

export interface NormalizedHttpError {
  status: number;
  message: string;
  url: string;
}

@Injectable({
  providedIn: 'root',
})
export class GlobalHttpService {
  private readonly baseUrl = environment.baseUrl;
  private readonly bearerToken = '1SdGb06fioVbJ7UTkLkyAp+YZSGffGZRVVCg1PMKZ9NhA0PovOuwE1LcMjrCKnFfm5MTaxRE6AJd64aiKhOHLmSyVy6IrT34ip51/9YBFEE=';

  constructor(
    private readonly http: HttpClient,
    private readonly toastService: ToastService,
    private readonly loaderService: LoaderService
  ) {}

  get<T>(endpoint: string, options?: RequestOptions): Observable<T> {
    this.loaderService.show();

    return this.http.get<T>(this.buildUrl(endpoint), this.withAuthorization(options)).pipe(
      catchError((error) => this.handleError(error)),
      finalize(() => this.loaderService.hide())
    );
  }

  post<T>(endpoint: string, body: unknown, options?: RequestOptions): Observable<T> {
    this.loaderService.show();

    return this.http.post<T>(this.buildUrl(endpoint), body, this.withAuthorization(options)).pipe(
      catchError((error) => this.handleError(error)),
      finalize(() => this.loaderService.hide())
    );
  }

  put<T>(endpoint: string, body: unknown, options?: RequestOptions): Observable<T> {
    this.loaderService.show();

    return this.http.put<T>(this.buildUrl(endpoint), body, this.withAuthorization(options)).pipe(
      catchError((error) => this.handleError(error)),
      finalize(() => this.loaderService.hide())
    );
  }

  patch<T>(endpoint: string, body: unknown, options?: RequestOptions): Observable<T> {
    this.loaderService.show();

    return this.http.patch<T>(this.buildUrl(endpoint), body, this.withAuthorization(options)).pipe(
      catchError((error) => this.handleError(error)),
      finalize(() => this.loaderService.hide())
    );
  }

  delete<T>(endpoint: string, options?: RequestOptions): Observable<T> {
    this.loaderService.show();

    return this.http.delete<T>(this.buildUrl(endpoint), this.withAuthorization(options)).pipe(
      catchError((error) => this.handleError(error)),
      finalize(() => this.loaderService.hide())
    );
  }

  private withAuthorization(options?: RequestOptions): RequestOptions {
    const authorizationHeader = `Bearer ${this.bearerToken}`;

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

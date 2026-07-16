import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { firstValueFrom } from 'rxjs';

import { GlobalHttpService } from '../../shared/services/global-http.service';
import {
  LoginCredentials,
  PatientProfile,
  PatientLoginRequest,
  PatientLoginResponse,
  VerifyAuthCodeRequest,
  VerifyAuthCodeResponse,
} from './models/login-credentials.model';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private readonly verifyAuthCodeResponseStorageKey = 'nexuspro.auth.verifyAuthCodeResponse';
  private readonly selectedProfileStorageKey = 'nexuspro.auth.selectedProfile';
  private readonly applicationId = 4;
  private readonly patientLoginEndpoint = '/auth/patientlogin';
  private readonly verifyAuthCodeEndpoint = '/auth/verifyAuthCode';
  private patientLoginResponse?: PatientLoginResponse;
  private verifyAuthCodeResponse?: VerifyAuthCodeResponse;
  private selectedProfile: PatientProfile | null = null;

  constructor(private readonly httpService: GlobalHttpService) {}

  get savedPatientLoginResponse(): PatientLoginResponse | undefined {
    return this.patientLoginResponse;
  }

  get savedVerifyAuthCodeResponse(): VerifyAuthCodeResponse | undefined {
    return this.verifyAuthCodeResponse;
  }

  get patientProfiles(): PatientProfile[] {
    const data = this.verifyAuthCodeResponse?.data;

    return Array.isArray(data) ? data : [];
  }

  get isAuthenticated(): boolean {
    return this.patientProfiles.length > 0;
  }

  setSelectedProfile(profile: PatientProfile): void {
    this.selectedProfile = profile;
    void this.persistSelectedProfile(profile);
  }

  getSelectedProfile(): PatientProfile | null {
    return this.selectedProfile;
  }

  clearSelectedProfile(): void {
    this.selectedProfile = null;
  }

  async clearAuthState(): Promise<void> {
    this.patientLoginResponse = undefined;
    this.verifyAuthCodeResponse = undefined;
    this.selectedProfile = null;
    await Promise.all([
      Preferences.remove({ key: this.verifyAuthCodeResponseStorageKey }),
      Preferences.remove({ key: this.selectedProfileStorageKey }),
      this.httpService.clearBearerToken(),
    ]);
  }

  async restoreSession(): Promise<void> {
    await this.httpService.restoreBearerToken();

    const verifyAuthCodeResponse = await this.restoreStoredValue<VerifyAuthCodeResponse>(
      this.verifyAuthCodeResponseStorageKey
    );

    if (!verifyAuthCodeResponse || !this.hasVerifiedPatientProfiles(verifyAuthCodeResponse)) {
      this.verifyAuthCodeResponse = undefined;
      this.selectedProfile = null;
      await Promise.all([
        Preferences.remove({ key: this.selectedProfileStorageKey }),
        this.httpService.clearBearerToken(),
      ]);
      return;
    }

    this.verifyAuthCodeResponse = verifyAuthCodeResponse;
    this.selectedProfile = await this.restoreValidSelectedProfile();
  }

  async login(credentials: LoginCredentials): Promise<PatientLoginResponse> {
    this.verifyAuthCodeResponse = undefined;
    this.selectedProfile = null;
    await Promise.all([
      Preferences.remove({ key: this.verifyAuthCodeResponseStorageKey }),
      Preferences.remove({ key: this.selectedProfileStorageKey }),
    ]);

    const response = await firstValueFrom(
      this.httpService.post<PatientLoginResponse>(this.patientLoginEndpoint, this.createLoginRequest(credentials))
    );

    this.patientLoginResponse = response;

    return response;
  }

  async verifyAuthCode(code: string): Promise<VerifyAuthCodeResponse> {
    const response = await firstValueFrom(
      this.httpService.post<VerifyAuthCodeResponse>(this.verifyAuthCodeEndpoint, this.createVerifyAuthCodeRequest(code))
    );

    if (!this.hasVerifiedPatientProfiles(response)) {
      throw new Error('Invalid OTP. Please enter the correct code.');
    }

    this.verifyAuthCodeResponse = response;
    await this.persistVerifyAuthCodeResponse(response);

    return response;
  }

  private createLoginRequest(credentials: LoginCredentials): PatientLoginRequest {
    return {
      ApplicationID: this.applicationId,
      MobileNumber: Number(credentials.mobileNumber.trim()),
    };
  }

  private createVerifyAuthCodeRequest(code: string): VerifyAuthCodeRequest {
    const loginData = this.patientLoginResponse?.data;

    if (!loginData) {
      throw new Error('Patient login response is required before verifying the auth code.');
    }

    return {
      ApplicationID: this.applicationId,
      MobileNumber: Number(loginData.mobileNumber),
      Code: code,
      SessionID: loginData.sessionID,
    };
  }

  private hasVerifiedPatientProfiles(response: VerifyAuthCodeResponse): boolean {
    return Array.isArray(response.data) && response.data.length > 0;
  }

  private async persistVerifyAuthCodeResponse(response: VerifyAuthCodeResponse): Promise<void> {
    await Preferences.set({
      key: this.verifyAuthCodeResponseStorageKey,
      value: JSON.stringify(response),
    });
  }

  private async persistSelectedProfile(profile: PatientProfile): Promise<void> {
    await Preferences.set({
      key: this.selectedProfileStorageKey,
      value: JSON.stringify(profile),
    });
  }

  private async restoreValidSelectedProfile(): Promise<PatientProfile | null> {
    const selectedProfile = await this.restoreStoredValue<PatientProfile>(this.selectedProfileStorageKey);

    if (!selectedProfile) {
      return null;
    }

    const isKnownProfile = this.patientProfiles.some((profile) => profile.id === selectedProfile.id);

    if (!isKnownProfile) {
      await Preferences.remove({ key: this.selectedProfileStorageKey });
      return null;
    }

    return selectedProfile;
  }

  private async restoreStoredValue<T>(key: string): Promise<T | null> {
    const { value } = await Preferences.get({ key });

    if (!value) {
      return null;
    }

    try {
      return JSON.parse(value) as T;
    } catch {
      await Preferences.remove({ key });
      return null;
    }
  }
}

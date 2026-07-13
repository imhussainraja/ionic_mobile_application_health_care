import { Injectable } from '@angular/core';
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
    return this.verifyAuthCodeResponse?.data ?? [];
  }

  setSelectedProfile(profile: PatientProfile): void {
    this.selectedProfile = profile;
  }

  getSelectedProfile(): PatientProfile | null {
    return this.selectedProfile;
  }

  clearSelectedProfile(): void {
    this.selectedProfile = null;
  }

  async login(credentials: LoginCredentials): Promise<PatientLoginResponse> {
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

    this.verifyAuthCodeResponse = response;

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
}

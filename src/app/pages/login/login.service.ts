import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { GlobalHttpService } from '../../shared/services/global-http.service';
import { LoginCredentials, PatientLoginRequest, PatientLoginResponse } from './models/login-credentials.model';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private readonly applicationId = 4;
  private readonly patientLoginEndpoint = '/auth/patientlogin';
  private patientLoginResponse?: PatientLoginResponse;

  constructor(private readonly httpService: GlobalHttpService) {}

  get savedPatientLoginResponse(): PatientLoginResponse | undefined {
    return this.patientLoginResponse;
  }

  async login(credentials: LoginCredentials): Promise<PatientLoginResponse> {
    const response = await firstValueFrom(
      this.httpService.post<PatientLoginResponse>(this.patientLoginEndpoint, this.createLoginRequest(credentials))
    );

    this.patientLoginResponse = response;

    return response;
  }

  private createLoginRequest(credentials: LoginCredentials): PatientLoginRequest {
    return {
      ApplicationID: this.applicationId,
      MobileNumber: Number(credentials.mobileNumber.trim()),
    };
  }
}

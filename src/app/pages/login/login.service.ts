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
  private verifyAuthCodeResponse?: VerifyAuthCodeResponse = this.createMockVerifyAuthCodeResponse();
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

  private createMockVerifyAuthCodeResponse(): VerifyAuthCodeResponse {
    return {
      status: 0,
      message: '',
      data: [
        {
          id: 620,
          firstName: 'Patrick',
          lastName: 'Were',
          fhName: null,
          patientNumber: '101-24-00620',
          sex: 1,
          nic: null,
          dateOfBirth: '1994-09-25T00:00:00',
          bloodGroup: 'Unknown',
          phone: '',
          email: null,
          mobile: '254720279448',
          location: 'Testing Center E',
          city: null,
          address: null,
          ageSex: '31 Yr(s)/Male',
          userID: '254720279448',
          userName: null,
          password: null,
          question: '',
          answer: '',
          accountTypeID: 6,
          sessionID: 13488,
          cityLocationID: 0,
          cityLocationName: null,
          riderType: 0,
          riderTypeName: null,
          riderStatLabCenters: null,
          patientAddresses: [
            {
              addressID: 148,
              requestID: 0,
              patientMobile: '254720279448',
              patientNumber: null,
              addressType: 'other',
              city: null,
              address: 'PR7C+999, Muindi Mbingu St, Nairobi, Kenya',
              latitude: '-1.2865786',
              longitude: '36.820994',
            },
            {
              addressID: 147,
              requestID: 0,
              patientMobile: '254720279448',
              patientNumber: null,
              addressType: 'testing',
              city: null,
              address: '1600 N Coit Rd, Richardson, TX 75080',
              latitude: '32.9725927',
              longitude: '-96.76771719999999',
            },
          ],
        },
        {
          id: 1708,
          firstName: 'Guarantor',
          lastName: '.',
          fhName: null,
          patientNumber: '101-24-01708',
          sex: 1,
          nic: null,
          dateOfBirth: '2002-10-23T00:00:00',
          bloodGroup: 'Unknown',
          phone: '',
          email: '',
          mobile: '254720279448',
          location: 'Testing Center E',
          city: null,
          address: null,
          ageSex: '23 Yr(s)/Male',
          userID: '254720279448',
          userName: null,
          password: null,
          question: '',
          answer: '',
          accountTypeID: 6,
          sessionID: 13488,
          cityLocationID: 0,
          cityLocationName: null,
          riderType: 0,
          riderTypeName: null,
          riderStatLabCenters: null,
          patientAddresses: [
            {
              addressID: 148,
              requestID: 0,
              patientMobile: '254720279448',
              patientNumber: null,
              addressType: 'other',
              city: null,
              address: 'PR7C+999, Muindi Mbingu St, Nairobi, Kenya',
              latitude: '-1.2865786',
              longitude: '36.820994',
            },
            {
              addressID: 39,
              requestID: 0,
              patientMobile: '254720279448',
              patientNumber: null,
              addressType: 'Office',
              city: 'Nairobi',
              address: 'Nairobi, Kenya',
              latitude: '-1.3031769',
              longitude: '36.8101247',
            },
          ],
        },
      ],
    };
  }
}

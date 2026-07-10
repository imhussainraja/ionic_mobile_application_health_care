export class LoginCredentials {
  constructor(public mobileNumber = '') {}
}

export interface PatientLoginRequest {
  ApplicationID: 4;
  MobileNumber: number;
}

export interface PatientLoginData {
  sessionID: number;
  mobileNumber: string;
  message: string;
}

export interface PatientLoginResponse {
  status: number;
  message: string;
  data: PatientLoginData;
}

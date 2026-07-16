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

export interface VerifyAuthCodeRequest {
  ApplicationID: 4;
  MobileNumber: number;
  Code: string;
  SessionID: number;
}

export interface PatientAddress {
  addressID: number;
  requestID: number;
  patientMobile: string;
  patientNumber: string | null;
  addressType: string | null;
  city: string | null;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
}

export interface PatientProfile {
  id: number;
  firstName: string;
  lastName: string;
  fhName: string | null;
  patientNumber: string;
  sex: number;
  nic: string | null;
  dateOfBirth: string | null;
  bloodGroup: string | null;
  phone: string | null;
  email: string | null;
  mobile: string;
  location: string | null;
  city: string | null;
  address: string | null;
  ageSex: string | null;
  userID: string;
  userName: string | null;
  password: string | null;
  question: string | null;
  answer: string | null;
  accountTypeID: number;
  sessionID: number;
  cityLocationID: number;
  cityLocationName: string | null;
  riderType: number;
  riderTypeName: string | null;
  riderStatLabCenters: unknown;
  patientAddresses: PatientAddress[];
}

export interface VerifyAuthCodeResponse {
  status: number;
  message: string;
  data: PatientProfile[] | string | null;
}

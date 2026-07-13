export interface PatientCasesRequest {
  PatientNumber: string;
  UserID: string;
  ID: number;
  FromDate: string;
  ToDate: string;
  SessionID: number;
}

export interface PatientCasesResponse {
  status: number;
  message: string;
  data: PatientCasePatient[];
}

export interface PatientCasePatient {
  id: number;
  firstName: string;
  lastName: string;
  patientNumber: string;
  userID: string | null;
  cases: PatientCase[];
}

export interface PatientCase {
  id: number;
  caseNumber: string;
  patientID: number;
  registrationDate: string;
  reportingDate: string;
  totalAmount: number;
  netAmount: number;
  url: string | null;
  invoiceURL: string | null;
  caseDetails: PatientCaseDetail[];
}

export interface PatientCaseDetail {
  id: number;
  caseID: number;
  testID: number;
  testName: string;
  rate: number;
  testStatus: number;
  reportingDate: string;
  url: string | null;
}

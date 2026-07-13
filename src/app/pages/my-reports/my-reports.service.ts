import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { GlobalHttpService } from '../../shared/services/global-http.service';
import { PatientProfile } from '../login/models/login-credentials.model';
import {
  PatientCasesRequest,
  PatientCasesResponse,
} from './models/patient-cases.model';

export interface PatientCasesDateRange {
  fromDate: string;
  toDate: string;
}

@Injectable()
export class MyReportsService {
  private readonly patientCasesEndpoint = '/patient/patientcases';

  constructor(private readonly httpService: GlobalHttpService) {}

  getDefaultDateRange(referenceDate = new Date()): PatientCasesDateRange {
    const fromDate = new Date(referenceDate);
    fromDate.setFullYear(fromDate.getFullYear() - 2);

    return {
      fromDate: this.formatInputDate(fromDate),
      toDate: this.formatInputDate(referenceDate),
    };
  }

  async getPatientCases(profile: PatientProfile, dateRange: PatientCasesDateRange): Promise<PatientCasesResponse> {
    const request = this.createPatientCasesRequest(profile, dateRange);

    return firstValueFrom(
      this.httpService.post<PatientCasesResponse>(this.patientCasesEndpoint, request)
    );
  }

  private createPatientCasesRequest(profile: PatientProfile, dateRange: PatientCasesDateRange): PatientCasesRequest {
    return {
      PatientNumber: profile.patientNumber,
      UserID: profile.userID,
      ID: profile.id,
      FromDate: this.formatApiDate(dateRange.fromDate, 'start'),
      ToDate: this.formatApiDate(dateRange.toDate, 'end'),
      // SessionID: profile.sessionID,
      SessionID: 13533,
    };
  }

  private formatInputDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  private formatApiDate(dateValue: string, boundary: 'start' | 'end'): string {
    const time = boundary === 'start' ? '00:00:00.000Z' : '23:59:59.000Z';

    return `${dateValue}T${time}`;
  }
}

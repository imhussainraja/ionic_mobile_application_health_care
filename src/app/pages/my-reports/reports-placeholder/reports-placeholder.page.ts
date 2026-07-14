import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonDatetime,
  IonIcon,
  IonRippleEffect,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  calendarOutline,
  chevronDownOutline,
  documentOutline,
  documentTextOutline,
  downloadOutline,
  eyeOutline,
  searchOutline,
} from 'ionicons/icons';

import { LoginService } from '../../login/login.service';
import { PatientProfile } from '../../login/models/login-credentials.model';
import { MyReportsService, PatientCasesDateRange } from '../my-reports.service';
import { PatientCase, PatientCasesResponse } from '../models/patient-cases.model';

interface ReportCaseCard {
  case: PatientCase;
  patientName: string;
}

type ActiveDatePicker = 'start' | 'end';

@Component({
  selector: 'app-reports-placeholder',
  templateUrl: './reports-placeholder.page.html',
  styleUrls: ['./reports-placeholder.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonDatetime,
    IonIcon,
    IonRippleEffect,
  ],
  providers: [
    MyReportsService,
  ],
})
export class ReportsPlaceholderPage implements OnInit, OnDestroy {
  selectedProfile: PatientProfile | null = null;
  searchQuery = '';
  dateRange: PatientCasesDateRange;
  reportCases: ReportCaseCard[] = [];
  expandedCaseIds = new Set<number>();
  errorMessage = '';
  isLoading = false;
  activeDatePicker: ActiveDatePicker | null = null;

  constructor(
    private readonly loginService: LoginService,
    private readonly myReportsService: MyReportsService,
    private readonly router: Router
  ) {
    addIcons({
      calendarOutline,
      chevronDownOutline,
      documentOutline,
      documentTextOutline,
      downloadOutline,
      eyeOutline,
      searchOutline,
    });

    this.dateRange = this.myReportsService.getDefaultDateRange();
  }

  async ngOnInit(): Promise<void> {
    this.selectedProfile = this.loginService.getSelectedProfile();

    if (!this.selectedProfile) {
      await this.router.navigateByUrl('/my-reports');
      return;
    }

    await this.loadReports();
  }

  ngOnDestroy(): void {
    this.loginService.clearSelectedProfile();
    this.clearPageState();
  }

  get selectedProfileName(): string {
    if (!this.selectedProfile) {
      return '';
    }

    const nameParts = [this.selectedProfile.firstName, this.selectedProfile.lastName]
      .map((namePart) => namePart?.trim())
      .filter((namePart): namePart is string => Boolean(namePart && namePart !== '.'));

    return nameParts.join(' ') || this.selectedProfile.patientNumber;
  }

  get filteredCases(): ReportCaseCard[] {
    const searchQuery = this.normalize(this.searchQuery);
    const startTime = this.getDateBoundaryTime(this.dateRange.fromDate, 'start');
    const endTime = this.getDateBoundaryTime(this.dateRange.toDate, 'end');

    return this.reportCases.filter((reportCase) => {
      const reportTime = new Date(reportCase.case.reportingDate).getTime();
      const matchesSearch = !searchQuery || this.matchesSearchQuery(reportCase, searchQuery);
      const matchesStartDate = !startTime || reportTime >= startTime;
      const matchesEndDate = !endTime || reportTime <= endTime;

      return matchesSearch && matchesStartDate && matchesEndDate;
    });
  }

  get totalCases(): number {
    return this.filteredCases.length;
  }

  async loadReports(): Promise<void> {
    if (!this.selectedProfile) {
      return;
    }

    this.errorMessage = '';
    this.isLoading = true;

    try {
      const response = await this.myReportsService.getPatientCases(this.selectedProfile, this.dateRange);
      this.reportCases = this.createReportCases(response);
    } catch {
      this.reportCases = [];
      this.errorMessage = 'Unable to load reports. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.dateRange = this.myReportsService.getDefaultDateRange();
    this.expandedCaseIds.clear();
    this.activeDatePicker = null;
  }

  toggleDatePicker(datePicker: ActiveDatePicker): void {
    this.activeDatePicker = this.activeDatePicker === datePicker ? null : datePicker;
  }

  updateStartDate(value: string | string[] | null | undefined): void {
    this.dateRange = {
      ...this.dateRange,
      fromDate: this.normalizeDateValue(value, this.dateRange.fromDate),
    };
    this.activeDatePicker = null;
  }

  updateEndDate(value: string | string[] | null | undefined): void {
    this.dateRange = {
      ...this.dateRange,
      toDate: this.normalizeDateValue(value, this.dateRange.toDate),
    };
    this.activeDatePicker = null;
  }

  toggleCase(caseId: number): void {
    if (this.expandedCaseIds.has(caseId)) {
      this.expandedCaseIds.delete(caseId);
      return;
    }

    this.expandedCaseIds.add(caseId);
  }

  isCaseExpanded(caseId: number): boolean {
    return this.expandedCaseIds.has(caseId);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-PK', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    }).format(amount);
  }

  formatDisplayDate(dateValue: string): string {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return 'Date unavailable';
    }

    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  }

  getReportUrl(reportCase: PatientCase): string {
    const caseUrl = reportCase.url?.trim();

    if (caseUrl) {
      return caseUrl;
    }

    return reportCase.caseDetails.find((detail) => detail.url?.trim())?.url?.trim() ?? '';
  }

  async viewReport(reportCase: PatientCase): Promise<void> {
    const reportUrl = this.getReportUrl(reportCase);

    if (!reportUrl) {
      return;
    }

    await this.router.navigate(['/my-reports/report-viewer'], {
      queryParams: {
        caseNumber: reportCase.caseNumber,
        url: reportUrl,
      },
    });
  }

  downloadReport(reportCase: PatientCase): void {
    const reportUrl = this.getReportUrl(reportCase);

    if (!reportUrl) {
      return;
    }

    const downloadLink = document.createElement('a');
    downloadLink.href = reportUrl;
    downloadLink.download = `${reportCase.caseNumber || 'report'}.pdf`;
    downloadLink.target = '_blank';
    downloadLink.rel = 'noopener noreferrer';
    downloadLink.click();
  }

  private createReportCases(response: PatientCasesResponse): ReportCaseCard[] {
    return response.data.reduce<ReportCaseCard[]>((reportCases, patient) => {
      const patientName = this.formatPatientName(patient.firstName, patient.lastName, patient.patientNumber);
      const patientCases = patient.cases.map((patientCase) => ({
        case: patientCase,
        patientName,
      }));

      return [...reportCases, ...patientCases];
    }, []);
  }

  private formatPatientName(firstName: string, lastName: string, fallback: string): string {
    const nameParts = [firstName, lastName]
      .map((namePart) => namePart?.trim())
      .filter((namePart): namePart is string => Boolean(namePart && namePart !== '.'));

    return nameParts.join(' ') || fallback;
  }

  private normalize(value: string): string {
    return value.trim().toLowerCase();
  }

  private normalizeDateValue(value: string | string[] | null | undefined, fallback: string): string {
    const dateValue = Array.isArray(value) ? value[0] : value;

    return dateValue?.slice(0, 10) || fallback;
  }

  private clearPageState(): void {
    this.selectedProfile = null;
    this.searchQuery = '';
    this.reportCases = [];
    this.expandedCaseIds.clear();
    this.errorMessage = '';
    this.isLoading = false;
    this.activeDatePicker = null;
  }

  private matchesSearchQuery(reportCase: ReportCaseCard, searchQuery: string): boolean {
    const matchesCaseNumber = this.normalize(reportCase.case.caseNumber).includes(searchQuery);
    const matchesTestName = reportCase.case.caseDetails.some((detail) =>
      this.normalize(detail.testName).includes(searchQuery)
    );

    return matchesCaseNumber || matchesTestName;
  }

  private getDateBoundaryTime(dateValue: string, boundary: 'start' | 'end'): number | null {
    if (!dateValue) {
      return null;
    }

    const date = new Date(`${dateValue}T${boundary === 'start' ? '00:00:00' : '23:59:59'}`);
    const time = date.getTime();

    return Number.isNaN(time) ? null : time;
  }
}

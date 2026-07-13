import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { LoginService } from '../../login/login.service';
import { PatientProfile } from '../../login/models/login-credentials.model';

@Component({
  selector: 'app-reports-placeholder',
  templateUrl: './reports-placeholder.page.html',
  styleUrls: ['./reports-placeholder.page.scss'],
  standalone: true,
})
export class ReportsPlaceholderPage implements OnInit {
  selectedProfile: PatientProfile | null = null;

  constructor(
    private readonly loginService: LoginService,
    private readonly router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    this.selectedProfile = this.loginService.getSelectedProfile();

    if (!this.selectedProfile) {
      await this.router.navigateByUrl('/my-reports');
    }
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
}

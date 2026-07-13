import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonIcon,
  IonRippleEffect,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  person,
} from 'ionicons/icons';

import { LoginService } from '../login/login.service';
import { PatientProfile } from '../login/models/login-credentials.model';

interface PatientProfileCard {
  id: number;
  name: string;
  gender: string;
  ageLabel: string;
  profile: PatientProfile;
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonRippleEffect,
  ],
})
export class ProfilePage {
  readonly profiles: PatientProfileCard[];
  readonly isReportsMode: boolean;

  constructor(
    private readonly loginService: LoginService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {
    addIcons({
      addOutline,
      person,
    });

    this.isReportsMode = this.route.snapshot.routeConfig?.path === 'my-reports';
    this.profiles = this.loginService.patientProfiles.map((profile) => this.createProfileCard(profile));
  }

  get showCreateButton(): boolean {
    return !this.isReportsMode;
  }

  async selectProfile(profile: PatientProfile): Promise<void> {
    if (!this.isReportsMode) {
      return;
    }

    this.loginService.setSelectedProfile(profile);
    await this.router.navigateByUrl('/my-reports/details');
  }

  private createProfileCard(profile: PatientProfile): PatientProfileCard {
    const { ageLabel, gender } = this.parseAgeSex(profile);

    return {
      id: profile.id,
      name: this.formatName(profile),
      gender,
      ageLabel,
      profile,
    };
  }

  private formatName(profile: PatientProfile): string {
    const nameParts = [profile.firstName, profile.lastName]
      .map((namePart) => namePart?.trim())
      .filter((namePart): namePart is string => Boolean(namePart && namePart !== '.'));

    return nameParts.join(' ') || profile.patientNumber;
  }

  private parseAgeSex(profile: PatientProfile): Pick<PatientProfileCard, 'ageLabel' | 'gender'> {
    const [agePart, genderPart] = profile.ageSex?.split('/') ?? [];
    const age = agePart?.match(/\d+/)?.[0];
    const gender = genderPart?.trim() || this.getGenderLabel(profile.sex);

    return {
      ageLabel: age ? `${age} year old` : 'Age unavailable',
      gender,
    };
  }

  private getGenderLabel(sex: number): string {
    return sex === 1 ? 'Male' : sex === 2 ? 'Female' : 'Gender unavailable';
  }
}

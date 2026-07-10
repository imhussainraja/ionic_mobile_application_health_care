import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonText,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';

import { LoginService } from '../login.service';

@Component({
  selector: 'app-verify-auth',
  templateUrl: './verify-auth.page.html',
  styleUrls: ['./verify-auth.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonContent,
    IonIcon,
    IonInput,
    IonText,
  ],
})
export class VerifyAuthPage {
  readonly code = ['', '', '', '', '', ''];

  constructor(
    private readonly loginService: LoginService,
    private readonly router: Router
  ) {
    addIcons({ arrowBackOutline });
  }

  get mobileNumber(): string {
    return this.loginService.savedPatientLoginResponse?.data.mobileNumber ?? '';
  }

  get isCodeComplete(): boolean {
    return this.code.every((digit) => /^\d$/.test(digit));
  }

  get maskedMobileNumber(): string {
    return this.mobileNumber || 'your mobile number';
  }

  trackByIndex(index: number): number {
    return index;
  }

  updateDigit(index: number, value: string | number | null | undefined): void {
    this.code[index] = String(value ?? '').replace(/\D/g, '').slice(0, 1);
  }

  async editMobileNumber(): Promise<void> {
    await this.router.navigateByUrl('/login');
  }

  continueLogin(): void {
    if (!this.isCodeComplete) {
      return;
    }

    // OTP verification endpoint will be connected here when available.
  }
}

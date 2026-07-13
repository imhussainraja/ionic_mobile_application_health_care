import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonSpinner,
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
    FormsModule,
    IonButton,
    IonContent,
    IonIcon,
    IonInput,
    IonSpinner,
    IonText,
  ],
})
export class VerifyAuthPage {
  readonly code = ['', '', '', '', '', ''];
  errorMessage = '';
  isSubmitting = false;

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
    // return this.code.every((digit) => /^\d$/.test(digit));
    return true;
  }

  get maskedMobileNumber(): string {
    return this.mobileNumber || 'your mobile number';
  }

  updateDigit(index: number, value: string | number | null | undefined): void {
    this.code[index] = String(value ?? '').replace(/\D/g, '').slice(0, 1);
  }

  async editMobileNumber(): Promise<void> {
    await this.router.navigateByUrl('/login');
  }

  async continueLogin(): Promise<void> {
    // this.errorMessage = '';

    // if (!this.isCodeComplete) {
    //   this.errorMessage = 'Enter the 6-digit verification code.';
    //   return;
    // }

    // this.isSubmitting = true;

    // try {
    //   await this.loginService.verifyAuthCode(this.code.join(''));
    //   await this.router.navigateByUrl('/home');
    // } catch {
    //   this.errorMessage = 'Unable to verify code. Please try again.';
    // } finally {
    //   this.isSubmitting = false;
    // }

    await this.router.navigateByUrl('/home');
  }
}

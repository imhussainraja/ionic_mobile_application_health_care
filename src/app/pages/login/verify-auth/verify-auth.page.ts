import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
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
export class VerifyAuthPage implements OnInit {
  @ViewChildren('otpInput') private readonly otpInputs?: QueryList<IonInput>;

  readonly code = ['', '', '', '', '', ''];
  errorMessage = '';
  isSubmitting = false;

  constructor(
    private readonly loginService: LoginService,
    private readonly router: Router
  ) {
    addIcons({ arrowBackOutline });
  }

  async ngOnInit(): Promise<void> {
    if (this.loginService.isAuthenticated) {
      await this.router.navigateByUrl('/home', { replaceUrl: true });
    }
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

  updateDigit(index: number, value: string | number | null | undefined): void {
    const digit = String(value ?? '').replace(/\D/g, '').slice(0, 1);
    this.code[index] = digit;

    if (digit) {
      this.focusDigit(index + 1);
    }
  }

  handleDigitKeydown(index: number, event: KeyboardEvent): void {
    if (event.key !== 'Backspace') {
      return;
    }

    if (this.code[index]) {
      this.code[index] = '';
      return;
    }

    event.preventDefault();
    this.focusDigit(index - 1);
  }

  async editMobileNumber(): Promise<void> {
    await this.router.navigateByUrl('/login');
  }

  async continueLogin(): Promise<void> {
    this.errorMessage = '';

    if (!this.isCodeComplete) {
      this.errorMessage = 'Enter the 6-digit verification code.';
      return;
    }

    this.isSubmitting = true;

    try {
      await this.loginService.verifyAuthCode(this.code.join(''));
      await this.router.navigateByUrl('/home', { replaceUrl: true });
    } catch(error) {
      console.error('Error verifying auth code:', error);
      this.errorMessage = error instanceof Error ? error.message : 'Unable to verify code. Please try again.';
    } finally {
      this.isSubmitting = false;
    }

    // await this.router.navigateByUrl('/home');
  }

  private focusDigit(index: number): void {
    const input = this.otpInputs?.get(index);

    if (!input) {
      return;
    }

    setTimeout(() => void input.setFocus());
  }
}

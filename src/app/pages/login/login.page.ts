import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonContent,
  IonInput,
  IonItem,
  IonSpinner,
  IonText,
} from '@ionic/angular/standalone';

import { LoginCredentials, LoginSession } from './models/login-credentials.model';
import { LoginService } from './login.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonContent,
    IonInput,
    IonItem,
    IonSpinner,
    IonText,
  ],
})
export class LoginPage {
  readonly credentials = new LoginCredentials();

  errorMessage = '';
  isSubmitting = false;
  session?: LoginSession;

  constructor(private readonly loginService: LoginService) {}

  async login(): Promise<void> {
    this.errorMessage = '';
    this.session = undefined;

    if (!this.isFormValid()) {
      this.errorMessage = 'Enter your email address or phone number.';
      return;
    }

    this.isSubmitting = true;

    try {
      this.session = await this.loginService.login(this.credentials);
    } catch {
      this.errorMessage = 'Unable to sign in. Please try again.';
    } finally {
      this.isSubmitting = false;
    }
  }

  private isFormValid(): boolean {
    return this.credentials.emailOrPhone.trim().length >= 3;
  }
}

import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonItem,
  IonNote,
  IonSpinner,
  IonText,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  logInOutline,
  mailOutline,
} from 'ionicons/icons';

import { LoginService } from './login.service';
import { LoginCredentials, PatientLoginResponse } from './models/login-credentials.model';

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
    IonIcon,
    IonInput,
    IonItem,
    IonNote,
    IonSpinner,
    IonText,
  ],
})
export class LoginPage {
  readonly credentials = new LoginCredentials();

  errorMessage = '';
  isSubmitting = false;
  loginResponse?: PatientLoginResponse;

  constructor(private readonly loginService: LoginService) {
    addIcons({
      logInOutline,
      mailOutline,
    });
  }

  async login(): Promise<void> {
    this.errorMessage = '';
    this.loginResponse = undefined;

    if (!this.isFormValid()) {
      this.errorMessage = 'Enter a valid mobile number.';
      return;
    }

    this.isSubmitting = true;

    try {
      this.loginResponse = await this.loginService.login(this.credentials);
    } catch {
      this.errorMessage = 'Unable to sign in. Please try again.';
    } finally {
      this.isSubmitting = false;
    }
  }

  private isFormValid(): boolean {
    return /^\d{7,15}$/.test(this.credentials.mobileNumber.trim());
  }
}

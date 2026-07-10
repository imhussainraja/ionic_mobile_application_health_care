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
import { LoginCredentials, LoginSession } from './models/login-credentials.model';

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
  session?: LoginSession;

  constructor(private readonly loginService: LoginService) {
    addIcons({
      logInOutline,
      mailOutline,
    });
  }

  async login(): Promise<void> {
    this.errorMessage = '';
    this.session = undefined;

    if (!this.isFormValid()) {
      this.errorMessage = 'Enter a valid email address.';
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
    return this.isEmailValid(this.credentials.email);
  }

  private isEmailValid(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }
}

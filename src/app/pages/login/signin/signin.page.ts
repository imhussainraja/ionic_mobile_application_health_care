import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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

import { LoginService } from '../login.service';
import { LoginCredentials, PatientLoginResponse } from '../models/login-credentials.model';

@Component({
  selector: 'app-signin',
  templateUrl: './signin.page.html',
  styleUrls: ['./signin.page.scss'],
  standalone: true,
  imports: [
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
export class SigninPage {
  readonly credentials = new LoginCredentials();

  errorMessage = '';
  isSubmitting = false;
  loginResponse?: PatientLoginResponse;

  constructor(
    private readonly loginService: LoginService,
    private readonly router: Router
  ) {
    addIcons({
      logInOutline,
      mailOutline,
    });
  }

  async login(): Promise<void> {
    // this.errorMessage = '';
    // this.loginResponse = undefined;

    // if (!this.isFormValid()) {
    //   this.errorMessage = 'Enter a valid mobile number.';
    //   return;
    // }

    // this.isSubmitting = true;

    // try {
    //   this.loginResponse = await this.loginService.login(this.credentials);
    //   await this.router.navigateByUrl('/login/verify-auth');
    // } catch {
    //   this.errorMessage = 'Unable to sign in. Please try again.';
    // } finally {
    //   this.isSubmitting = false;
    // }


    await this.router.navigateByUrl('/login/verify-auth');
  }

  private isFormValid(): boolean {
    return /^\d{7,15}$/.test(this.credentials.mobileNumber.trim());
  }
}

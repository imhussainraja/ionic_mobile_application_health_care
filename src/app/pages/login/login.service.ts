import { Injectable } from '@angular/core';

import { LoginCredentials, LoginSession } from './models/login-credentials.model';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  async login(credentials: LoginCredentials): Promise<LoginSession> {
    await this.simulateNetworkDelay();

    return {
      accessToken: this.createSessionToken(credentials.emailOrPhone),
      identifier: credentials.emailOrPhone.trim(),
    };
  }

  private simulateNetworkDelay(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(resolve, 500);
    });
  }

  private createSessionToken(identifier: string): string {
    return btoa(`${identifier}:${Date.now()}`);
  }
}

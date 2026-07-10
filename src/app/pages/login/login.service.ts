import { Injectable } from '@angular/core';

import { LoginCredentials, LoginSession } from './models/login-credentials.model';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  async login(credentials: LoginCredentials): Promise<LoginSession> {
    await this.simulateNetworkDelay();

    return {
      accessToken: this.createSessionToken(credentials.email),
      displayName: this.getDisplayName(credentials.email),
      role: 'Care Team',
    };
  }

  private simulateNetworkDelay(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(resolve, 500);
    });
  }

  private createSessionToken(email: string): string {
    return btoa(`${email}:${Date.now()}`);
  }

  private getDisplayName(email: string): string {
    const [name] = email.split('@');

    return name
      .split(/[._-]/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ') || 'Clinical User';
  }
}

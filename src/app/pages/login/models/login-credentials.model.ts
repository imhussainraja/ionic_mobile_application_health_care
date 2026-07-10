export class LoginCredentials {
  constructor(public emailOrPhone = '') {}
}

export interface LoginSession {
  accessToken: string;
  identifier: string;
}

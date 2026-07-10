export class LoginCredentials {
  constructor(public email = '') {}
}

export interface LoginSession {
  accessToken: string;
  displayName: string;
  role: string;
}

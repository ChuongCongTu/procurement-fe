export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: string;
  email: string;
  role: 'ADMIN' | 'INVESTOR' | 'CONTRACTOR';
}

export interface CurrentUser {
  token: string;
  userId: string;
  email: string;
  role: 'ADMIN' | 'INVESTOR' | 'CONTRACTOR';
}

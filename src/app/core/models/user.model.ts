export interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
  code?: string;
}

export interface LoginRequest {
  code: string;
  password: string;
  estado_id: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

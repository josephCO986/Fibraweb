import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { User, LoginRequest, LoginResponse, AuthState } from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly USER_KEY = 'user_data';
  private readonly API_URL = environment.apiUrl;

  private http = inject(HttpClient);
  private router = inject(Router);

  private authStateSubject = new BehaviorSubject<AuthState>({
    user: this.getUserFromStorage(),
    token: this.getToken(),
    isAuthenticated: this.hasValidToken()
  });

  public authState$ = this.authStateSubject.asObservable();

  constructor() {
    // Verificar si el token es válido al iniciar
    if (this.hasValidToken()) {
      this.validateToken();
    }
  }

  /**
   * Iniciar sesión
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<any>(`${this.API_URL}/Auth/login`, credentials)
      .pipe(
        map(response => {
          console.log('Respuesta original de la API:', response);
          
          // Transformar la respuesta al formato esperado
          const transformedResponse: LoginResponse = {
            token: response.token || response.accessToken || response.jwt || '',
            refreshToken: response.refreshToken || response.refresh_token,
            user: {
              id: response.id || response.userId || response.user?.id || credentials.code,
              name: response.nombre || response.name || response.userName || response.fullName || 
                    response.user?.nombre || response.user?.name || credentials.code,
              email: response.email || response.correo || response.user?.email || 
                     response.user?.correo || `${credentials.code}@fibraweb.com`,
              code: response.code || response.codigo || response.userCode || 
                    response.user?.code || credentials.code,
              role: response.role || response.rol || response.userRole || 
                    response.user?.role || response.user?.rol || 'user'
            }
          };
          
          console.log('Respuesta transformada:', transformedResponse);
          return transformedResponse;
        }),
        tap(response => {
          this.setSession(response);
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Cerrar sesión
   */
  logout(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  /**
   * Registrar usuario
   */
  register(userData: any): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/auth/register`, userData)
      .pipe(
        tap(response => {
          this.setSession(response);
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Refrescar token
   */
  refreshToken(): Observable<any> {
    const refreshToken = this.getRefreshToken();
    return this.http.post<any>(`${this.API_URL}/auth/refresh`, { refreshToken })
      .pipe(
        tap(response => {
          if (response.token) {
            this.setToken(response.token);
          }
        }),
        catchError(error => {
          this.logout();
          return throwError(() => error);
        })
      );
  }

  /**
   * Validar token actual
   */
  validateToken(): Observable<boolean> {
    return this.http.get<{ valid: boolean }>(`${this.API_URL}/auth/validate`)
      .pipe(
        map(response => response.valid),
        catchError(() => {
          this.logout();
          return throwError(() => new Error('Token inválido'));
        })
      );
  }

  /**
   * Obtener usuario actual
   */
  getCurrentUser(): User | null {
    return this.authStateSubject.value.user;
  }

  /**
   * Verificar si está autenticado
   */
  isAuthenticated(): boolean {
    return this.authStateSubject.value.isAuthenticated;
  }

  /**
   * Obtener token
   */
  getToken(): string | null {
    if (this.isBrowser()) {
      return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }

  /**
   * Obtener refresh token
   */
  getRefreshToken(): string | null {
    if (this.isBrowser()) {
      return localStorage.getItem(this.REFRESH_TOKEN_KEY);
    }
    return null;
  }

  /**
   * Establecer sesión
   */
  private setSession(authResult: LoginResponse): void {
    if (this.isBrowser()) {
      localStorage.setItem(this.TOKEN_KEY, authResult.token);
      localStorage.setItem(this.USER_KEY, JSON.stringify(authResult.user));
      
      if (authResult.refreshToken) {
        localStorage.setItem(this.REFRESH_TOKEN_KEY, authResult.refreshToken);
      }

      this.authStateSubject.next({
        user: authResult.user,
        token: authResult.token,
        isAuthenticated: true
      });
    }
  }

  /**
   * Establecer token
   */
  private setToken(token: string): void {
    if (this.isBrowser()) {
      localStorage.setItem(this.TOKEN_KEY, token);
      const currentState = this.authStateSubject.value;
      this.authStateSubject.next({
        ...currentState,
        token
      });
    }
  }

  /**
   * Limpiar sesión
   */
  private clearSession(): void {
    if (this.isBrowser()) {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.REFRESH_TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);

      this.authStateSubject.next({
        user: null,
        token: null,
        isAuthenticated: false
      });
    }
  }

  /**
   * Obtener usuario del almacenamiento
   */
  private getUserFromStorage(): User | null {
    if (this.isBrowser()) {
      const userStr = localStorage.getItem(this.USER_KEY);
      return userStr ? JSON.parse(userStr) : null;
    }
    return null;
  }

  /**
   * Verificar si hay un token válido
   */
  private hasValidToken(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      // Decodificar JWT y verificar expiración
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationDate = new Date(payload.exp * 1000);
      return expirationDate > new Date();
    } catch {
      return false;
    }
  }

  /**
   * Verificar si estamos en el navegador (SSR compatible)
   */
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  /**
   * Manejar errores HTTP
   */
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Ocurrió un error desconocido';

    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      if (error.error && typeof error.error === 'string') {
        errorMessage = error.error;
      } else if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else {
        if (error.status === 0) {
          errorMessage = 'No se puede conectar con el servidor. Verifica que la API esté ejecutándose.';
        } else if (error.status === 401) {
          errorMessage = 'Credenciales inválidas. Verifica tu código y contraseña.';
        } else if (error.status === 403) {
          errorMessage = 'No tienes permisos para realizar esta acción';
        } else if (error.status === 404) {
          errorMessage = 'Endpoint no encontrado';
        } else if (error.status === 500) {
          errorMessage = 'Error interno del servidor';
        } else {
          errorMessage = `Error ${error.status}: ${error.message}`;
        }
      }
    }

    return throwError(() => new Error(errorMessage));
  }
}

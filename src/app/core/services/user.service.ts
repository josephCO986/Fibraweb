import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface CreateUserRequest {
  code: string;
  password: string;
  tipoUser: string;
  estado_Id: string;
}

export interface UpdateUserRequest {
  code: string;
  password?: string;
  tipoUser: string;
  estado_Id: string;
}

export interface UserResponse {
  code: string;
  username: string | null;
  tipoUser: string;
  estado_Id: string;
  id?: string;
  nombre?: string;
  email?: string;
  createdAt?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API_URL = environment.apiUrl;
  private http = inject(HttpClient);

  /**
   * Obtener todos los usuarios
   */
  getUsers(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${this.API_URL}/Users`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Obtener un usuario por ID
   */
  getUserById(id: string): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.API_URL}/Users/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Crear un nuevo usuario
   */
  createUser(userData: CreateUserRequest): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.API_URL}/Users`, userData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Actualizar un usuario existente
   */
  updateUser(id: string, userData: UpdateUserRequest): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.API_URL}/Users/${id}`, userData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Eliminar un usuario
   */
  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/Users/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Manejar errores HTTP
   */
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Ocurrió un error desconocido';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      if (error.error && typeof error.error === 'string') {
        errorMessage = error.error;
      } else if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else {
        if (error.status === 0) {
          errorMessage = 'No se puede conectar con el servidor';
        } else if (error.status === 400) {
          errorMessage = 'Datos inválidos. Verifica la información ingresada';
        } else if (error.status === 401) {
          errorMessage = 'No autorizado. Inicia sesión nuevamente';
        } else if (error.status === 404) {
          errorMessage = 'Usuario no encontrado';
        } else if (error.status === 409) {
          errorMessage = 'El usuario ya existe';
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

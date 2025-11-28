import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface CreatePermissionRequest {
  code: string;
  iD_Menu: number | null;
  iD_submenu: number | null;
  iD_formulario: number | null;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  isActive: boolean;
}

export interface UpdatePermissionRequest {
  nombre: string;
  descripcion: string;
  estado_Id: string;
}

export interface PermissionResponse {
  id: string;
  nombre: string;
  descripcion: string;
  estado_Id: string;
  createdAt?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private readonly API_URL = environment.apiUrl;
  private http = inject(HttpClient);

  /**
   * Obtener todos los permisos
   */
  getPermissions(): Observable<PermissionResponse[]> {
    return this.http.get<PermissionResponse[]>(`${this.API_URL}/Permissions/all`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Obtener un permiso por ID
   */
  getPermissionById(id: string): Observable<PermissionResponse> {
    return this.http.get<PermissionResponse>(`${this.API_URL}/Permissions/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Crear un nuevo permiso
   */
  createPermission(permissionData: CreatePermissionRequest): Observable<PermissionResponse> {
    return this.http.post<PermissionResponse>(`${this.API_URL}/Permissions`, permissionData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Actualizar un permiso existente
   */
  updatePermission(id: string, permissionData: UpdatePermissionRequest): Observable<PermissionResponse> {
    return this.http.put<PermissionResponse>(`${this.API_URL}/Permissions/${id}`, permissionData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Eliminar un permiso
   */
  deletePermission(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/Permissions/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Crear múltiples permisos en un solo request (bulk)
   */
  bulkCreatePermissions(items: CreatePermissionRequest[]): Observable<PermissionResponse[] | any> {
    return this.http.post<PermissionResponse[] | any>(`${this.API_URL}/Permissions/bulk`, items)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Eliminar múltiples permisos en un solo request (bulk)
   * El backend debe aceptar un body con un array de ids para eliminar.
   */
  bulkDeletePermissions(ids: Array<string | number>): Observable<void | any> {
    return this.http.request<void | any>('delete', `${this.API_URL}/Permissions/bulk`, { body: ids })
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
          errorMessage = 'Permiso no encontrado';
        } else if (error.status === 409) {
          errorMessage = 'El permiso ya existe';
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

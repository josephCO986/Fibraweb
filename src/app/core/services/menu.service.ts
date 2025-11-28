import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface MenuResponse {
  id: number;
  nombre: string;
  descripcion?: string;
  icono?: string;
  orden?: number;
  estado_Id?: string;
}

export interface SubmenuResponse {
  id: number;
  nombre: string;
  descripcion?: string;
  iD_Menu?: number;
  orden?: number;
  estado_Id?: string;
}

export interface FormularioResponse {
  id: number;
  nombre: string;
  descripcion?: string;
  iD_submenu?: number;
  ruta?: string;
  estado_Id?: string;
}

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private readonly API_URL = environment.apiUrl;
  private http = inject(HttpClient);

  /**
   * Obtener todos los menús
   */
  getMenus(): Observable<MenuResponse[]> {
    return this.http.get<MenuResponse[]>(`${this.API_URL}/Menus`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Obtener todos los submenús
   */
  getSubmenus(): Observable<SubmenuResponse[]> {
    return this.http.get<SubmenuResponse[]>(`${this.API_URL}/Submenus`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Obtener todos los formularios
   */
  getFormularios(): Observable<FormularioResponse[]> {
    return this.http.get<FormularioResponse[]>(`${this.API_URL}/Formularios`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Obtener submenús por ID de menú
   */
  getSubmenusByMenu(menuId: number): Observable<SubmenuResponse[]> {
    return this.http.get<SubmenuResponse[]>(`${this.API_URL}/Menus/${menuId}/Submenus`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Obtener formularios por ID de submenú
   */
  getFormulariosBySubmenu(submenuId: number): Observable<FormularioResponse[]> {
    return this.http.get<FormularioResponse[]>(`${this.API_URL}/Submenus/${submenuId}/Formularios`)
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
        } else if (error.status === 404) {
          errorMessage = 'Recurso no encontrado';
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

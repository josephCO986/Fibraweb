import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

// Interfaces para Menús
export interface CreateMenuRequest {
  nombre: string;
  icono: string;
  nOrden: number;
}

export interface UpdateMenuRequest {
  nombre: string;
  icono: string;
  nOrden: number;
}

export interface MenuResponse {
  id_Menu: number;
  nombre: string;
  icono: string;
  nOrden: number;
  submenus?: SubmenuResponse[];
  formularios?: FormularioResponse[];
}

// Interfaces para Submenús
export interface CreateSubmenuRequest {
  nombre: string;
  icono: string;
  id_Menu: number;
  nOrden: number;
}

export interface UpdateSubmenuRequest {
  nombre: string;
  icono: string;
  id_Menu: number;
  nOrden: number;
}

export interface SubmenuResponse {
  id_Submenu: number;
  nombre: string;
  icono: string;
  id_Menu: number;
  nOrden: number;
  formularios?: FormularioResponse[];
}

// Interfaces para Formularios/Links
export interface CreateFormularioRequest {
  nombre: string;
  ruta: string;
  icono: string;
  id_Menu: number;
  id_Submenu: number;
  nOrden: number;
}

export interface UpdateFormularioRequest {
  nombre: string;
  ruta: string;
  icono: string;
  id_Menu: number;
  id_Submenu: number;
  nOrden: number;
}

export interface FormularioResponse {
  iD_formulario: number;
  nombre: string;
  ruta: string;
  icono: string;
  id_Menu: number;
  id_Submenu: number;
  nOrden: number;
}

@Injectable({
  providedIn: 'root'
})
export class RouteService {
  private readonly API_URL = environment.apiUrl;
  private http = inject(HttpClient);

  // ==================== MENÚS ====================

  getMenus(): Observable<MenuResponse[]> {
    // Intentar primero el endpoint directo, si falla usar tree y extraer solo menús
    return this.http.get<MenuResponse[]>(`${this.API_URL}/Navigation/menus`)
      .pipe(
        catchError(() => {
          // Si falla, intentar con tree y extraer solo la info de menús
          return this.http.get<MenuResponse[]>(`${this.API_URL}/Navigation/menus/tree`)
            .pipe(
              map(menus => menus.map(menu => ({
                id_Menu: menu.id_Menu,
                nombre: menu.nombre,
                icono: menu.icono,
                nOrden: menu.nOrden
              })))
            );
        }),
        catchError(this.handleError)
      );
  }

  getMenuById(id: number): Observable<MenuResponse> {
    return this.http.get<MenuResponse>(`${this.API_URL}/Menus/${id}`)
      .pipe(catchError(this.handleError));
  }

  createMenu(menuData: CreateMenuRequest): Observable<MenuResponse> {
    return this.http.post<MenuResponse>(`${this.API_URL}/Navigation/menus`, menuData)
      .pipe(catchError(this.handleError));
  }

  updateMenu(id: number, menuData: UpdateMenuRequest): Observable<MenuResponse> {
    return this.http.put<MenuResponse>(`${this.API_URL}/Menus/${id}`, menuData)
      .pipe(catchError(this.handleError));
  }

  deleteMenu(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/Menus/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ==================== SUBMENÚS ====================

  getSubmenus(): Observable<SubmenuResponse[]> {
    // Intentar primero el endpoint directo
    return this.http.get<SubmenuResponse[]>(`${this.API_URL}/Navigation/submenus`)
      .pipe(
        catchError(() => {
          // Si falla, extraer de tree
          return this.http.get<MenuResponse[]>(`${this.API_URL}/Navigation/menus/tree`)
            .pipe(
              map((menus: MenuResponse[]) => {
                const submenus: SubmenuResponse[] = [];
                menus.forEach(menu => {
                  if (menu.submenus) {
                    submenus.push(...menu.submenus);
                  }
                });
                return submenus;
              })
            );
        }),
        catchError(this.handleError)
      );
  }

  getSubmenuById(id: number): Observable<SubmenuResponse> {
    return this.http.get<SubmenuResponse>(`${this.API_URL}/Submenus/${id}`)
      .pipe(catchError(this.handleError));
  }

  getSubmenusByMenu(menuId: number): Observable<SubmenuResponse[]> {
    return this.http.get<SubmenuResponse[]>(`${this.API_URL}/Submenus/menu/${menuId}`)
      .pipe(catchError(this.handleError));
  }

  createSubmenu(submenuData: CreateSubmenuRequest): Observable<SubmenuResponse> {
    return this.http.post<SubmenuResponse>(`${this.API_URL}/Navigation/submenus`, submenuData)
      .pipe(catchError(this.handleError));
  }

  updateSubmenu(id: number, submenuData: UpdateSubmenuRequest): Observable<SubmenuResponse> {
    return this.http.put<SubmenuResponse>(`${this.API_URL}/Submenus/${id}`, submenuData)
      .pipe(catchError(this.handleError));
  }

  deleteSubmenu(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/Submenus/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ==================== FORMULARIOS/LINKS ====================

  getFormularios(): Observable<FormularioResponse[]> {
    // Intentar primero el endpoint directo
    return this.http.get<FormularioResponse[]>(`${this.API_URL}/Navigation/rutas`)
      .pipe(
        catchError(() => {
          // Si falla, extraer de tree
          return this.http.get<MenuResponse[]>(`${this.API_URL}/Navigation/menus/tree`)
            .pipe(
              map((menus: MenuResponse[]) => {
                const formularios: FormularioResponse[] = [];
                menus.forEach(menu => {
                  if (menu.submenus) {
                    menu.submenus.forEach(submenu => {
                      if (submenu.formularios) {
                        formularios.push(...submenu.formularios);
                      }
                    });
                  }
                });
                return formularios;
              })
            );
        }),
        catchError(this.handleError)
      );
  }

  getFormularioById(id: number): Observable<FormularioResponse> {
    return this.http.get<FormularioResponse>(`${this.API_URL}/Formularios/${id}`)
      .pipe(catchError(this.handleError));
  }

  getFormulariosBySubmenu(submenuId: number): Observable<FormularioResponse[]> {
    return this.http.get<FormularioResponse[]>(`${this.API_URL}/Formularios/submenu/${submenuId}`)
      .pipe(catchError(this.handleError));
  }

  createFormulario(formularioData: CreateFormularioRequest): Observable<FormularioResponse> {
    return this.http.post<FormularioResponse>(`${this.API_URL}/Navigation/rutas`, formularioData)
      .pipe(catchError(this.handleError));
  }

  updateFormulario(id: number, formularioData: UpdateFormularioRequest): Observable<FormularioResponse> {
    return this.http.put<FormularioResponse>(`${this.API_URL}/Formularios/${id}`, formularioData)
      .pipe(catchError(this.handleError));
  }

  deleteFormulario(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/Formularios/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ==================== ERROR HANDLING ====================

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Ocurrió un error desconocido';

    // Error de cliente (p. ej. red)
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Si el backend devolvió texto plano (p. ej. stacktrace), úsalo directamente
      if (error.error && typeof error.error === 'string') {
        const snippet = error.error.length > 300 ? error.error.substring(0, 300) + '...' : error.error;
        errorMessage = `Respuesta inválida del servidor (no JSON). Inicio del cuerpo: ${snippet}`;
      } else if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else if (error.message && error.message.startsWith('Unexpected token')) {
        // Mensaje típico de parseo JSON fallido
        errorMessage = `Respuesta inválida del servidor (JSON inválido): ${error.message}`;
      } else {
        // Mapear por status
        if (error.status === 0) {
          errorMessage = 'No se puede conectar con el servidor';
        } else if (error.status === 400) {
          errorMessage = 'Datos inválidos. Verifica la información ingresada';
        } else if (error.status === 401) {
          errorMessage = 'No autorizado. Inicia sesión nuevamente';
        } else if (error.status === 404) {
          errorMessage = 'Recurso no encontrado';
        } else if (error.status === 409) {
          errorMessage = 'El registro ya existe';
        } else if (error.status === 500) {
          errorMessage = 'Error interno del servidor';
        } else {
          errorMessage = `Error ${error.status}: ${error.message}`;
        }
      }
    }

    // Log completo para debugging en consola (no lo mostramos directamente en UI)
    try {
      // Proteger por si alguna propiedad no es serializable
      // eslint-disable-next-line no-console
      console.error('HTTP Error:', {
        status: error.status,
        url: (error as any).url || null,
        message: error.message,
        body: typeof error.error === 'string' ? error.error : error.error
      });
    } catch (e) {
      // ignore
    }

    return throwError(() => new Error(errorMessage));
  }
}

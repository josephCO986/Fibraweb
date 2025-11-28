import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { RouteService, MenuResponse, SubmenuResponse, FormularioResponse } from '../../core/services/route.service';

@Component({
  selector: 'app-routes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './routes.component.html',
  styleUrls: ['./routes.component.scss']
})
export class RoutesComponent implements OnInit {
  menuForm!: FormGroup;
  submenuForm!: FormGroup;
  formularioForm!: FormGroup;

  menus: MenuResponse[] = [];
  submenus: SubmenuResponse[] = [];
  formularios: FormularioResponse[] = [];

  showMenuModal = false;
  showSubmenuModal = false;
  showFormularioModal = false;

  editingMenu: MenuResponse | null = null;
  editingSubmenu: SubmenuResponse | null = null;
  editingFormulario: FormularioResponse | null = null;

  loading = false;
  searchTerm = '';
  errorMessage = '';
  successMessage = '';

  activeView: 'menus' | 'submenus' | 'formularios' = 'menus';

  constructor(
    private fb: FormBuilder,
    private routeService: RouteService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadMenus();
  }

  initForms(): void {
    this.menuForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      icono: ['', Validators.required],
      nOrden: [1, [Validators.required, Validators.min(1)]]
    });

    this.submenuForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      icono: ['', Validators.required],
      id_Menu: ['', Validators.required],
      nOrden: [1, [Validators.required, Validators.min(1)]]
    });

    this.formularioForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      ruta: ['', [Validators.required, Validators.pattern(/^\/[a-z0-9\-\/]*$/)]],
      icono: ['', Validators.required],
      id_Menu: ['', Validators.required],
      id_Submenu: ['', Validators.required],
      nOrden: [1, [Validators.required, Validators.min(1)]]
    });
  }

  // ==================== LOAD DATA ====================

  loadMenus(): void {
    this.loading = true;
    this.errorMessage = '';

    this.routeService.getMenus().subscribe({
      next: (response) => {
        this.menus = response.sort((a, b) => a.nOrden - b.nOrden);
        this.loading = false;
      },
      error: (error) => {
        // Mostrar mensaje amigable y loguear detalles en consola
        // error puede ser Error con mensaje ya formateado desde el servicio
        this.errorMessage = `Error al cargar menús: ${error?.message || 'Ver consola para detalles'}`;
        // eslint-disable-next-line no-console
        console.error('Error cargando menús:', error);
        this.loading = false;
      }
    });
  }

  loadSubmenus(): void {
    this.loading = true;
    this.errorMessage = '';

    this.routeService.getSubmenus().subscribe({
      next: (response) => {
        this.submenus = response.sort((a, b) => a.nOrden - b.nOrden);
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = `Error al cargar submenús: ${error?.message || 'Ver consola para detalles'}`;
        // eslint-disable-next-line no-console
        console.error('Error cargando submenús:', error);
        this.loading = false;
      }
    });
  }

  loadFormularios(): void {
    this.loading = true;
    this.errorMessage = '';

    this.routeService.getFormularios().subscribe({
      next: (response) => {
        this.formularios = response.sort((a, b) => a.nOrden - b.nOrden);
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = `Error al cargar formularios: ${error?.message || 'Ver consola para detalles'}`;
        // eslint-disable-next-line no-console
        console.error('Error cargando formularios:', error);
        this.loading = false;
      }
    });
  }

  // ==================== MENU CRUD ====================

  openMenuModal(menu?: MenuResponse): void {
    this.editingMenu = menu || null;
    this.errorMessage = '';
    this.successMessage = '';

    if (menu) {
      this.menuForm.patchValue({
        nombre: menu.nombre,
        icono: menu.icono,
        nOrden: menu.nOrden
      });
    } else {
      this.menuForm.reset({ nOrden: this.menus.length + 1 });
    }

    this.showMenuModal = true;
  }

  saveMenu(): void {
    if (this.menuForm.invalid) {
      this.menuForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    const formValue = this.menuForm.value;

    if (this.editingMenu) {
      this.routeService.updateMenu(this.editingMenu.id_Menu, formValue).subscribe({
        next: () => {
          this.successMessage = 'Menú actualizado exitosamente';
          this.loadMenus();
          setTimeout(() => this.closeMenuModal(), 1500);
        },
        error: (error) => {
          this.errorMessage = error.message;
          this.loading = false;
        }
      });
    } else {
      this.routeService.createMenu(formValue).subscribe({
        next: () => {
          this.successMessage = 'Menú creado exitosamente';
          this.loadMenus();
          setTimeout(() => this.closeMenuModal(), 1500);
        },
        error: (error) => {
          this.errorMessage = error.message;
          this.loading = false;
        }
      });
    }
  }

  deleteMenu(menu: MenuResponse): void {
    if (confirm(`¿Estás seguro de eliminar el menú "${menu.nombre}"?`)) {
      this.routeService.deleteMenu(menu.id_Menu).subscribe({
        next: () => {
          this.successMessage = 'Menú eliminado exitosamente';
          this.loadMenus();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = error.message;
        }
      });
    }
  }

  closeMenuModal(): void {
    this.showMenuModal = false;
    this.editingMenu = null;
    this.errorMessage = '';
    this.successMessage = '';
  }

  // ==================== SUBMENU CRUD ====================

  openSubmenuModal(submenu?: SubmenuResponse): void {
    this.editingSubmenu = submenu || null;
    this.errorMessage = '';
    this.successMessage = '';

    if (submenu) {
      this.submenuForm.patchValue({
        nombre: submenu.nombre,
        icono: submenu.icono,
        id_Menu: submenu.id_Menu,
        nOrden: submenu.nOrden
      });
    } else {
      this.submenuForm.reset({ nOrden: this.submenus.length + 1 });
    }

    this.showSubmenuModal = true;
  }

  saveSubmenu(): void {
    if (this.submenuForm.invalid) {
      this.submenuForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    const formValue = this.submenuForm.value;

    if (this.editingSubmenu) {
      this.routeService.updateSubmenu(this.editingSubmenu.id_Submenu, formValue).subscribe({
        next: () => {
          this.successMessage = 'Submenú actualizado exitosamente';
          this.loadSubmenus();
          setTimeout(() => this.closeSubmenuModal(), 1500);
        },
        error: (error) => {
          this.errorMessage = error.message;
          this.loading = false;
        }
      });
    } else {
      this.routeService.createSubmenu(formValue).subscribe({
        next: () => {
          this.successMessage = 'Submenú creado exitosamente';
          this.loadSubmenus();
          setTimeout(() => this.closeSubmenuModal(), 1500);
        },
        error: (error) => {
          this.errorMessage = error.message;
          this.loading = false;
        }
      });
    }
  }

  deleteSubmenu(submenu: SubmenuResponse): void {
    if (confirm(`¿Estás seguro de eliminar el submenú "${submenu.nombre}"?`)) {
      this.routeService.deleteSubmenu(submenu.id_Submenu).subscribe({
        next: () => {
          this.successMessage = 'Submenú eliminado exitosamente';
          this.loadSubmenus();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = error.message;
        }
      });
    }
  }

  closeSubmenuModal(): void {
    this.showSubmenuModal = false;
    this.editingSubmenu = null;
    this.errorMessage = '';
    this.successMessage = '';
  }

  // ==================== FORMULARIO CRUD ====================

  openFormularioModal(formulario?: FormularioResponse): void {
    // Cargar submenús si no están cargados
    if (this.submenus.length === 0) {
      this.loadSubmenus();
    }

    this.editingFormulario = formulario || null;
    this.errorMessage = '';
    this.successMessage = '';

    if (formulario) {
      this.formularioForm.patchValue({
        nombre: formulario.nombre,
        ruta: formulario.ruta,
        icono: formulario.icono,
        id_Menu: formulario.id_Menu,
        id_Submenu: formulario.id_Submenu,
        nOrden: formulario.nOrden
      });
    } else {
      this.formularioForm.reset({ nOrden: this.formularios.length + 1 });
    }

    this.showFormularioModal = true;
  }

  saveFormulario(): void {
    if (this.formularioForm.invalid) {
      this.formularioForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    const formValue = this.formularioForm.value;

    if (this.editingFormulario) {
      this.routeService.updateFormulario(this.editingFormulario.iD_formulario, formValue).subscribe({
        next: () => {
          this.successMessage = 'Formulario actualizado exitosamente';
          this.loadFormularios();
          setTimeout(() => this.closeFormularioModal(), 1500);
        },
        error: (error) => {
          this.errorMessage = error.message;
          this.loading = false;
        }
      });
    } else {
      this.routeService.createFormulario(formValue).subscribe({
        next: () => {
          this.successMessage = 'Formulario creado exitosamente';
          this.loadFormularios();
          setTimeout(() => this.closeFormularioModal(), 1500);
        },
        error: (error) => {
          this.errorMessage = error.message;
          this.loading = false;
        }
      });
    }
  }

  deleteFormulario(formulario: FormularioResponse): void {
    if (confirm(`¿Estás seguro de eliminar el formulario "${formulario.nombre}"?`)) {
      this.routeService.deleteFormulario(formulario.iD_formulario).subscribe({
        next: () => {
          this.successMessage = 'Formulario eliminado exitosamente';
          this.loadFormularios();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = error.message;
        }
      });
    }
  }

  closeFormularioModal(): void {
    this.showFormularioModal = false;
    this.editingFormulario = null;
    this.errorMessage = '';
    this.successMessage = '';
  }

  // ==================== VIEW SWITCHING ====================

  switchView(view: 'menus' | 'submenus' | 'formularios'): void {
    this.activeView = view;
    this.searchTerm = '';
    this.errorMessage = '';
    this.successMessage = '';

    if (view === 'menus') this.loadMenus();
    else if (view === 'submenus') this.loadSubmenus();
    else if (view === 'formularios') this.loadFormularios();
  }

  // ==================== HELPERS ====================

  getMenuName(menuId: number): string {
    const menu = this.menus.find(m => m.id_Menu === menuId);
    return menu ? menu.nombre : 'N/A';
  }

  getSubmenuName(submenuId: number): string {
    const submenu = this.submenus.find(s => s.id_Submenu === submenuId);
    return submenu ? submenu.nombre : 'N/A';
  }

  hasError(formGroup: FormGroup, fieldName: string): boolean {
    const field = formGroup.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getErrorMessage(formGroup: FormGroup, fieldName: string): string {
    const field = formGroup.get(fieldName);

    if (field?.hasError('required')) return 'Este campo es requerido';
    if (field?.hasError('minlength')) {
      const minLength = field.errors?.['minlength'].requiredLength;
      return `Mínimo ${minLength} caracteres`;
    }
    if (field?.hasError('min')) return 'El valor debe ser mayor a 0';
    if (field?.hasError('pattern')) return 'Formato inválido (ej: /users)';

    return '';
  }
}

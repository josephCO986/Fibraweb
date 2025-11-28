import { Component, OnInit, inject, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { PermissionService, PermissionResponse, CreatePermissionRequest, UpdatePermissionRequest } from '../../core/services/permission.service';
import { UserService, UserResponse } from '../../core/services/user.service';
import { RouteService, MenuResponse, SubmenuResponse, FormularioResponse } from '../../core/services/route.service';
import { environment } from '../../../environments/environment';

interface Permission {
  id: string;
  nombre: string;
  descripcion: string;
  estado: string;
  createdAt: Date;
}

@Component({
  selector: 'app-permissions',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './permissions.component.html',
  styleUrls: ['./permissions.component.scss']
})
export class PermissionsComponent implements OnInit, AfterViewChecked {
  permissionForm!: FormGroup;
  permissions: Permission[] = [];
  showModal = false;
  editingPermission: Permission | null = null;
  loading = false;
  searchTerm = '';
  errorMessage = '';
  successMessage = '';

  // Datos para los combos
  menus: MenuResponse[] = [];
  submenus: SubmenuResponse[] = [];
  allSubmenus: SubmenuResponse[] = [];
  formularios: FormularioResponse[] = [];
  allFormularios: FormularioResponse[] = [];

  // Estructura de árbol para permisos
  menuTree: any[] = [];
  expandedMenus: Set<number> = new Set();
  expandedSubmenus: Set<number> = new Set();

  // Permisos del usuario seleccionado
  userPermissions: any[] = [];
  assignedPermissionIds: Set<string> = new Set();

  // Cambios pendientes
  pendingChanges: {
    toAdd: Array<{ menu: any, submenu: any, formulario: any }>;
    toRemove: Array<string>; // IDs de permisos a remover
  } = { toAdd: [], toRemove: [] };
  hasPendingChanges = false;

  usuarios: Array<{ code: string, nombre: string }> = [];
  userSearchTerm = '';
  showUserDropdown = false;
  selectedUser: { code: string, nombre: string } | null = null;

  // Contador de debug
  private callCounter = 0;

  private http = inject(HttpClient);

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private permissionService: PermissionService,
    private userService: UserService,
    private routeService: RouteService
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.loadPermissions();
    this.loadUsers();
    this.loadMenuTree();
  }

  ngAfterViewChecked(): void {
    // DESHABILITADO TEMPORALMENTE - puede causar problemas de propagación
    // this.updateIndeterminateStates();
  }

  updateIndeterminateStates(): void {
    // Actualizar checkboxes de menús
    this.menuTree.forEach(menu => {
      const checkbox = document.getElementById(`menu-${menu.id_Menu}`) as HTMLInputElement;
      if (checkbox) {
        checkbox.indeterminate = this.isMenuPartiallyAssigned(menu);
      }

      // Actualizar checkboxes de submenús
      if (menu.submenus) {
        menu.submenus.forEach((submenu: any) => {
          const subCheckbox = document.getElementById(`submenu-${submenu.id_Submenu}`) as HTMLInputElement;
          if (subCheckbox) {
            subCheckbox.indeterminate = this.isSubmenuPartiallyAssigned(submenu);
          }
        });
      }
    });
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.usuarios = users.map(user => ({
          code: user.code,
          nombre: user.username || user.nombre || user.code
        }));
      },
      error: (error) => {
        console.error('Error cargando usuarios:', error);
        // Usuarios de ejemplo si falla
        this.usuarios = [
          { code: 'jcabrera', nombre: 'Juan Cabrera' },
          { code: 'rvalen', nombre: 'Rosa Valentin' },
          { code: 'diego', nombre: 'Diego' },
          { code: 'larry', nombre: 'Larry' },
          { code: 'juceda', nombre: 'Juceda' },
          { code: 'gpretel', nombre: 'Gpretel' }
        ];
      }
    });
  }

  loadMenus(): void {
    this.routeService.getMenus().subscribe({
      next: (menus) => {
        this.menus = menus;
      },
      error: (error) => {
        console.error('Error cargando menús:', error);
        // Menús de ejemplo si falla
        this.menus = [
          { id_Menu: 1, nombre: 'Dashboard', icono: 'fas fa-home', nOrden: 1 },
          { id_Menu: 2, nombre: 'Administración', icono: 'fas fa-cog', nOrden: 2 },
          { id_Menu: 3, nombre: 'Reportes', icono: 'fas fa-chart-bar', nOrden: 3 },
          { id_Menu: 4, nombre: 'Configuración', icono: 'fas fa-wrench', nOrden: 4 }
        ];
      }
    });
  }

  loadSubmenus(): void {
    this.routeService.getSubmenus().subscribe({
      next: (submenus) => {
        this.allSubmenus = submenus;
      },
      error: (error) => {
        console.error('Error cargando submenús:', error);
        // Submenús de ejemplo si falla
        this.allSubmenus = [
          { id_Submenu: 1, nombre: 'Usuarios', icono: 'fas fa-users', id_Menu: 2, nOrden: 1 },
          { id_Submenu: 2, nombre: 'Permisos', icono: 'fas fa-key', id_Menu: 2, nOrden: 2 },
          { id_Submenu: 3, nombre: 'Roles', icono: 'fas fa-user-tag', id_Menu: 2, nOrden: 3 },
          { id_Submenu: 4, nombre: 'Rutas', icono: 'fas fa-route', id_Menu: 2, nOrden: 4 }
        ];
      }
    });
  }

  loadFormularios(): void {
    this.routeService.getFormularios().subscribe({
      next: (formularios) => {
        this.allFormularios = formularios;
      },
      error: (error) => {
        console.error('Error cargando formularios:', error);
        // Formularios de ejemplo si falla
        this.allFormularios = [
          { iD_formulario: 1, nombre: 'Formulario Usuarios', ruta: '/usuarios', icono: 'fas fa-users', id_Menu: 2, id_Submenu: 1, nOrden: 1 },
          { iD_formulario: 2, nombre: 'Formulario Permisos', ruta: '/permisos', icono: 'fas fa-key', id_Menu: 2, id_Submenu: 2, nOrden: 2 },
          { iD_formulario: 3, nombre: 'Formulario Roles', ruta: '/roles', icono: 'fas fa-user-tag', id_Menu: 2, id_Submenu: 3, nOrden: 3 },
          { iD_formulario: 4, nombre: 'Formulario Rutas', ruta: '/rutas', icono: 'fas fa-route', id_Menu: 2, id_Submenu: 4, nOrden: 4 }
        ];
      }
    });
  }

  loadMenuTree(): void {
    this.loading = true;

    // Usar el endpoint /api/Navigation/menus/tree que devuelve toda la estructura anidada
    this.http.get<any[]>(`${environment.apiUrl}/Navigation/menus/tree`).subscribe({
      next: (menuTreeData) => {
        console.log('Estructura de árbol cargada:', menuTreeData);

        // La API ya devuelve la estructura completa con submenus y formularios anidados
        this.menuTree = menuTreeData.map(menu => ({
          ...menu,
          type: 'menu',
          submenus: (menu.submenus || []).map((submenu: any) => ({
            ...submenu,
            type: 'submenu',
            formularios: submenu.formularios || []
          }))
        }));

        // Guardar también en las listas planas para compatibilidad
        this.menus = menuTreeData;
        this.allSubmenus = menuTreeData.flatMap((menu: any) => menu.submenus || []);
        this.allFormularios = this.allSubmenus.flatMap((sub: any) => sub.formularios || []);

        this.loading = false;
      },
      error: (error) => {
        console.error('Error cargando árbol de menús:', error);
        this.errorMessage = 'Error al cargar la estructura de menús';
        this.loading = false;
      }
    });
  }

  toggleMenu(menuId: number): void {
    if (this.expandedMenus.has(menuId)) {
      this.expandedMenus.delete(menuId);
    } else {
      this.expandedMenus.add(menuId);
    }
  }

  toggleSubmenu(submenuId: number): void {
    if (this.expandedSubmenus.has(submenuId)) {
      this.expandedSubmenus.delete(submenuId);
    } else {
      this.expandedSubmenus.add(submenuId);
    }
  }

  isMenuExpanded(menuId: number): boolean {
    return this.expandedMenus.has(menuId);
  }

  isSubmenuExpanded(submenuId: number): boolean {
    return this.expandedSubmenus.has(submenuId);
  }

  selectRoute(menu: any, submenu?: any, formulario?: any): void {
    if (formulario) {
      // Seleccionar formulario específico
      this.permissionForm.patchValue({
        iD_Menu: menu.id_Menu,
        iD_submenu: submenu.id_Submenu,
        iD_formulario: formulario.iD_formulario
      });
    } else if (submenu) {
      // Seleccionar submenú (sin formulario)
      this.permissionForm.patchValue({
        iD_Menu: menu.id_Menu,
        iD_submenu: submenu.id_Submenu,
        iD_formulario: null
      });
    } else {
      // Seleccionar solo menú
      this.permissionForm.patchValue({
        iD_Menu: menu.id_Menu,
        iD_submenu: null,
        iD_formulario: null
      });
    }
  }

  selectRouteForPermission(menu: any, submenu: any, formulario: any): void {
    if (!this.selectedUser) {
      alert('Por favor, selecciona un usuario primero');
      return;
    }

    // Crear permiso con la ruta seleccionada
    const createData: CreatePermissionRequest = {
      code: this.selectedUser.code,
      iD_Menu: menu.id_Menu,
      iD_submenu: submenu.id_Submenu,
      iD_formulario: formulario.iD_formulario,
      canView: true,
      canCreate: true,
      canEdit: true,
      canDelete: true,
      isActive: true
    };

    console.log('Creando permiso:', createData);

    this.loading = true;
    this.permissionService.createPermission(createData).subscribe({
      next: (response) => {
        this.successMessage = `Permiso "${formulario.nombre}" asignado a ${this.selectedUser!.nombre}`;
        this.loadPermissions();
        setTimeout(() => this.successMessage = '', 3000);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error creando permiso:', error);
        this.errorMessage = error.message || 'Error al crear permiso';
        this.loading = false;
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });
  }

  get filteredUsers() {
    if (!this.userSearchTerm) {
      return this.usuarios;
    }
    const term = this.userSearchTerm.toLowerCase();
    return this.usuarios.filter(user =>
      user.nombre.toLowerCase().includes(term) ||
      user.code.toLowerCase().includes(term)
    );
  }

  onMenuChange(menuId: any): void {
    const selectedMenuId = Number(menuId);

    if (selectedMenuId) {
      // Mostrar todos los submenús (como en Nuevo Formulario)
      // En lugar de filtrar, mostramos todos para que el usuario pueda seleccionar
      this.submenus = this.allSubmenus;
    } else {
      this.submenus = [];
    }
    // Resetear submenu y formulario
    this.formularios = [];
    this.permissionForm.patchValue({
      iD_submenu: '',
      iD_formulario: ''
    });
  }

  onSubmenuChange(submenuId: any): void {
    const selectedSubmenuId = Number(submenuId);
    if (selectedSubmenuId) {
      // Filtrar formularios por el submenú seleccionado
      this.formularios = this.allFormularios.filter(form => form.id_Submenu === selectedSubmenuId);
    } else {
      this.formularios = [];
    }
    // Resetear formulario
    this.permissionForm.patchValue({
      iD_formulario: ''
    });
  }

  selectUser(user: { code: string, nombre: string }): void {
    // Verificar si hay cambios pendientes
    if (this.hasPendingChanges && this.selectedUser) {
      if (!confirm('Hay cambios sin guardar. ¿Desea continuar sin guardar?')) {
        return;
      }
    }

    this.selectedUser = user;
    this.userSearchTerm = '';
    this.showUserDropdown = false;
    this.permissionForm.patchValue({ code: user.code });

    // Limpiar cambios pendientes
    this.pendingChanges = { toAdd: [], toRemove: [] };
    this.hasPendingChanges = false;

    // Cargar permisos del usuario
    this.loadUserPermissions(user.code);
  }

  loadUserPermissions(userCode: string): void {
    this.loading = true;

    // Obtener permisos del usuario desde la API
    this.permissionService.getPermissions().subscribe({
      next: (allPermissions) => {
        // Filtrar permisos del usuario actual
        const userPerms = allPermissions.filter((p: any) => p.code === userCode);

        // Mapear permisos con información completa del árbol
        this.userPermissions = userPerms.map((perm: any) => {
          const menu = this.menuTree.find(m => m.id_Menu === perm.iD_Menu);
          const submenu = menu?.submenus?.find((s: any) => s.id_Submenu === perm.iD_submenu);
          const formulario = submenu?.formularios?.find((f: any) => f.iD_formulario === perm.iD_formulario);

          return {
            permissionId: perm.id,
            id_menu: perm.iD_Menu,
            id_submenu: perm.iD_submenu,
            iD_formulario: perm.iD_formulario,
            nombre: formulario?.nombre || 'Desconocido',
            icono: formulario?.icono || 'fas fa-file',
            menuNombre: menu?.nombre || '',
            submenuNombre: submenu?.nombre || '',
            canView: perm.canView,
            canCreate: perm.canCreate,
            canEdit: perm.canEdit,
            canDelete: perm.canDelete
          };
        });

        // Crear set de IDs para búsqueda rápida usando clave compuesta
        this.assignedPermissionIds = new Set(
          this.userPermissions.map(p => this.getCompositeKey(p.id_menu, p.id_submenu, p.iD_formulario))
        );

        // Forzar actualización del árbol después de cargar permisos
        setTimeout(() => {
          this.updateIndeterminateStates();
        }, 100);

        this.loading = false;
      },
      error: (error) => {
        console.error('Error cargando permisos del usuario:', error);
        this.userPermissions = [];
        this.assignedPermissionIds = new Set();
        this.loading = false;
      }
    });
  }

  getCompositeKey(menuId: number | null, submenuId: number | null, formId: number | null): string {
    return `${menuId || 0}-${submenuId || 0}-${formId || 0}`;
  }

  isPermissionAssigned(menu: any, submenu: any, formulario: any): boolean {
    const key = this.getCompositeKey(menu.id_Menu, submenu.id_Submenu, formulario.iD_formulario);
    return this.assignedPermissionIds.has(key);
  }

  isMenuFullyAssigned(menu: any): boolean {
    if (!menu.submenus || menu.submenus.length === 0) return false;

    const allFormularios: any[] = [];
    menu.submenus.forEach((s: any) => {
      if (s.formularios) {
        s.formularios.forEach((f: any) => allFormularios.push({ s, f }));
      }
    });

    if (allFormularios.length === 0) return false;

    return allFormularios.every(({ s, f }: any) =>
      this.assignedPermissionIds.has(this.getCompositeKey(menu.id_Menu, s.id_Submenu, f.iD_formulario))
    );
  }

  isMenuPartiallyAssigned(menu: any): boolean {
    if (!menu.submenus || menu.submenus.length === 0) return false;

    const allFormularios: any[] = [];
    menu.submenus.forEach((s: any) => {
      if (s.formularios) {
        s.formularios.forEach((f: any) => allFormularios.push({ s, f }));
      }
    });

    if (allFormularios.length === 0) return false;

    const assignedCount = allFormularios.filter(({ s, f }: any) =>
      this.assignedPermissionIds.has(this.getCompositeKey(menu.id_Menu, s.id_Submenu, f.iD_formulario))
    ).length;

    return assignedCount > 0 && assignedCount < allFormularios.length;
  }

  isSubmenuFullyAssigned(submenu: any): boolean {
    if (!submenu.formularios || submenu.formularios.length === 0) return false;

    // Necesitamos el ID del menú padre para construir la clave compuesta
    const parentMenu = this.menuTree.find(m => m.submenus.some((s: any) => s.id_Submenu === submenu.id_Submenu));
    if (!parentMenu) return false;

    return submenu.formularios.every((f: any) =>
      this.assignedPermissionIds.has(this.getCompositeKey(parentMenu.id_Menu, submenu.id_Submenu, f.iD_formulario))
    );
  }

  isSubmenuPartiallyAssigned(submenu: any): boolean {
    if (!submenu.formularios || submenu.formularios.length === 0) return false;

    const parentMenu = this.menuTree.find(m => m.submenus.some((s: any) => s.id_Submenu === submenu.id_Submenu));
    if (!parentMenu) return false;

    const assignedCount = submenu.formularios.filter((f: any) =>
      this.assignedPermissionIds.has(this.getCompositeKey(parentMenu.id_Menu, submenu.id_Submenu, f.iD_formulario))
    ).length;

    return assignedCount > 0 && assignedCount < submenu.formularios.length;
  }

  bulkRemovePermissions(formularioIds: number[]): void {
    const permissionsToRemove = this.userPermissions.filter(p => formularioIds.includes(p.iD_formulario));

    if (permissionsToRemove.length === 0) return;

    const ids = permissionsToRemove.map(p => p.permissionId);
    this.loading = true;
    this.permissionService.bulkDeletePermissions(ids).subscribe({
      next: () => {
        this.successMessage = `${ids.length} permiso(s) removido(s)`;
        setTimeout(() => this.successMessage = '', 3000);
        this.loadUserPermissions(this.selectedUser!.code);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error removiendo permisos en bulk:', error);
        this.errorMessage = error.message || 'Error al remover permisos';
        this.loading = false;
      }
    });
  }

  isSubmenuAssignedAsFormulario(submenu: any): boolean {
    // Un submenú sin formularios hijos se trata como formulario final
    // Buscar si existe un permiso con ese submenu como formulario
    return this.userPermissions.some(p =>
      p.id_submenu === submenu.id_Submenu && p.iD_formulario === null
    );
  }

  onSubmenuAsFormularioCheckboxChange(menu: any, submenu: any, event: any): void {
    event.stopPropagation();
    event.stopImmediatePropagation();

    this.callCounter++;
    console.log('🟢 LLAMADA #' + this.callCounter + ' a onSubmenuAsFormularioCheckboxChange SOLO PARA:', {
      submenu: submenu.nombre,
      id: submenu.id_Submenu,
      checked: event.target.checked
    });

    if (!this.selectedUser) {
      event.preventDefault();
      return;
    }

    const isChecked = event.target.checked;

    // Crear un objeto "formulario" virtual usando los datos del submenú
    const virtualFormulario = {
      iD_formulario: null, // Sin formulario hijo
      nombre: submenu.nombre,
      icono: submenu.icono
    };

    if (isChecked) {
      // Agregar a cambios pendientes
      const existingIndex = this.pendingChanges.toAdd.findIndex(
        item => item.submenu.id_Submenu === submenu.id_Submenu && item.formulario.iD_formulario === null
      );
      if (existingIndex === -1) {
        this.pendingChanges.toAdd.push({ menu, submenu, formulario: virtualFormulario });
      }

      const removeIndex = this.pendingChanges.toRemove.findIndex(
        id => {
          const perm = this.userPermissions.find(p => p.permissionId === id);
          return perm && perm.id_submenu === submenu.id_Submenu && perm.iD_formulario === null;
        }
      );
      if (removeIndex !== -1) {
        this.pendingChanges.toRemove.splice(removeIndex, 1);
      }
    } else {
      // Buscar el permiso existente
      const permission = this.userPermissions.find(p =>
        p.id_submenu === submenu.id_Submenu && p.iD_formulario === null
      );
      if (permission && !this.pendingChanges.toRemove.includes(permission.permissionId)) {
        this.pendingChanges.toRemove.push(permission.permissionId);
      }

      const addIndex = this.pendingChanges.toAdd.findIndex(
        item => item.submenu.id_Submenu === submenu.id_Submenu && item.formulario.iD_formulario === null
      );
      if (addIndex !== -1) {
        this.pendingChanges.toAdd.splice(addIndex, 1);
      }
    }

    this.hasPendingChanges = this.pendingChanges.toAdd.length > 0 || this.pendingChanges.toRemove.length > 0;
    console.log('Cambios pendientes:', this.pendingChanges);
  }

  onFormularioCheckboxChange(menu: any, submenu: any, formulario: any, event: any): void {
    // Solo debe afectar al formulario individual
    if (!this.selectedUser) {
      event.preventDefault();
      return;
    }

    const isChecked = event.target.checked;

    console.log('🔍 Checkbox Change:', {
      menuId: menu.id_Menu,
      submenuId: submenu.id_Submenu,
      formId: formulario.iD_formulario,
      formObj: formulario
    });

    const compositeKey = this.getCompositeKey(menu.id_Menu, submenu.id_Submenu, formulario.iD_formulario);
    console.log('🔑 Generated Key:', compositeKey);

    if (isChecked) {
      this.assignedPermissionIds.add(compositeKey);

      const existingIndex = this.pendingChanges.toAdd.findIndex(
        item =>
          item.menu.id_Menu === menu.id_Menu &&
          item.submenu.id_Submenu === submenu.id_Submenu &&
          item.formulario.iD_formulario === formulario.iD_formulario
      );
      if (existingIndex === -1) {
        this.pendingChanges.toAdd.push({ menu, submenu, formulario });
      }

      const removeIndex = this.pendingChanges.toRemove.findIndex(
        id => {
          const perm = this.userPermissions.find(p => p.permissionId === id);
          return perm &&
            perm.id_menu === menu.id_Menu &&
            perm.id_submenu === submenu.id_Submenu &&
            perm.iD_formulario === formulario.iD_formulario;
        }
      );
      if (removeIndex !== -1) {
        this.pendingChanges.toRemove.splice(removeIndex, 1);
      }
    } else {
      this.assignedPermissionIds.delete(compositeKey);

      const permission = this.userPermissions.find(p =>
        p.id_menu === menu.id_Menu &&
        p.id_submenu === submenu.id_Submenu &&
        p.iD_formulario === formulario.iD_formulario
      );

      if (permission && !this.pendingChanges.toRemove.includes(permission.permissionId)) {
        this.pendingChanges.toRemove.push(permission.permissionId);
      }

      const addIndex = this.pendingChanges.toAdd.findIndex(
        item =>
          item.menu.id_Menu === menu.id_Menu &&
          item.submenu.id_Submenu === submenu.id_Submenu &&
          item.formulario.iD_formulario === formulario.iD_formulario
      );
      if (addIndex !== -1) {
        this.pendingChanges.toAdd.splice(addIndex, 1);
      }
    }

    this.hasPendingChanges = this.pendingChanges.toAdd.length > 0 || this.pendingChanges.toRemove.length > 0;
  }

  togglePermission(menu: any, submenu: any, formulario: any, event: any): void {
    if (!this.selectedUser) {
      event.preventDefault();
      alert('Por favor, selecciona un usuario primero');
      return;
    }

    console.log('togglePermission llamado:', {
      formulario: formulario.nombre,
      id: formulario.iD_formulario,
      checked: event.target.checked
    });

    const isChecked = event.target.checked;

    if (isChecked) {
      // Marcar para agregar
      this.assignedPermissionIds.add(formulario.iD_formulario);

      // Agregar a cambios pendientes
      const existingIndex = this.pendingChanges.toAdd.findIndex(
        item => item.formulario.iD_formulario === formulario.iD_formulario
      );
      if (existingIndex === -1) {
        this.pendingChanges.toAdd.push({ menu, submenu, formulario });
      }

      // Remover de la lista de eliminar si estaba ahí
      const removeIndex = this.pendingChanges.toRemove.findIndex(
        id => {
          const perm = this.userPermissions.find(p => p.permissionId === id);
          return perm && perm.iD_formulario === formulario.iD_formulario;
        }
      );
      if (removeIndex !== -1) {
        this.pendingChanges.toRemove.splice(removeIndex, 1);
      }
    } else {
      // Desmarcar
      this.assignedPermissionIds.delete(formulario.iD_formulario);

      // Si existe en la BD, agregarlo a la lista de eliminación
      const permission = this.userPermissions.find(p => p.iD_formulario === formulario.iD_formulario);
      if (permission && !this.pendingChanges.toRemove.includes(permission.permissionId)) {
        this.pendingChanges.toRemove.push(permission.permissionId);
      }

      // Remover de la lista de agregar si estaba ahí
      const addIndex = this.pendingChanges.toAdd.findIndex(
        item => item.formulario.iD_formulario === formulario.iD_formulario
      );
      if (addIndex !== -1) {
        this.pendingChanges.toAdd.splice(addIndex, 1);
      }
    }

    this.hasPendingChanges = this.pendingChanges.toAdd.length > 0 || this.pendingChanges.toRemove.length > 0;
    this.updateIndeterminateStates();
  }

  addPermissionToUser(menu: any, submenu: any, formulario: any): void {
    const createData: CreatePermissionRequest = {
      code: this.selectedUser!.code,
      iD_Menu: menu.id_Menu,
      iD_submenu: submenu.id_Submenu,
      iD_formulario: formulario.iD_formulario,
      canView: true,
      canCreate: true,
      canEdit: true,
      canDelete: true,
      isActive: true
    };

    this.loading = true;
    this.permissionService.createPermission(createData).subscribe({
      next: (response) => {
        this.successMessage = `Permiso "${formulario.nombre}" asignado`;
        setTimeout(() => this.successMessage = '', 3000);

        // Recargar permisos del usuario
        this.loadUserPermissions(this.selectedUser!.code);
      },
      error: (error) => {
        console.error('Error creando permiso:', error);
        this.errorMessage = error.message || 'Error al crear permiso';
        this.loading = false;
        setTimeout(() => this.errorMessage = '', 5000);

        // Revertir checkbox si hay error
        this.loadUserPermissions(this.selectedUser!.code);
      }
    });
  }

  removePermission(permission: any): void {
    if (!confirm(`¿Desea remover el permiso "${permission.nombre}"?`)) {
      // Recargar para revertir el checkbox
      this.loadUserPermissions(this.selectedUser!.code);
      return;
    }

    this.loading = true;
    this.permissionService.deletePermission(permission.permissionId).subscribe({
      next: () => {
        this.successMessage = `Permiso "${permission.nombre}" removido`;
        setTimeout(() => this.successMessage = '', 3000);

        // Recargar permisos del usuario
        this.loadUserPermissions(this.selectedUser!.code);
      },
      error: (error) => {
        console.error('Error eliminando permiso:', error);
        this.errorMessage = error.message || 'Error al eliminar permiso';
        this.loading = false;
        setTimeout(() => this.errorMessage = '', 5000);

        // Recargar para revertir el checkbox
        this.loadUserPermissions(this.selectedUser!.code);
      }
    });
  }

  saveChanges(): void {
    if (!this.selectedUser) {
      alert('Por favor, selecciona un usuario primero');
      return;
    }

    if (!this.hasPendingChanges) {
      alert('No hay cambios pendientes para guardar');
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const createRequests = this.pendingChanges.toAdd.map(({ menu, submenu, formulario }) => {
      const createData: CreatePermissionRequest = {
        code: this.selectedUser!.code,
        iD_Menu: menu.id_Menu,
        iD_submenu: submenu.id_Submenu,
        iD_formulario: formulario.iD_formulario,
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
        isActive: true
      };
      return this.permissionService.createPermission(createData);
    });

    const deleteRequests = this.pendingChanges.toRemove.map(permissionId =>
      this.permissionService.deletePermission(permissionId)
    );

    const allRequests = [...createRequests, ...deleteRequests];

    if (allRequests.length === 0) {
      this.loading = false;
      return;
    }

    forkJoin(allRequests).subscribe({
      next: () => {
        const totalChanges = this.pendingChanges.toAdd.length + this.pendingChanges.toRemove.length;
        this.successMessage = `${totalChanges} cambio(s) guardado(s) exitosamente`;

        // Limpiar cambios pendientes
        this.pendingChanges = { toAdd: [], toRemove: [] };
        this.hasPendingChanges = false;

        // Recargar permisos del usuario
        this.loadUserPermissions(this.selectedUser!.code);

        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (error) => {
        console.error('Error guardando cambios:', error);
        this.errorMessage = error.message || 'Error al guardar cambios';
        this.loading = false;
        setTimeout(() => this.errorMessage = '', 5000);

        // Recargar permisos para sincronizar estado
        this.loadUserPermissions(this.selectedUser!.code);
      }
    });
  }

  clearUser(): void {
    this.selectedUser = null;
    this.userSearchTerm = '';
    this.permissionForm.patchValue({ code: '' });

    // Limpiar permisos al deseleccionar usuario
    this.userPermissions = [];
    this.assignedPermissionIds = new Set();
  }

  onUserBlur(): void {
    setTimeout(() => {
      this.showUserDropdown = false;
    }, 200);
  }

  initForm(): void {
    this.permissionForm = this.fb.group({
      code: ['', Validators.required],
      iD_Menu: ['', Validators.required],
      iD_submenu: [''], // Campo opcional ahora
      iD_formulario: [''], // Campo opcional
      canView: [true],
      canCreate: [true],
      canEdit: [true],
      canDelete: [true],
      isActive: [true]
    });
  }

  loadPermissions(): void {
    this.loading = true;
    this.errorMessage = '';

    this.permissionService.getPermissions().subscribe({
      next: (response) => {
        this.permissions = response.map(permission => this.transformPermissionResponse(permission));
        this.loading = false;
      },
      error: (error) => {
        console.error('Error cargando permisos:', error);
        this.errorMessage = error.message || 'Error al cargar permisos';
        this.loading = false;
        // Datos de ejemplo si falla la API
        this.permissions = [
          {
            id: '1',
            nombre: 'Crear Usuarios',
            descripcion: 'Permiso para crear nuevos usuarios en el sistema',
            estado: 'active',
            createdAt: new Date('2024-01-15')
          },
          {
            id: '2',
            nombre: 'Editar Usuarios',
            descripcion: 'Permiso para modificar información de usuarios existentes',
            estado: 'active',
            createdAt: new Date('2024-01-15')
          }
        ];
      }
    });
  }

  private transformPermissionResponse(apiPermission: PermissionResponse): Permission {
    return {
      id: apiPermission.id,
      nombre: apiPermission.nombre,
      descripcion: apiPermission.descripcion,
      estado: apiPermission.estado_Id === '01' ? 'active' : 'inactive',
      createdAt: apiPermission.createdAt ? new Date(apiPermission.createdAt) : new Date()
    };
  }

  openModal(permission?: Permission): void {
    this.editingPermission = permission || null;
    this.errorMessage = '';
    this.successMessage = '';
    this.selectedUser = null;
    this.userSearchTerm = '';

    // Cargar todos los submenús disponibles (como en Nuevo Formulario)
    this.submenus = this.allSubmenus;
    this.formularios = [];

    if (permission) {
      this.permissionForm.patchValue({
        code: permission.nombre,
        iD_Menu: 1,
        iD_submenu: 2,
        iD_formulario: 2,
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
        isActive: permission.estado === 'active'
      });
      // Cargar submenús y formularios si es edición
      if (permission.nombre) {
        this.onMenuChange(1);
        this.onSubmenuChange(2);
      }
    } else {
      this.permissionForm.reset({
        code: '',
        iD_Menu: '',
        iD_submenu: '',
        iD_formulario: '',
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
        isActive: true
      });
    }

    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingPermission = null;
    this.errorMessage = '';
    this.successMessage = '';
    this.permissionForm.reset({
      code: '',
      iD_Menu: '',
      iD_submenu: '',
      iD_formulario: '',
      canView: true,
      canCreate: true,
      canEdit: true,
      canDelete: true,
      isActive: true
    });
  }

  savePermission(): void {
    if (this.permissionForm.invalid) {
      this.permissionForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    const formValue = this.permissionForm.value;

    if (this.editingPermission) {
      // Actualizar permiso existente
      const updateData: UpdatePermissionRequest = {
        nombre: formValue.nombre,
        descripcion: formValue.descripcion,
        estado_Id: formValue.estado_Id
      };

      this.permissionService.updatePermission(this.editingPermission.id, updateData).subscribe({
        next: (response) => {
          const index = this.permissions.findIndex(p => p.id === this.editingPermission!.id);
          if (index !== -1) {
            this.permissions[index] = this.transformPermissionResponse(response);
          }
          this.loading = false;
          this.successMessage = 'Permiso actualizado exitosamente';
          setTimeout(() => this.closeModal(), 1500);
        },
        error: (error) => {
          console.error('Error actualizando permiso:', error);
          this.errorMessage = error.message || 'Error al actualizar permiso';
          this.loading = false;
        }
      });
    } else {
      // Crear nuevo permiso
      const createData: CreatePermissionRequest = {
        code: formValue.code,
        iD_Menu: Number(formValue.iD_Menu),
        iD_submenu: formValue.iD_submenu ? Number(formValue.iD_submenu) : null,
        iD_formulario: formValue.iD_formulario ? Number(formValue.iD_formulario) : null,
        canView: formValue.canView,
        canCreate: formValue.canCreate,
        canEdit: formValue.canEdit,
        canDelete: formValue.canDelete,
        isActive: formValue.isActive
      };

      console.log('Datos a enviar:', createData);

      this.permissionService.createPermission(createData).subscribe({
        next: (response) => {
          const newPermission = this.transformPermissionResponse(response);
          this.permissions.unshift(newPermission);
          this.loading = false;
          this.successMessage = 'Permiso creado exitosamente';
          setTimeout(() => this.closeModal(), 1500);
        },
        error: (error) => {
          console.error('Error creando permiso:', error);
          this.errorMessage = error.message || 'Error al crear permiso';
          this.loading = false;
        }
      });
    }
  }

  deletePermission(permission: Permission): void {
    if (confirm(`¿Estás seguro de eliminar el permiso "${permission.nombre}"?`)) {
      this.loading = true;
      this.errorMessage = '';

      this.permissionService.deletePermission(permission.id).subscribe({
        next: () => {
          this.permissions = this.permissions.filter(p => p.id !== permission.id);
          this.loading = false;
          this.successMessage = 'Permiso eliminado exitosamente';
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          console.error('Error eliminando permiso:', error);
          this.errorMessage = error.message || 'Error al eliminar permiso';
          this.loading = false;
        }
      });
    }
  }

  get filteredPermissions(): Permission[] {
    if (!this.searchTerm) {
      return this.permissions;
    }

    const term = this.searchTerm.toLowerCase();
    return this.permissions.filter(permission =>
      permission.nombre.toLowerCase().includes(term) ||
      permission.descripcion.toLowerCase().includes(term)
    );
  }

  hasError(fieldName: string): boolean {
    const field = this.permissionForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getErrorMessage(fieldName: string): string {
    const field = this.permissionForm.get(fieldName);

    if (field?.hasError('required')) {
      return 'Este campo es requerido';
    }

    if (field?.hasError('minlength')) {
      const minLength = field.errors?.['minlength'].requiredLength;
      return `Mínimo ${minLength} caracteres`;
    }

    if (field?.hasError('min')) {
      const minValue = field.errors?.['min'].min;
      return `Valor mínimo: ${minValue}`;
    }

    return '';
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService, UserResponse, CreateUserRequest } from '../../core/services/user.service';

interface User {
  id: string;
  code: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: Date;
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit {
  userForm!: FormGroup;
  users: User[] = [];
  showModal = false;
  editingUser: User | null = null;
  loading = false;
  searchTerm = '';
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadUsers();
  }

  initForm(): void {
    this.userForm = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(4)]],
      tipoUser: ['2', Validators.required],
      estado_Id: ['01', Validators.required]
    });
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';
    
    this.userService.getUsers().subscribe({
      next: (response) => {
        this.users = response.map(user => this.transformUserResponse(user));
        this.loading = false;
      },
      error: (error) => {
        console.error('Error cargando usuarios:', error);
        this.errorMessage = error.message || 'Error al cargar usuarios';
        this.loading = false;
        // Datos de ejemplo si falla la API
        this.users = [
          {
            id: '1',
            code: 'jcabrera',
            name: 'Juan Cabrera',
            email: 'jcabrera@fibraweb.com',
            role: 'admin',
            status: 'active',
            createdAt: new Date('2024-01-15')
          }
        ];
      }
    });
  }

  private transformUserResponse(apiUser: UserResponse): User {
    return {
      id: apiUser.id || apiUser.code,
      code: apiUser.code,
      name: apiUser.username || apiUser.nombre || apiUser.code,
      email: apiUser.email || `${apiUser.code}@fibraweb.com`,
      role: apiUser.tipoUser === '1' ? 'admin' : 'user',
      status: apiUser.estado_Id === '01' ? 'active' : 'inactive',
      createdAt: apiUser.createdAt ? new Date(apiUser.createdAt) : new Date()
    };
  }

  openModal(user?: User): void {
    this.editingUser = user || null;
    this.errorMessage = '';
    this.successMessage = '';
    
    if (user) {
      this.userForm.patchValue({
        code: user.code,
        tipoUser: user.role === 'admin' ? '1' : '2',
        estado_Id: user.status === 'active' ? '01' : '02'
      });
      // No requerir password en edición
      this.userForm.get('password')?.clearValidators();
      this.userForm.get('password')?.updateValueAndValidity();
    } else {
      this.userForm.reset({
        tipoUser: '2',
        estado_Id: '01'
      });
      // Requerir password en creación
      this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(4)]);
      this.userForm.get('password')?.updateValueAndValidity();
    }
    
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingUser = null;
    this.errorMessage = '';
    this.successMessage = '';
    this.userForm.reset({
      tipoUser: '2',
      estado_Id: '01'
    });
  }

  saveUser(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    const formValue = this.userForm.value;

    if (this.editingUser) {
      // Actualizar usuario existente
      const updateData: any = {
        code: formValue.code,
        tipoUser: formValue.tipoUser,
        estado_Id: formValue.estado_Id
      };
      
      if (formValue.password) {
        updateData.password = formValue.password;
      }

      this.userService.updateUser(this.editingUser.id, updateData).subscribe({
        next: (response) => {
          const index = this.users.findIndex(u => u.id === this.editingUser!.id);
          if (index !== -1) {
            this.users[index] = this.transformUserResponse(response);
          }
          this.loading = false;
          this.successMessage = 'Usuario actualizado exitosamente';
          setTimeout(() => this.closeModal(), 1500);
        },
        error: (error) => {
          console.error('Error actualizando usuario:', error);
          this.errorMessage = error.message || 'Error al actualizar usuario';
          this.loading = false;
        }
      });
    } else {
      // Crear nuevo usuario
      const createData: CreateUserRequest = {
        code: formValue.code,
        password: formValue.password,
        tipoUser: formValue.tipoUser,
        estado_Id: formValue.estado_Id
      };

      this.userService.createUser(createData).subscribe({
        next: (response) => {
          const newUser = this.transformUserResponse(response);
          this.users.unshift(newUser);
          this.loading = false;
          this.successMessage = 'Usuario creado exitosamente';
          setTimeout(() => this.closeModal(), 1500);
        },
        error: (error) => {
          console.error('Error creando usuario:', error);
          this.errorMessage = error.message || 'Error al crear usuario';
          this.loading = false;
        }
      });
    }
  }

  deleteUser(user: User): void {
    if (confirm(`¿Estás seguro de eliminar al usuario ${user.name}?`)) {
      this.loading = true;
      this.errorMessage = '';
      
      this.userService.deleteUser(user.id).subscribe({
        next: () => {
          this.users = this.users.filter(u => u.id !== user.id);
          this.loading = false;
          this.successMessage = 'Usuario eliminado exitosamente';
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          console.error('Error eliminando usuario:', error);
          this.errorMessage = error.message || 'Error al eliminar usuario';
          this.loading = false;
        }
      });
    }
  }

  get filteredUsers(): User[] {
    if (!this.searchTerm) {
      return this.users;
    }
    
    const term = this.searchTerm.toLowerCase();
    return this.users.filter(user =>
      user.name.toLowerCase().includes(term) ||
      user.code.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term)
    );
  }

  hasError(fieldName: string): boolean {
    const field = this.userForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getErrorMessage(fieldName: string): string {
    const field = this.userForm.get(fieldName);

    if (field?.hasError('required')) {
      return 'Este campo es requerido';
    }

    if (field?.hasError('email')) {
      return 'Email inválido';
    }

    if (field?.hasError('minlength')) {
      const minLength = field.errors?.['minlength'].requiredLength;
      return `Mínimo ${minLength} caracteres`;
    }

    return '';
  }

}

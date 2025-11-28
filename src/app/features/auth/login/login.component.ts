import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loginForm!: FormGroup;
  loading = false;
  errorMessage = '';
  showPassword = false;
  returnUrl = '/dashboard';

  ngOnInit(): void {
    // Obtener URL de retorno si existe
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';

    // Inicializar formulario
    this.loginForm = this.fb.group({
      code: ['jcabrera', [Validators.required]],
      password: ['72792671', [Validators.required, Validators.minLength(6)]],
      estado_id: ['01', [Validators.required]],
      rememberMe: [false]
    });
  }

  /**
   * Getter para acceder fácilmente a los campos del formulario
   */
  get f() {
    return this.loginForm.controls;
  }

  /**
   * Alternar visibilidad de contraseña
   */
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  /**
   * Enviar formulario de login
   */
  onSubmit(): void {
    // Resetear mensaje de error
    this.errorMessage = '';

    // Validar formulario
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;

    const { code, password, estado_id } = this.loginForm.value;

    this.authService.login({ code, password, estado_id }).subscribe({
      next: (response) => {
        console.log('Login exitoso:', response);
        // Navegar a la página solicitada o al dashboard
        this.router.navigate([this.returnUrl]);
      },
      error: (error) => {
        console.error('Error en login:', error);
        this.errorMessage = error.message || 'Error al iniciar sesión. Verifica tus credenciales.';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  /**
   * Login demo (para pruebas sin backend)
   */
  loginDemo(): void {
    this.loading = true;
    this.errorMessage = '';

    // Simular respuesta de login
    const mockResponse = {
      user: {
        id: '1',
        email: 'demo@fibraweb.com',
        name: 'Usuario Demo',
        role: 'admin'
      },
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJkZW1vQGZpYnJhd2ViLmNvbSIsImlhdCI6MTUxNjIzOTAyMiwiZXhwIjoxOTk5OTk5OTk5fQ.demo_token',
      refreshToken: 'refresh_token_demo'
    };

    // Simular delay de red
    setTimeout(() => {
      // Usar el método privado setSession a través de la respuesta del login
      this.authService.login({ code: 'jcabrera', password: '72792671', estado_id: '01' }).subscribe({
        next: () => {
          console.log('Login demo exitoso');
          this.router.navigate(['/dashboard']);
        },
        error: () => {
          // Para el modo demo, forzar el login localmente
          if (typeof window !== 'undefined') {
            localStorage.setItem('auth_token', mockResponse.token);
            localStorage.setItem('refresh_token', mockResponse.refreshToken);
            localStorage.setItem('user_data', JSON.stringify(mockResponse.user));
            this.router.navigate(['/dashboard']);
          }
        }
      });
      this.loading = false;
    }, 1000);
  }

  /**
   * Obtener mensaje de error para un campo específico
   */
  getErrorMessage(fieldName: string): string {
    const field = this.loginForm.get(fieldName);

    if (field?.hasError('required')) {
      return 'Este campo es requerido';
    }

    if (field?.hasError('minlength')) {
      const minLength = field.errors?.['minlength'].requiredLength;
      return `Mínimo ${minLength} caracteres`;
    }

    return '';
  }

  /**
   * Verificar si un campo tiene error
   */
  hasError(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}

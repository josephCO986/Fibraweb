import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  providers: []
})
export class DashboardComponent {
  private authService = inject(AuthService);

  sidebarOpen = true; // Abierto por defecto
  showLogoutModal = false;
  permissionsMenuOpen = false;
  migrarMenuOpen = false;

  logout(): void {
    console.log('Abriendo modal de logout');
    this.showLogoutModal = true;
  }

  confirmLogout(): void {
    console.log('Confirmando logout');
    this.showLogoutModal = false;
    this.authService.logout();
  }

  cancelLogout(): void {
    console.log('Cancelando logout');
    this.showLogoutModal = false;
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  togglePermissionsMenu(): void {
    this.permissionsMenuOpen = !this.permissionsMenuOpen;
  }
}

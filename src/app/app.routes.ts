import { Routes } from '@angular/router';
import { authGuard, noAuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
    canActivate: [noAuthGuard]
  },
  {
    path: '',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard-home.component').then(m => m.DashboardHomeComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./features/users/users.component').then(m => m.UsersComponent)
      },
      {
        path: 'permissions',
        loadComponent: () => import('./features/permissions/permissions.component').then(m => m.PermissionsComponent)
      },
      {
        path: 'routes',
        loadComponent: () => import('./features/routes/routes.component').then(m => m.RoutesComponent)
      },
      {
        path: 'migrar',
        loadComponent: () => import('./features/migrar/migrar.component').then(m => m.MigrarComponent),
        children: [
          {
            path: 'boleta',
            loadComponent: () => import('./features/migrar/boleta/boleta.component').then(m => m.BoletaComponent)
          },
          {
            path: 'boletas',
            loadComponent: () => import('./features/migrar/boletas/boletas.component').then(m => m.BoletasComponent)
          },
          {
            path: '',
            redirectTo: 'boletas',
            pathMatch: 'full'
          }
        ]
      }
    ]
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./features/unauthorized/unauthorized.component').then(m => m.UnauthorizedComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];

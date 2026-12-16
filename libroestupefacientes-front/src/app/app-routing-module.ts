import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { authGuard } from './guards/auth-guard';
import { Inicio } from './components/pages/inicio/inicio';
import { Login } from './components/pages/login/login';

export const routes: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    component: Inicio,
  },
  {
    path: 'inicio',
    canActivate: [authGuard],
    component: Inicio,
  },
  {
    path: 'recetas',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./components/pages/recetas/recetas.module').then((m) => m.RecetasModule),
  },
  {
    path: 'libro',
    canActivate: [authGuard],
    loadChildren: () => import('./components/pages/libro/libro.module').then((m) => m.LibroModule),
  },
  {
    path: 'login',
    component: Login,
  },
  {
    path: '**',
    redirectTo: '',
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}

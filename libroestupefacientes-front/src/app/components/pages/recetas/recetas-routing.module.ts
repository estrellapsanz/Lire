import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Proximamente } from '../proximamente/proximamente';
import { RecetasFirmadas } from './firmadas/firmadas';
import { NuevaReceta } from './nueva-receta/nueva-receta';

const routes: Routes = [
  { path: 'nueva', component: NuevaReceta },
  { path: 'pendientes-firma', component: Proximamente },
  { path: 'firmadas', component: RecetasFirmadas },
  { path: '', pathMatch: 'full', redirectTo: 'nueva' },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RecetasRoutingModule {}

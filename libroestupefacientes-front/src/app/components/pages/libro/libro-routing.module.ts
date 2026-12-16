import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { ConsultarLibro } from './consultar/consultar';

const routes: Routes = [
  { path: 'consultar', component: ConsultarLibro },
  { path: '', pathMatch: 'full', redirectTo: 'consultar' },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LibroRoutingModule {}

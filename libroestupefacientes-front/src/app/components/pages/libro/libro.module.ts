import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';

import { SharedModule } from '../../shared/shared.module';
import { ConsultarLibro } from './consultar/consultar';
import { LibroRoutingModule } from './libro-routing.module';

/** Modulo del libro de registro, con carga diferida desde /libro. */
@NgModule({
  declarations: [ConsultarLibro],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LibroRoutingModule,
    SharedModule,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTableModule,
  ],
})
export class LibroModule {}

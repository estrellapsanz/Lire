import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';

import { Proximamente } from '../pages/proximamente/proximamente';
import { ConfirmarDialog } from './confirmar-dialog/confirmar-dialog';

/**
 * Piezas que usan varios modulos de funcionalidad. Se importa desde los
 * modulos con carga diferida, no desde AppModule.
 */
@NgModule({
  declarations: [ConfirmarDialog, Proximamente],
  imports: [CommonModule, MatButtonModule, MatDialogModule],
  exports: [ConfirmarDialog, Proximamente],
})
export class SharedModule {}

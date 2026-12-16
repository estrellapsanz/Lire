import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

export interface ConfirmarDialogDatos {
  titulo: string;
  /** Texto explicativo opcional bajo el titulo. */
  mensaje?: string;
  textoConfirmar?: string;
  textoCancelar?: string;
}

/** Dialogo de confirmacion reutilizable. */
@Component({
  selector: 'app-confirmar-dialog',
  standalone: false,
  templateUrl: './confirmar-dialog.html',
  styleUrl: './confirmar-dialog.scss',
})
export class ConfirmarDialog {
  readonly datos = inject<ConfirmarDialogDatos>(MAT_DIALOG_DATA);
}

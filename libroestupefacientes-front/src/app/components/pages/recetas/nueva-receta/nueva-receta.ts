import { Component, OnInit, ViewChild, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormGroupDirective,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

import {
  ConfirmarDialog,
  ConfirmarDialogDatos,
} from '../../../shared/confirmar-dialog/confirmar-dialog';
import {
  FARMACOS,
  MOTIVOS_SIN_HISTORIA,
  MotivoSinHistoria,
  Receta,
  TIPOS_COLEGIADO,
  TIPOS_DOCUMENTO,
  TipoDocumento,
  etiquetaFarmaco,
} from '../../../../models/receta.model';
import { RecetaService } from '../../../../services/receta.service';
import {
  dniValidator,
  nieValidator,
  pasaporteValidator,
} from '../../../../validators/documento.validators';

/**
 * Alta manual de una receta. Este formulario cubre solo el caso de que NO
 * exista historia clinica asociada: suministro sin historia, rotura, extravio,
 * robo o precarga, y las recetas emitidas por farmacia. Las que vienen de una
 * HCE se recuperan en "Pendientes firma".
 */
@Component({
  selector: 'app-nueva-receta',
  standalone: false,
  templateUrl: './nueva-receta.html',
  styleUrl: './nueva-receta.scss',
})
export class NuevaReceta implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly recetaService = inject(RecetaService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  readonly farmacos = FARMACOS;
  readonly motivos = MOTIVOS_SIN_HISTORIA;
  readonly tiposColegiado = TIPOS_COLEGIADO;
  readonly tiposDocumento = TIPOS_DOCUMENTO;

  /**
   * Hace falta la directiva, y no solo el FormGroup, para poder limpiar el
   * estado "submitted": form.reset() no lo toca, y mientras siga activo
   * Material pinta en rojo todos los campos obligatorios vacios.
   */
  @ViewChild(FormGroupDirective) private formDirective?: FormGroupDirective;

  /** No se permite elegir una fecha posterior a hoy. */
  readonly hoy = new Date();

  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      numero: [{ value: this.recetaService.siguienteNumero(), disabled: true }],
      fecha: [new Date(), Validators.required],
      equipo: ['', Validators.required],
      unidad: ['', Validators.required],
      farmaco: ['', Validators.required],
      unidadesSuministradas: [1, [Validators.required, Validators.min(1)]],
      motivo: ['', Validators.required],
      desdeUnidadFostrot: [false],
      pacienteNombre: [''],
      tipoDocumento: ['DNI'],
      pacienteDocumento: [''],
      tipoColegiado: ['MEDICO', Validators.required],
      colegiadoNombre: ['', Validators.required],
      numeroColegiado: ['', Validators.required],
      observaciones: [''],
    });

    this.aplicarReglasMotivo();
    this.form.get('motivo')!.valueChanges.subscribe(() => this.aplicarReglasMotivo());
    this.form.get('tipoDocumento')!.valueChanges.subscribe(() => this.aplicarValidadorDocumento());
  }

  /** Solo se registra el paciente cuando el estupefaciente se ha suministrado. */
  get hayPaciente(): boolean {
    return this.form?.get('motivo')!.value === 'SUMINISTRADO';
  }

  /**
   * Con motivo "Suministrado" el paciente es obligatorio. Con cualquier otro
   * motivo no hay paciente, asi que los campos se limpian y no se envian.
   */
  private aplicarReglasMotivo(): void {
    const nombre = this.form.get('pacienteNombre')!;
    const tipo = this.form.get('tipoDocumento')!;

    if (this.hayPaciente) {
      nombre.setValidators(Validators.required);
      tipo.setValidators(Validators.required);
    } else {
      nombre.clearValidators();
      tipo.clearValidators();
      nombre.setValue('', { emitEvent: false });
      this.form.get('pacienteDocumento')!.setValue('', { emitEvent: false });
    }

    nombre.updateValueAndValidity({ emitEvent: false });
    tipo.updateValueAndValidity({ emitEvent: false });
    this.aplicarValidadorDocumento();
  }

  /** El documento es obligatorio si hay paciente, y debe cuadrar con su tipo. */
  private aplicarValidadorDocumento(): void {
    const documento = this.form.get('pacienteDocumento')!;
    const tipo: TipoDocumento = this.form.get('tipoDocumento')!.value;
    const validadores: ValidatorFn[] = [];

    if (this.hayPaciente) {
      validadores.push(Validators.required);
    }
    if (tipo === 'DNI') {
      validadores.push(dniValidator());
    } else if (tipo === 'NIE') {
      validadores.push(nieValidator());
    } else if (tipo === 'PASAPORTE') {
      validadores.push(pasaporteValidator());
    }

    documento.setValidators(validadores);
    documento.updateValueAndValidity({ emitEvent: false });
  }

  firmar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.avisar('Revise los campos obligatorios', 'toast-error');
      return;
    }

    const valores = this.form.getRawValue();
    const unidades = valores.unidadesSuministradas;
    const datos: ConfirmarDialogDatos = {
      titulo: '¿Confirma el alta de esta receta?',
      mensaje:
        `La receta de ${etiquetaFarmaco(valores.farmaco)} ` +
        `(${unidades} ${unidades === 1 ? 'unidad' : 'unidades'}) ` +
        `con identificador ${valores.numero} ` +
        `va a ser emitida en nombre de ${valores.colegiadoNombre}`,
    };

    this.dialog
      .open(ConfirmarDialog, { data: datos, width: '460px' })
      .afterClosed()
      .subscribe((confirmado) => {
        if (confirmado) {
          this.guardar();
        }
      });
  }

  private guardar(): void {
    const valores = this.form.getRawValue();
    const conPaciente = this.hayPaciente;

    const receta: Receta = {
      numero: valores.numero,
      fecha: valores.fecha,
      equipo: valores.equipo,
      unidad: valores.unidad,
      // Este formulario es siempre para recetas sin historia clinica asociada.
      origen: 'SIN_HISTORIA',
      motivo: valores.motivo as MotivoSinHistoria,
      farmaco: valores.farmaco,
      unidadesSuministradas: valores.unidadesSuministradas,
      desdeUnidadFostrot: valores.desdeUnidadFostrot,
      pacienteNombre: conPaciente ? valores.pacienteNombre : undefined,
      tipoDocumento: conPaciente ? valores.tipoDocumento : undefined,
      pacienteDocumento: conPaciente ? valores.pacienteDocumento : undefined,
      tipoColegiado: valores.tipoColegiado,
      colegiadoNombre: valores.colegiadoNombre,
      numeroColegiado: valores.numeroColegiado,
      observaciones: valores.observaciones || undefined,
      estado: 'FIRMADA',
    };

    this.recetaService.crear(receta);
    this.avisar('Operación realizada correctamente', 'toast-exito');
    this.limpiar();
  }

  limpiar(): void {
    const valoresPorDefecto = {
      fecha: new Date(),
      equipo: '',
      unidad: '',
      farmaco: '',
      unidadesSuministradas: 1,
      motivo: '',
      desdeUnidadFostrot: false,
      pacienteNombre: '',
      tipoDocumento: 'DNI',
      pacienteDocumento: '',
      tipoColegiado: 'MEDICO',
      colegiadoNombre: '',
      numeroColegiado: '',
      observaciones: '',
    };

    // resetForm() ademas marca el formulario como no enviado.
    if (this.formDirective) {
      this.formDirective.resetForm(valoresPorDefecto);
    } else {
      this.form.reset(valoresPorDefecto);
    }

    this.form.get('numero')!.setValue(this.recetaService.siguienteNumero());
    this.aplicarReglasMotivo();
  }

  private avisar(mensaje: string, clase: 'toast-exito' | 'toast-error'): void {
    const configuracion: MatSnackBarConfig = {
      duration: 4000,
      panelClass: clase,
      horizontalPosition: 'end',
      verticalPosition: 'top',
    };
    this.snackBar.open(mensaje, undefined, configuracion);
  }
}

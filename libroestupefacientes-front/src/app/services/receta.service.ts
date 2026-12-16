import { computed, Injectable, signal } from '@angular/core';

import { environment } from '../../environments/environment';
import { Receta } from '../models/receta.model';

/**
 * Almacen en memoria de recetas. Provisional hasta que exista la base de datos:
 * los datos se pierden al recargar la pagina.
 */
@Injectable({ providedIn: 'root' })
export class RecetaService {
  /** Primer numero de la serie correlativa (5 digitos). */
  private static readonly PRIMER_NUMERO = 58000;

  private readonly recetas = signal<Receta[]>([]);

  readonly listado = this.recetas.asReadonly();

  readonly pendientesFirma = computed(() =>
    this.recetas().filter((receta) => receta.estado === 'PENDIENTE_FIRMA'),
  );

  readonly firmadas = computed(() =>
    this.recetas().filter((receta) => receta.estado === 'FIRMADA'),
  );

  constructor() {
    // Datos de prueba solo en desarrollo, para no arrancar con la tabla vacia.
    if (!environment.production) {
      this.recetas.set(RecetaService.datosDePrueba());
    }
  }

  /** Siguiente numero correlativo, sin consumirlo. */
  siguienteNumero(): string {
    return String(RecetaService.PRIMER_NUMERO + this.recetas().length).padStart(5, '0');
  }

  crear(receta: Receta): Receta {
    this.recetas.update((actuales) => [...actuales, receta]);
    return receta;
  }

  /** Recetas inventadas para poder probar los listados sin dar de alta a mano. */
  private static datosDePrueba(): Receta[] {
    const hace = (dias: number) => {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - dias);
      fecha.setHours(0, 0, 0, 0);
      return fecha;
    };

    return [
      {
        numero: '58000',
        fecha: hace(6),
        equipo: 'Equipo A',
        unidad: 'SVA-1',
        origen: 'SIN_HISTORIA',
        motivo: 'SUMINISTRADO',
        farmaco: 'FENTANILO',
        unidadesSuministradas: 2,
        desdeUnidadFostrot: false,
        pacienteNombre: 'Lucía Fernández Ramos',
        tipoDocumento: 'DNI',
        pacienteDocumento: '12345678Z',
        tipoColegiado: 'MEDICO',
        colegiadoNombre: 'Ana Gómez Trillo',
        numeroColegiado: '280012345',
        observaciones: 'Dolor torácico, administración en ruta.',
        estado: 'FIRMADA',
      },
      {
        numero: '58001',
        fecha: hace(5),
        equipo: 'Equipo B',
        unidad: 'SVB-7',
        origen: 'SIN_HISTORIA',
        motivo: 'ROTURA',
        farmaco: 'MORFINA',
        unidadesSuministradas: 1,
        desdeUnidadFostrot: true,
        tipoColegiado: 'FARMACEUTICO',
        colegiadoNombre: 'Pablo Ruiz Sanz',
        numeroColegiado: '280099887',
        observaciones: 'Ampolla rota al reponer el estuche.',
        estado: 'FIRMADA',
      },
      {
        numero: '58002',
        fecha: hace(3),
        equipo: 'Equipo A',
        unidad: 'SVA-3',
        origen: 'SIN_HISTORIA',
        motivo: 'SUMINISTRADO',
        farmaco: 'DOLANTINA',
        unidadesSuministradas: 1,
        desdeUnidadFostrot: false,
        pacienteNombre: 'Miguel Ángel Soto Vega',
        tipoDocumento: 'NIE',
        pacienteDocumento: 'X1234567L',
        tipoColegiado: 'MEDICO',
        colegiadoNombre: 'Carlos Navarro Gil',
        numeroColegiado: '280054321',
        estado: 'FIRMADA',
      },
      {
        numero: '58003',
        fecha: hace(2),
        equipo: 'Equipo C',
        unidad: 'SVB-2',
        origen: 'SIN_HISTORIA',
        motivo: 'PRECARGA',
        farmaco: 'FENTANILO',
        unidadesSuministradas: 1,
        desdeUnidadFostrot: false,
        tipoColegiado: 'MEDICO',
        colegiadoNombre: 'Ana Gómez Trillo',
        numeroColegiado: '280012345',
        observaciones: 'Precarga no utilizada al finalizar el turno.',
        estado: 'FIRMADA',
      },
      {
        // Recetas nacidas de una HCE: son las que llevan numero de informe.
        numero: '58005',
        fecha: hace(4),
        equipo: 'Equipo A',
        unidad: 'SVA-2',
        origen: 'HCE',
        numeroInforme: 'HC-2026-004512',
        farmaco: 'FENTANILO',
        unidadesSuministradas: 1,
        desdeUnidadFostrot: false,
        pacienteNombre: 'Rosa Medina Campos',
        tipoDocumento: 'DNI',
        pacienteDocumento: '87654321X',
        tipoColegiado: 'MEDICO',
        colegiadoNombre: 'Ana Gómez Trillo',
        numeroColegiado: '280012345',
        observaciones: 'Analgesia en politraumatizado.',
        estado: 'FIRMADA',
      },
      {
        numero: '58006',
        fecha: hace(2),
        equipo: 'Equipo C',
        unidad: 'SVB-4',
        origen: 'HCE',
        numeroInforme: 'HC-2026-004688',
        farmaco: 'MORFINA',
        unidadesSuministradas: 2,
        desdeUnidadFostrot: false,
        pacienteNombre: 'Javier Ortega Lima',
        tipoDocumento: 'PASAPORTE',
        pacienteDocumento: 'AB123456',
        tipoColegiado: 'MEDICO',
        colegiadoNombre: 'Carlos Navarro Gil',
        numeroColegiado: '280054321',
        estado: 'FIRMADA',
      },
      {
        numero: '58004',
        fecha: hace(1),
        equipo: 'Equipo B',
        unidad: 'SVA-5',
        origen: 'SIN_HISTORIA',
        motivo: 'EXTRAVIO',
        farmaco: 'MORFINA',
        unidadesSuministradas: 1,
        desdeUnidadFostrot: true,
        tipoColegiado: 'FARMACEUTICO',
        colegiadoNombre: 'Pablo Ruiz Sanz',
        numeroColegiado: '280099887',
        estado: 'FIRMADA',
      },
    ];
  }
}

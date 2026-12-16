import { Injectable, inject } from '@angular/core';

import { LineaLibro } from '../models/libro.model';
import { Farmaco, Receta } from '../models/receta.model';
import { RecetaService } from './receta.service';

interface EntradaStock {
  farmaco: Farmaco;
  /** Dias hacia atras desde hoy, para los datos de prueba. */
  dias: number;
  referencia: string;
  unidades: number;
  observaciones?: string;
}

/**
 * Arma el libro de contabilidad a partir de las recetas firmadas (salidas) y
 * de las entradas de stock. Las entradas son datos de prueba hasta que exista
 * la gestion de pedidos a farmacia.
 */
@Injectable({ providedIn: 'root' })
export class LibroService {
  /** Unidades con las que arranca el libro de cada farmaco. */
  static readonly SALDO_INICIAL = 100;

  private readonly recetaService = inject(RecetaService);

  private static readonly ENTRADAS: EntradaStock[] = [
    {
      farmaco: 'FENTANILO',
      dias: 7,
      referencia: 'ALB-2026-0231',
      unidades: 20,
      observaciones: 'Pedido mensual a farmacia.',
    },
    {
      farmaco: 'MORFINA',
      dias: 7,
      referencia: 'ALB-2026-0232',
      unidades: 15,
      observaciones: 'Pedido mensual a farmacia.',
    },
    {
      farmaco: 'DOLANTINA',
      dias: 7,
      referencia: 'ALB-2026-0233',
      unidades: 10,
      observaciones: 'Pedido mensual a farmacia.',
    },
    {
      farmaco: 'FENTANILO',
      dias: 1,
      referencia: 'ALB-2026-0248',
      unidades: 10,
      observaciones: 'Reposición del estuche de la Unidad Fostrot.',
    },
  ];

  /** Lineas del libro de un farmaco, en orden cronologico y con su saldo. */
  lineas(farmaco: Farmaco): LineaLibro[] {
    const movimientos = [
      ...LibroService.entradasDe(farmaco),
      ...this.salidasDe(farmaco),
    ].sort((a, b) => a.fecha.getTime() - b.fecha.getTime());

    let saldo = LibroService.SALDO_INICIAL;
    return movimientos.map((movimiento) => {
      saldo += movimiento.tipo === 'ENTRADA' ? movimiento.unidades : -movimiento.unidades;
      return { ...movimiento, saldo };
    });
  }

  /** Saldo final del farmaco: lo que queda en almacen. */
  saldoActual(farmaco: Farmaco): number {
    const lineas = this.lineas(farmaco);
    return lineas.length ? lineas[lineas.length - 1].saldo : LibroService.SALDO_INICIAL;
  }

  private salidasDe(farmaco: Farmaco): Omit<LineaLibro, 'saldo'>[] {
    return this.recetaService
      .firmadas()
      .filter((receta: Receta) => receta.farmaco === farmaco)
      .map((receta: Receta) => ({
        fecha: receta.fecha,
        referencia: receta.numero,
        tipo: 'SALIDA' as const,
        unidades: receta.unidadesSuministradas,
        destinatario: receta.numeroInforme,
        prescriptor: receta.numeroColegiado,
        observaciones: receta.observaciones,
      }));
  }

  private static entradasDe(farmaco: Farmaco): Omit<LineaLibro, 'saldo'>[] {
    return LibroService.ENTRADAS.filter((entrada) => entrada.farmaco === farmaco).map((entrada) => {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - entrada.dias);
      fecha.setHours(0, 0, 0, 0);
      return {
        fecha,
        referencia: entrada.referencia,
        tipo: 'ENTRADA' as const,
        unidades: entrada.unidades,
        observaciones: entrada.observaciones,
      };
    });
  }
}

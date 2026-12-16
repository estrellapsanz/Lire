/**
 * Linea del libro de contabilidad de estupefacientes.
 * Cada receta genera una salida; los pedidos a farmacia, una entrada.
 */
export type TipoMovimiento = 'ENTRADA' | 'SALIDA';

export interface LineaLibro {
  fecha: Date;
  /** Nº de receta oficial u orden de dispensacion. */
  referencia: string;
  tipo: TipoMovimiento;
  unidades: number;
  /** Nº de historia clinica, solo en las salidas que vienen de una HCE. */
  destinatario?: string;
  /** Nº de colegiado del prescriptor. */
  prescriptor?: string;
  observaciones?: string;
  /** Saldo acumulado despues del movimiento. */
  saldo: number;
}

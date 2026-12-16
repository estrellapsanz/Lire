/**
 * Modelo de la receta de estupefacientes, segun los requisitos capturados:
 * farmaco, identificador, fecha, colegiado y numero de colegiado, paciente y
 * documento, y unidades suministradas.
 */

export type Farmaco = 'FENTANILO' | 'MORFINA' | 'DOLANTINA';

/** Con historia clinica asociada (informe de HCE) o sin ella. */
export type OrigenReceta = 'HCE' | 'SIN_HISTORIA';

/** Motivos de una receta sin historia clinica asociada. */
export type MotivoSinHistoria =
  | 'SUMINISTRADO'
  | 'PRECARGA'
  | 'ROTURA'
  | 'EXTRAVIO'
  | 'ROBO';

/** Toda receta esta asociada a un colegiado: medico o farmaceutico. */
export type TipoColegiado = 'MEDICO' | 'FARMACEUTICO';

export type TipoDocumento = 'DNI' | 'NIE' | 'PASAPORTE' | 'OTROS';

export type EstadoReceta = 'PENDIENTE_FIRMA' | 'FIRMADA';

export interface Receta {
  /** Numeracion correlativa de 5 digitos. */
  numero: string;
  fecha: Date;
  equipo: string;
  unidad: string;
  origen: OrigenReceta;
  /** Solo si el origen es HCE. */
  numeroInforme?: string;
  /** Solo si no hay historia clinica asociada. */
  motivo?: MotivoSinHistoria;
  farmaco: Farmaco;
  /** Unidades de medicamento suministradas (no confundir con "unidad"). */
  unidadesSuministradas: number;
  /** Check de suministro con origen en la Unidad Fostrot. */
  desdeUnidadFostrot: boolean;
  pacienteNombre?: string;
  tipoDocumento?: TipoDocumento;
  pacienteDocumento?: string;
  tipoColegiado: TipoColegiado;
  colegiadoNombre: string;
  numeroColegiado: string;
  /** Observaciones del facultativo. Farmacia tiene las suyas en el libro. */
  observaciones?: string;
  estado: EstadoReceta;
}

export interface OpcionCatalogo<T> {
  valor: T;
  etiqueta: string;
}

export const FARMACOS: OpcionCatalogo<Farmaco>[] = [
  { valor: 'FENTANILO', etiqueta: 'Fentanilo' },
  { valor: 'MORFINA', etiqueta: 'Morfina' },
  { valor: 'DOLANTINA', etiqueta: 'Dolantina (petidina)' },
];

export const MOTIVOS_SIN_HISTORIA: OpcionCatalogo<MotivoSinHistoria>[] = [
  { valor: 'SUMINISTRADO', etiqueta: 'Suministrado' },
  { valor: 'PRECARGA', etiqueta: 'Precarga sin suministro' },
  { valor: 'ROTURA', etiqueta: 'Rotura' },
  { valor: 'EXTRAVIO', etiqueta: 'Extravío' },
  { valor: 'ROBO', etiqueta: 'Robo' },
];

export const TIPOS_COLEGIADO: OpcionCatalogo<TipoColegiado>[] = [
  { valor: 'MEDICO', etiqueta: 'Dr./Dra.' },
  { valor: 'FARMACEUTICO', etiqueta: 'Farmacéutico/a' },
];

export const TIPOS_DOCUMENTO: OpcionCatalogo<TipoDocumento>[] = [
  { valor: 'DNI', etiqueta: 'DNI' },
  { valor: 'NIE', etiqueta: 'NIE' },
  { valor: 'PASAPORTE', etiqueta: 'Pasaporte' },
  { valor: 'OTROS', etiqueta: 'Otros' },
];

export function etiquetaFarmaco(valor: Farmaco): string {
  return FARMACOS.find((f) => f.valor === valor)?.etiqueta ?? valor;
}

export function etiquetaTipoColegiado(valor: TipoColegiado): string {
  return TIPOS_COLEGIADO.find((t) => t.valor === valor)?.etiqueta ?? valor;
}

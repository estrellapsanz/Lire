import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Letras de control del DNI, en el orden que marca el resto de dividir entre 23. */
const LETRAS_DNI = 'TRWAGMYFPDXBNJZSQVHLCKE';

function letraCorrecta(numero: number): string {
  return LETRAS_DNI[numero % 23];
}

function normalizar(control: AbstractControl): string {
  return (control.value ?? '').toString().trim().toUpperCase();
}

/**
 * Valida un DNI espanol: 8 digitos mas la letra de control correcta.
 * Un valor vacio se da por valido; la obligatoriedad se decide aparte.
 */
export function dniValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valor = normalizar(control);
    if (!valor) {
      return null;
    }
    if (!/^\d{8}[A-Z]$/.test(valor)) {
      return { dni: true };
    }
    return letraCorrecta(Number(valor.slice(0, 8))) === valor[8] ? null : { dni: true };
  };
}

/**
 * Valida un NIE: letra inicial X, Y o Z, 7 digitos y la letra de control.
 * La letra inicial se sustituye por 0, 1 o 2 antes de calcular el resto.
 */
export function nieValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valor = normalizar(control);
    if (!valor) {
      return null;
    }
    if (!/^[XYZ]\d{7}[A-Z]$/.test(valor)) {
      return { nie: true };
    }
    const numero = Number(`${'XYZ'.indexOf(valor[0])}${valor.slice(1, 8)}`);
    return letraCorrecta(numero) === valor[8] ? null : { nie: true };
  };
}

/**
 * Validacion generica de pasaporte: de 6 a 9 caracteres alfanumericos.
 * Los pasaportes extranjeros no siguen un formato unico, asi que solo se
 * comprueba la forma basica.
 */
export function pasaporteValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valor = normalizar(control);
    if (!valor) {
      return null;
    }
    return /^[A-Z0-9]{6,9}$/.test(valor) ? null : { pasaporte: true };
  };
}

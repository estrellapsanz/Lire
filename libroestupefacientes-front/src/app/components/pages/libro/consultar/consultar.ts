import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl } from '@angular/forms';

import { LineaLibro } from '../../../../models/libro.model';
import { FARMACOS, Farmaco, etiquetaFarmaco } from '../../../../models/receta.model';
import { LibroService } from '../../../../services/libro.service';

/**
 * Libro de contabilidad de estupefacientes. El saldo se lleva por farmaco,
 * igual que en el libro de papel, asi que se consulta uno cada vez.
 */
@Component({
  selector: 'app-consultar-libro',
  standalone: false,
  templateUrl: './consultar.html',
  styleUrl: './consultar.scss',
})
export class ConsultarLibro implements OnInit {
  private readonly libroService = inject(LibroService);

  readonly farmacos = FARMACOS;
  readonly farmaco = new FormControl<Farmaco>('FENTANILO', { nonNullable: true });

  readonly columnas = [
    'fecha',
    'referencia',
    'entrada',
    'salida',
    'destinatario',
    'prescriptor',
    'observaciones',
    'saldo',
  ];

  readonly lineas = signal<LineaLibro[]>([]);
  readonly saldoInicial = LibroService.SALDO_INICIAL;

  ngOnInit(): void {
    this.cargar();
    this.farmaco.valueChanges.subscribe(() => this.cargar());
  }

  get etiquetaFarmacoActual(): string {
    return etiquetaFarmaco(this.farmaco.value);
  }

  get saldoActual(): number {
    const lineas = this.lineas();
    return lineas.length ? lineas[lineas.length - 1].saldo : this.saldoInicial;
  }

  private cargar(): void {
    this.lineas.set(this.libroService.lineas(this.farmaco.value));
  }
}

import { AfterViewInit, Component, OnInit, ViewChild, inject } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';

import { Receta, etiquetaFarmaco } from '../../../../models/receta.model';
import { RecetaService } from '../../../../services/receta.service';

/** Columnas por las que se puede filtrar. */
type ColumnaFiltrable = 'fecha' | 'colegiado' | 'farmaco' | 'numeroInforme' | 'equipo' | 'unidad';

/** Listado de recetas firmadas, con filtros, ordenacion y paginacion. */
@Component({
  selector: 'app-recetas-firmadas',
  standalone: false,
  templateUrl: './firmadas.html',
  styleUrl: './firmadas.scss',
})
export class RecetasFirmadas implements OnInit, AfterViewInit {
  private readonly fb = inject(FormBuilder);
  private readonly recetaService = inject(RecetaService);

  @ViewChild(MatSort) private sort!: MatSort;
  @ViewChild(MatPaginator) private paginator!: MatPaginator;

  readonly columnas = [
    'numero',
    'fecha',
    'colegiado',
    'farmaco',
    'numeroInforme',
    'equipo',
    'unidad',
  ];

  private readonly columnasFiltrables: ColumnaFiltrable[] = [
    'fecha',
    'colegiado',
    'farmaco',
    'numeroInforme',
    'equipo',
    'unidad',
  ];

  readonly filtros = this.fb.group({
    fecha: '',
    colegiado: '',
    farmaco: '',
    numeroInforme: '',
    equipo: '',
    unidad: '',
  });

  readonly dataSource = new MatTableDataSource<Receta>([]);

  constructor() {
    this.dataSource.filterPredicate = (receta, filtro) => this.cumpleFiltros(receta, filtro);
    this.dataSource.sortingDataAccessor = (receta, columna) => {
      if (columna === 'fecha') {
        return receta.fecha.getTime();
      }
      if (columna === 'numero') {
        return receta.numero;
      }
      return this.valorColumna(receta, columna as ColumnaFiltrable).toLowerCase();
    };

    this.filtros.valueChanges.subscribe(() => this.aplicarFiltros());
  }

  ngOnInit(): void {
    this.dataSource.data = this.recetaService.firmadas();
    this.aplicarFiltros();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  limpiarFiltros(): void {
    this.filtros.reset({
      fecha: '',
      colegiado: '',
      farmaco: '',
      numeroInforme: '',
      equipo: '',
      unidad: '',
    });
  }

  etiquetaMedicamento(receta: Receta): string {
    return etiquetaFarmaco(receta.farmaco);
  }

  private aplicarFiltros(): void {
    this.dataSource.filter = JSON.stringify(this.filtros.getRawValue());
    this.dataSource.paginator?.firstPage();
  }

  private valorColumna(receta: Receta, columna: ColumnaFiltrable): string {
    switch (columna) {
      case 'fecha':
        return this.formatearFecha(receta.fecha);
      case 'colegiado':
        return receta.colegiadoNombre;
      case 'farmaco':
        return etiquetaFarmaco(receta.farmaco);
      case 'numeroInforme':
        return receta.numeroInforme ?? '';
      case 'equipo':
        return receta.equipo ?? '';
      case 'unidad':
        return receta.unidad ?? '';
    }
  }

  private cumpleFiltros(receta: Receta, filtro: string): boolean {
    const valores = JSON.parse(filtro) as Record<ColumnaFiltrable, string>;
    return this.columnasFiltrables.every((columna) => {
      const buscado = (valores[columna] ?? '').trim().toLowerCase();
      return !buscado || this.valorColumna(receta, columna).toLowerCase().includes(buscado);
    });
  }

  private formatearFecha(fecha: Date): string {
    const dia = String(fecha.getDate()).padStart(2, '0');
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    return `${dia}/${mes}/${fecha.getFullYear()}`;
  }
}

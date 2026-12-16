import { computed, Injectable, signal } from '@angular/core';

import { MenuItem } from '../models/menu-item.model';

export type NavSection = 'recetas' | 'libro';

export interface NavSectionDef {
  id: NavSection;
  label: string;
  icon: string;
}

/**
 * Menus fijos en codigo. Mas adelante se leeran de base de datos,
 * como hace samur-front contra /menus.
 */
@Injectable({ providedIn: 'root' })
export class MenuService {
  activeSection = signal<NavSection>('recetas');

  readonly sections: NavSectionDef[] = [
    { id: 'recetas', label: 'Recetas', icon: 'prescriptions' },
    { id: 'libro', label: 'Libro', icon: 'menu_book' },
  ];

  private readonly sectionItems: Record<NavSection, MenuItem[]> = {
    recetas: [
      { id: 1, label: 'Nueva receta', url: '/recetas/nueva', icon: 'add' },
      { id: 2, label: 'Pendientes firma', url: '/recetas/pendientes-firma', icon: 'draw' },
      { id: 3, label: 'Firmadas', url: '/recetas/firmadas', icon: 'task_alt' },
    ],
    libro: [{ id: 4, label: 'Consultar', url: '/libro/consultar', icon: 'search' }],
  };

  readonly currentItems = computed(() => this.sectionItems[this.activeSection()]);

  setSection(section: NavSection): void {
    this.activeSection.set(section);
  }
}

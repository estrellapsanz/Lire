import { Component, inject } from '@angular/core';

import { MenuService } from '../../../services/menu.service';

@Component({
  selector: 'app-sidenav',
  standalone: false,
  templateUrl: './sidenav.html',
  styleUrl: './sidenav.scss',
})
export class Sidenav {
  readonly menuService = inject(MenuService);
}

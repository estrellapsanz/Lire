import { Component, inject } from '@angular/core';

import { MenuService } from '../../../services/menu.service';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  readonly menuService = inject(MenuService);
}

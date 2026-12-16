import { Component, inject, output } from '@angular/core';

import { environment } from '../../../../environments/environment';
import { LoginService } from '../../../services/login-service';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  logoUrl = environment.logo;
  loginService = inject(LoginService);

  readonly menuToggled = output<void>();

  userName(): string {
    return sessionStorage.getItem('name') ?? '';
  }

  toggleSidenav(): void {
    this.menuToggled.emit();
  }

  desconectar(): void {
    this.loginService.logout();
  }
}

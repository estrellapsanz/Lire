import { BreakpointObserver } from '@angular/cdk/layout';
import { AfterViewInit, Component, DestroyRef, inject, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatSidenav } from '@angular/material/sidenav';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

import { LoginService } from './services/login-service';
import { MenuService, NavSection } from './services/menu.service';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements AfterViewInit {
  @ViewChild('sidenav') sidenav!: MatSidenav;

  readonly menuService = inject(MenuService);
  private loginService = inject(LoginService);
  private breakpoints = inject(BreakpointObserver);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  private isMobile = false;

  drawerView: 'sections' | 'items' = 'sections';

  isLoggedIn(): boolean {
    return this.loginService.identificado();
  }

  activeSectionLabel(): string {
    return (
      this.menuService.sections.find((s) => s.id === this.menuService.activeSection())?.label ?? ''
    );
  }

  selectMobileSection(section: NavSection): void {
    this.menuService.setSection(section);
    this.drawerView = 'items';
  }

  onDrawerClosed(): void {
    this.drawerView = 'sections';
  }

  ngAfterViewInit(): void {
    this.breakpoints
      .observe('(max-width: 959.98px)')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.isMobile = result.matches;
        if (!this.isMobile) {
          this.sidenav.close();
        }
      });

    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        if (this.isMobile) {
          this.sidenav.close();
        }
      });
  }

  desconectar(): void {
    this.sidenav.close();
    this.loginService.logout();
  }

  onMenuToggled(): void {
    // Sin identificar el menu nunca se abre.
    if (this.isMobile && this.isLoggedIn()) {
      this.sidenav.toggle();
    }
  }
}

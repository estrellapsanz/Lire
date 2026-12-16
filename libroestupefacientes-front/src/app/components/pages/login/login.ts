import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { CredencialesDto } from '../../../models/credenciales-dto';
import { LoginService } from '../../../services/login-service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit, OnDestroy {
  loginForm!: FormGroup;
  loginService = inject(LoginService);

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private router: Router,
  ) {
    this.loginForm = this.fb.group({
      shortName: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    // Con la sesion ya iniciada no hay nada que hacer aqui.
    if (this.loginService.identificado()) {
      this.router.navigate(['/inicio']);
      return;
    }
    this.loginService.eventoPost
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.router.navigate(['/inicio']));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  login(): void {
    this.loginService.loading.set(true);
    const credenciales: CredencialesDto = this.loginForm.getRawValue();
    this.loginService.login(credenciales);
  }
}

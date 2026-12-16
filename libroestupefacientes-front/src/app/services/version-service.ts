import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, of } from 'rxjs';

import { environment } from '../../environments/environment';
import { VersionDto } from '../models/version-dto';

/**
 * Version desplegada, que sirve el back en GET /version a partir de la version
 * del pom. Si el back no responde la señal se queda vacia y el pie no muestra
 * version, en lugar de enseñar un numero inventado.
 */
@Injectable({ providedIn: 'root' })
export class VersionService {
  private readonly httpClient = inject(HttpClient);

  readonly version = signal('');

  getVersion(): void {
    this.httpClient
      .get<VersionDto>(environment.apiUrl + '/version')
      .pipe(catchError(() => of(null)))
      .subscribe((dto) => this.version.set(dto?.version ?? ''));
  }
}

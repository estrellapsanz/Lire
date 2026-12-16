import { Component, OnInit, inject } from '@angular/core';

import { VersionService } from '../../../services/version-service';

@Component({
  selector: 'app-footer',
  standalone: false,
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer implements OnInit {
  readonly versionService = inject(VersionService);
  readonly currentYear = new Date().getFullYear();

  ngOnInit(): void {
    this.versionService.getVersion();
  }
}

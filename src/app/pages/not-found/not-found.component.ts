import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="empty-state">
      <span class="empty-mark">?</span>
      <h2>Sayfa bulunamadı</h2>
      <p>İstediğin sayfa mevcut değil.</p>
      <a class="back-link" routerLink="/">Takvime dön</a>
    </div>
  `,
})
export class NotFoundComponent {}

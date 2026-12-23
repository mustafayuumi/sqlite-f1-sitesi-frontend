import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <header class="site-header">
        <a class="brand" routerLink="/" aria-label="F1 Paddock ana sayfa">
          <span class="brand-mark" aria-hidden="true">F1</span>
          <span class="brand-copy">PADDOCK<span>SEASON 2026</span></span>
        </a>
        <nav class="main-nav" aria-label="Ana menü">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Takvim</a>
          <a routerLink="/qualifying" routerLinkActive="active">Sıralama Turları</a>
          <a routerLink="/practice" routerLinkActive="active">Antrenman Turları</a>
          <a routerLink="/drivers" routerLinkActive="active">Pilotlar</a>
          <a routerLink="/teams" routerLinkActive="active">Takımlar</a>
          <a routerLink="/comments" routerLinkActive="active">Sezon Yorumları</a>
        </nav>
        <div class="header-season"><span class="live-dot"></span> 2026 SEZONU</div>
      </header>

      <main id="app" class="page-content" tabindex="-1">
        <router-outlet />
      </main>

      <footer class="site-footer">
        <span>PADDOCK <span class="footer-year">/ 2026</span></span>
        <span>Yarış hafta sonunun her detayı.</span>
      </footer>
    </div>
  `,
})
export class AppComponent {}

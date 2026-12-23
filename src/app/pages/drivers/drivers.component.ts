import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Driver } from '../../models/f1.models';
import { F1ApiService } from '../../services/f1-api.service';
import { SearchToolbarComponent } from '../../components/search-toolbar/search-toolbar.component';
import { SEASON, formatRound, normalizeTr, translateCountry } from '../../utils/formatters';

@Component({
  selector: 'app-drivers',
  standalone: true,
  imports: [RouterLink, SearchToolbarComponent],
  template: `
    @if (loading) {
      <div class="loading-state"><span class="spinner"></span><span>Sezon verileri yükleniyor</span></div>
    } @else if (error) {
      <section class="error-state" role="alert">
        <span class="empty-mark">!</span>
        <h2>Veriler yüklenemedi</h2>
        <p>{{ error }}</p>
        <button class="retry-button" type="button" (click)="load()">Yeniden dene</button>
      </section>
    } @else {
      <section class="hero">
        <div>
          <p class="eyebrow">Grid · {{ season }}</p>
          <h1>Pilotlar<span style="color:var(--red)">.</span></h1>
          <p class="page-intro">Sezonun grid'ini tanı. Her pilotun takımını ve hafta sonu hafta sonu performansını incele.</p>
        </div>
        <div class="hero-count"><strong>{{ formatRound(drivers.length) }}</strong><span>pilot</span></div>
      </section>

      @if (drivers.length) {
        <app-search-toolbar
          placeholder="Pilot ara..."
          label="Pilot ara"
          [count]="filteredDrivers.length"
          [(query)]="searchQuery"
        />

        @if (filteredDrivers.length) {
          <div class="driver-grid">
            @for (driver of filteredDrivers; track driver.id) {
              <a class="driver-card" [routerLink]="['/drivers', driver.id]">
                <div class="driver-media">
                  <div class="driver-avatar">
                    @if (!failedImages.has(driver.id)) {
                      <img
                        [src]="getDriverImage(driver)"
                        [alt]="driver.name"
                        loading="lazy"
                        (error)="onImageError(driver.id)"
                      />
                    } @else {
                      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
                        <circle cx="24" cy="17" r="8.5" stroke="currentColor" stroke-width="2.2" />
                        <path d="M9 40c1.8-7 7.6-11 15-11s13.2 4 15 11" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
                      </svg>
                    }
                  </div>
                  <span class="driver-number">{{ driver.driver_number ?? '—' }}</span>
                </div>
                <div class="driver-info">
                  <h2>{{ driver.name }}</h2>
                  <p>{{ driverSubtitle(driver) }}</p>
                </div>
                <span class="driver-card-arrow" aria-hidden="true">↗</span>
              </a>
            }
          </div>
        } @else {
          <div class="empty-state search-empty">
            <span class="empty-mark">?</span>
            <h2>Sonuç bulunamadı</h2>
            <p>Aramanızla eşleşen pilot bulunamadı.</p>
          </div>
        }
      } @else {
        <div class="empty-state">
          <span class="empty-mark">—</span>
          <h2>Pilot verisi bulunamadı</h2>
          <p>Backend henüz {{ season }} sezonu için pilot listesi sunmuyor.</p>
        </div>
      }
    }
  `,
})
export class DriversComponent implements OnInit {
  private readonly api = inject(F1ApiService);

  readonly season = SEASON;
  readonly formatRound = formatRound;

  drivers: Driver[] = [];
  searchQuery = '';
  loading = true;
  error = '';
  failedImages = new Set<string>();

  get filteredDrivers(): Driver[] {
    const q = normalizeTr(this.searchQuery);
    if (!q) return this.drivers;
    return this.drivers.filter((d) => normalizeTr(d.name).includes(q));
  }

  ngOnInit(): void {
    void this.load();
  }

  async load(): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      this.drivers = await this.api.getDrivers();
    } catch (err) {
      this.error = (err as Error).message || 'Pilot verileri yüklenemedi.';
    } finally {
      this.loading = false;
    }
  }

  getDriverImage(driver: Driver): string {
    return driver.image_url || driver.headshot_url || driver.photo_url || `media/${encodeURIComponent(driver.id)}.png`;
  }

  onImageError(driverId: string): void {
    this.failedImages.add(driverId);
  }

  driverSubtitle(driver: Driver): string {
    return [driver.code, translateCountry(driver.nationality)].filter(Boolean).join(' · ');
  }
}

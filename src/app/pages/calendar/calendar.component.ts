import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GrandPrix } from '../../models/f1.models';
import { ApiError, F1ApiService } from '../../services/f1-api.service';
import { SearchToolbarComponent } from '../../components/search-toolbar/search-toolbar.component';
import {
  SEASON,
  formatDate,
  formatRound,
  getCountryFlagUrl,
  normalizeTr,
  translateCountry,
} from '../../utils/formatters';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [RouterLink, SearchToolbarComponent],
  template: `
    @if (loading) {
      <div class="loading-state"><span class="spinner"></span><span>Sezon verileri yükleniyor</span></div>
    } @else if (error) {
      <section class="error-state" role="alert">
        <span class="empty-mark">!</span>
        <h2>{{ isSeasonNotFound ? '2026 takvim verisi bulunamadı' : 'Veriler yüklenemedi' }}</h2>
        <p>
          @if (isSeasonNotFound) {
            2026 sezon takvimi API'de bulunamadı. Veritabanının içe aktarıldığını
            (<code>python -m scripts.import_2026_data</code>) ve backend'in çalıştığını kontrol edin.
            <code>{{ error }}</code>
          } @else {
            {{ error }}
          }
        </p>
        <button class="retry-button" type="button" (click)="load()">Yeniden dene</button>
      </section>
    } @else {
      <section class="hero">
        <div>
          <p class="eyebrow">Formula 1 · {{ season }}</p>
          <h1>Yarış takvimi<span style="color:var(--red)">.</span></h1>
          <p class="page-intro">Sezonun her durağı, her seansı ve podyuma giden mücadele. Hafta sonunu seç, pistte neler olduğunu keşfet.</p>
        </div>
        <div class="hero-count"><strong>{{ formatRound(races.length) }}</strong><span>Grand Prix</span></div>
      </section>

      <div class="section-heading">
        <h2>{{ season }} sezonu</h2>
        <span class="section-meta">{{ races.length }} YARIŞ HAFTA SONU</span>
      </div>

      @if (races.length) {
        <app-search-toolbar
          placeholder="Grand Prix ara..."
          label="Grand Prix ara"
          [count]="filteredRaces.length"
          [(query)]="searchQuery"
        />

        @if (filteredRaces.length) {
          <div class="race-list">
            @for (race of filteredRaces; track race.id) {
              <a class="race-card" [routerLink]="['/grand-prix', race.id]">
                <div class="race-round"><strong>{{ formatRound(race.round) }}</strong></div>
                @if (getCountryFlagUrl(race.country); as flagUrl) {
                  <img
                    class="race-flag"
                    [src]="flagUrl"
                    [alt]="translateCountry(race.country) + ' bayrağı'"
                    loading="lazy"
                  />
                } @else {
                  <span class="race-flag-placeholder" aria-hidden="true"></span>
                }
                <div>
                  <h2 class="race-name">{{ race.name }}</h2>
                  <p class="race-location">{{ raceLocation(race) }}</p>
                </div>
                <div class="race-date">
                  {{ formatDate(race.start_date) }}
                  <span>{{ race.end_date ? '— ' + formatDate(race.end_date) : 'Yarış hafta sonu' }}</span>
                </div>
                <span class="race-arrow" aria-hidden="true">→</span>
              </a>
            }
          </div>
        } @else {
          <div class="empty-state search-empty">
            <span class="empty-mark">?</span>
            <h2>Sonuç bulunamadı</h2>
            <p>Aramanızla eşleşen Grand Prix bulunamadı.</p>
          </div>
        }
      } @else {
        <div class="empty-state">
          <span class="empty-mark">—</span>
          <h2>Takvimde yarış bulunamadı</h2>
          <p>Backend henüz {{ season }} sezonu için Grand Prix kaydı sunmuyor.</p>
        </div>
      }
    }
  `,
})
export class CalendarComponent implements OnInit {
  private readonly api = inject(F1ApiService);

  readonly season = SEASON;
  readonly formatDate = formatDate;
  readonly formatRound = formatRound;
  readonly translateCountry = translateCountry;
  readonly getCountryFlagUrl = getCountryFlagUrl;

  races: GrandPrix[] = [];
  searchQuery = '';
  loading = true;
  error = '';
  isSeasonNotFound = false;

  get filteredRaces(): GrandPrix[] {
    const q = normalizeTr(this.searchQuery);
    if (!q) return this.races;
    return this.races.filter((race) => {
      const name = normalizeTr(race.name);
      const countryTr = normalizeTr(translateCountry(race.country));
      return name.includes(q) || countryTr.includes(q);
    });
  }

  ngOnInit(): void {
    void this.load();
  }

  async load(): Promise<void> {
    this.loading = true;
    this.error = '';
    this.isSeasonNotFound = false;
    try {
      this.races = await this.api.getGrandPrixList();
    } catch (err) {
      const apiErr = err as ApiError;
      this.isSeasonNotFound = apiErr.status === 404;
      this.error = apiErr.message || 'Bilinmeyen hata oluştu.';
    } finally {
      this.loading = false;
    }
  }

  raceLocation(race: GrandPrix): string {
    return [race.circuit_name, translateCountry(race.country)].filter(Boolean).join(' · ') || 'Konum açıklanmadı';
  }
}

import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  Driver,
  DriverCareerStats,
  DriverResultItem,
} from '../../models/f1.models';
import { F1ApiService } from '../../services/f1-api.service';
import { SEASON, formatRound, getSessionLabel, translateCountry } from '../../utils/formatters';

interface GroupedRace {
  name: string;
  round: number;
  results: DriverResultItem[];
}

@Component({
  selector: 'app-driver-profile',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (loading) {
      <div class="loading-state"><span class="spinner"></span><span>Pilot profili yükleniyor</span></div>
    } @else if (error) {
      <section class="error-state" role="alert">
        <span class="empty-mark">!</span>
        <h2>Veriler yüklenemedi</h2>
        <p>{{ error }}</p>
        <button class="retry-button" type="button" (click)="load()">Yeniden dene</button>
      </section>
    } @else if (driver) {
      <a class="back-link" routerLink="/drivers">← Pilotlara dön</a>

      <section class="profile-top">
        <div class="profile-avatar">
          @if (!imageFailed) {
            <img [src]="driverImage" [alt]="driver.name" loading="lazy" (error)="imageFailed = true" />
          } @else {
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <circle cx="24" cy="17" r="8.5" stroke="currentColor" stroke-width="2.2" />
              <path d="M9 40c1.8-7 7.6-11 15-11s13.2 4 15 11" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
            </svg>
          }
        </div>
        <span class="profile-number">{{ driver.driver_number ?? '—' }}</span>
        <div class="profile-identity">
          <p class="eyebrow">Pilot profili · {{ season }}</p>
          <h1>{{ driver.name }}</h1>
          <p>{{ driverSubtitle }}</p>
        </div>
        <div class="profile-team">
          <span>Sezon takımı</span>
          <strong>{{ latestTeam || 'Veri bekleniyor' }}</strong>
        </div>
      </section>

      <section class="profile-bio">
        <h2>Biyografi</h2>
        <p>{{ biography }}</p>
      </section>

      <section class="profile-stats" aria-label="Kariyer istatistikleri">
        <div class="stat-card">
          <span>Şampiyonluk</span>
          <strong>{{ careerStats ? (careerStats.titles ?? 0) : '—' }}</strong>
        </div>
        <div class="stat-card">
          <span>Podyum</span>
          <strong>{{ careerStats ? (careerStats.podiums ?? 0) : '—' }}</strong>
        </div>
        <div class="stat-card">
          <span>Pole Pozisyonu</span>
          <strong>{{ careerStats ? (careerStats.poles ?? 0) : '—' }}</strong>
        </div>
      </section>

      <div class="section-heading">
        <h2>Çıktığı yarışlar ve sezon sonuçları</h2>
        <span class="section-meta">{{ results.length }} SEANS</span>
      </div>

      @if (groupedRaces.length) {
        @for (race of groupedRaces; track race.round + '-' + race.name) {
          <article class="profile-race">
            <div class="profile-race-heading">
              <span class="profile-race-round">{{ formatRound(race.round) }}</span>
              <h3>{{ race.name }}</h3>
            </div>
            <div class="profile-results">
              @for (item of race.results; track item.session_type + '-' + $index) {
                <div class="profile-result">
                  <span>{{ getSessionLabel(item.session_type) }}</span>
                  <strong>{{ formatResultPosition(item) }}</strong>
                  <em>{{ item.team_name || 'Takım —' }}</em>
                </div>
              }
            </div>
          </article>
        }
      } @else {
        <div class="empty-state">
          <span class="empty-mark">—</span>
          <h2>Henüz sonuç kaydı yok</h2>
          <p>Bu pilot için {{ season }} sezonu antrenman, sıralama veya yarış sonucu bulunmuyor.</p>
        </div>
      }
    }
  `,
})
export class DriverProfileComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(F1ApiService);

  readonly season = SEASON;
  readonly formatRound = formatRound;
  readonly getSessionLabel = getSessionLabel;

  driverId = '';
  driver: Driver | null = null;
  results: DriverResultItem[] = [];
  groupedRaces: GroupedRace[] = [];
  careerStats: DriverCareerStats | null = null;
  latestTeam: string | null = null;
  biography = '';
  imageFailed = false;
  loading = true;
  error = '';

  get driverImage(): string {
    if (!this.driver) return '';
    return this.driver.image_url || this.driver.headshot_url || this.driver.photo_url || `media/${encodeURIComponent(this.driver.id)}.png`;
  }

  get driverSubtitle(): string {
    if (!this.driver) return '';
    return [this.driver.code, translateCountry(this.driver.nationality)].filter(Boolean).join(' · ');
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.driverId = params.get('id') || '';
      void this.load();
    });
  }

  async load(): Promise<void> {
    this.loading = true;
    this.error = '';
    this.imageFailed = false;
    try {
      const [profile, stats] = await Promise.all([
        this.api.getDriverProfile(this.driverId),
        this.api.getDriverCareerStats(this.driverId),
      ]);
      if (!profile.driver) {
        throw new Error('Pilot profilinde driver alanı bulunamadı.');
      }
      this.driver = profile.driver;
      this.careerStats = stats;
      this.results = Array.isArray(profile.results) ? profile.results : [];
      this.latestTeam = this.results.length ? this.results[this.results.length - 1].team_name || null : null;

      const grouped = new Map<string, GroupedRace>();
      for (const item of this.results) {
        const key = String(item.grand_prix_id);
        if (!grouped.has(key)) {
          grouped.set(key, { name: item.grand_prix_name, round: item.round, results: [] });
        }
        grouped.get(key)!.results.push(item);
      }
      this.groupedRaces = [...grouped.values()];
      this.biography = this.buildBiography(this.driver, this.careerStats, this.latestTeam, this.results);
    } catch (err) {
      this.error = (err as Error).message || 'Pilot profili yüklenemedi.';
    } finally {
      this.loading = false;
    }
  }

  formatResultPosition(item: DriverResultItem): string {
    return typeof item.position === 'number' ? `P${item.position}` : item.status || '—';
  }

  private buildBiography(
    driver: Driver,
    careerStats: DriverCareerStats | null,
    latestTeam: string | null,
    results: DriverResultItem[],
  ): string {
    if (driver.biography || driver.bio) {
      return driver.biography || driver.bio || '';
    }
    const gpCount = new Set(results.map((item) => String(item.grand_prix_id))).size;
    const parts: string[] = [];
    const introBits = [driver.name];
    const nationalityTr = translateCountry(driver.nationality);
    if (nationalityTr) introBits.push(`${nationalityTr} uyruklu`);
    introBits.push('Formula 1 pilotudur.');
    parts.push(introBits.join(' '));

    if (driver.id === 'antonelli') {
      parts.push('Tarihin en genç F1 şampiyonudur.');
    }

    const seasonBits: string[] = [];
    if (driver.driver_number !== null && driver.driver_number !== undefined) {
      seasonBits.push(`${driver.driver_number} numara ile`);
    }
    if (latestTeam) {
      seasonBits.push(`${latestTeam} takımı adına`);
    }
    if (seasonBits.length) {
      parts.push(`${SEASON} sezonunda ${seasonBits.join(' ')} piste çıkmaktadır.`);
    }

    if (careerStats) {
      const titles = careerStats.titles ?? 0;
      const podiums = careerStats.podiums ?? 0;
      const poles = careerStats.poles ?? 0;
      if (titles > 0 || podiums > 0 || poles > 0) {
        parts.push(
          `Kariyerinde ${titles} dünya şampiyonluğu, ${podiums} podyum ve ${poles} pole pozisyonu bulunmaktadır.`,
        );
      } else {
        parts.push(
          'Kariyer istatistiklerinde henüz dünya şampiyonluğu, podyum veya pole pozisyonu kaydı bulunmamaktadır.',
        );
      }
    }

    if (gpCount > 0) {
      parts.push(`${SEASON} sezonunda ${gpCount} Grand Prix hafta sonunda toplam ${results.length} seansta yer almıştır.`);
    }

    return parts.join(' ');
  }
}

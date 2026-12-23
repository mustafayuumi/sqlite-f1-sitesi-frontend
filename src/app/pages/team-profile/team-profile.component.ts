import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  Driver,
  Team,
  TeamChampionships,
  TeamHistoryItem,
  TeamManager,
} from '../../models/f1.models';
import { F1ApiService } from '../../services/f1-api.service';
import { SEASON, translateCountry } from '../../utils/formatters';

@Component({
  selector: 'app-team-profile',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (loading) {
      <div class="loading-state"><span class="spinner"></span><span>Takım profili yükleniyor</span></div>
    } @else if (error) {
      <section class="error-state" role="alert">
        <span class="empty-mark">!</span>
        <h2>Veriler yüklenemedi</h2>
        <p>{{ error }}</p>
        <button class="retry-button" type="button" (click)="load()">Yeniden dene</button>
      </section>
    } @else if (team) {
      <a class="back-link" routerLink="/teams">← Takımlara dön</a>

      <section class="profile-top">
        <div class="profile-avatar">
          @if (!imageFailed) {
            <img [src]="teamImage" [alt]="team.name" loading="lazy" (error)="imageFailed = true" />
          } @else {
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect x="8" y="12" width="32" height="24" rx="4" stroke="currentColor" stroke-width="2.2" />
              <path d="M16 24h16M24 18v12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
            </svg>
          }
        </div>
        <div class="profile-identity">
          <p class="eyebrow">Takım profili · {{ season }}</p>
          <h1>{{ team.name }}</h1>
          <p>{{ teamSubtitle }}</p>
        </div>
        <div class="profile-team">
          <span>Merkez</span>
          <strong>{{ team.base || '—' }}</strong>
        </div>
      </section>

      <section class="team-profile-stats" aria-label="Takım istatistikleri">
        <div class="stat-card"><span>Takımlar Şampiyonluğu</span><strong>{{ team.constructors_titles ?? 0 }}</strong></div>
        <div class="stat-card"><span>Pilotlar Şampiyonluğu</span><strong>{{ team.drivers_titles ?? 0 }}</strong></div>
        <div class="stat-card"><span>Galibiyet</span><strong>{{ team.wins ?? 0 }}</strong></div>
        <div class="stat-card"><span>Pole Pozisyonu</span><strong>{{ team.poles ?? 0 }}</strong></div>
      </section>

      <div class="team-section-grid">
        <section class="info-panel">
          <h2>Pilotlar ({{ drivers.length }})</h2>
          <div class="info-list">
            @if (drivers.length) {
              @for (driver of drivers; track driver.id) {
                <a class="info-row" [routerLink]="['/drivers', driver.id]">
                  <div>
                    <strong>{{ driver.name }}</strong>
                    <span>{{ driverSubtitle(driver) }}</span>
                  </div>
                  <span class="mono-tag">#{{ driver.driver_number ?? '—' }}</span>
                </a>
              }
            } @else {
              <p class="page-intro">Pilot kaydı bulunmuyor.</p>
            }
          </div>
        </section>

        <section class="info-panel">
          <h2>Yöneticiler ({{ managers.length }})</h2>
          <div class="info-list">
            @if (managers.length) {
              @for (manager of managers; track (manager.full_name || manager.name || '') + '-' + $index) {
                <div class="info-row">
                  <div>
                    <strong>{{ manager.full_name || manager.name }}</strong>
                    <span>{{ managerSubtitle(manager) }}</span>
                  </div>
                  <span class="mono-tag">{{ manager.active_from ? manager.active_from + ' - Günümüz' : '' }}</span>
                </div>
              }
            } @else {
              <p class="page-intro">Yönetici kaydı bulunmuyor.</p>
            }
          </div>
        </section>
      </div>

      <section class="profile-bio">
        <h2>Takımlar Şampiyonluğu Geçmişi</h2>
        <p>İlk katılım: <strong>{{ team.first_entry ?? '—' }}</strong></p>
        @if (titleYears.length) {
          <div class="title-years">
            @for (year of titleYears; track year) {
              <span class="year-pill">{{ year }}</span>
            }
          </div>
        }
      </section>

      @if (history.length) {
        <section class="result-panel">
          <div class="table-wrap">
            <table class="results-table">
              <thead>
                <tr>
                  <th>Sezon</th>
                  <th>Sıra</th>
                  <th>Puan</th>
                </tr>
              </thead>
              <tbody>
                @for (item of history; track item.year) {
                  <tr>
                    <td class="points">{{ item.year }}</td>
                    <td class="position" [class.top-three]="item.position === 1">
                      {{ item.position_text || item.position || '—' }}
                    </td>
                    <td class="points">{{ item.points ?? '—' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      } @else {
        <div class="empty-state">
          <span class="empty-mark">—</span>
          <h2>Şampiyonluk geçmişi bulunamadı</h2>
          <p>Bu takım için geçmiş sezon sıralaması kaydı bulunmuyor.</p>
        </div>
      }
    }
  `,
})
export class TeamProfileComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(F1ApiService);

  readonly season = SEASON;

  teamId = '';
  team: Team | null = null;
  championships: TeamChampionships | null = null;
  drivers: Driver[] = [];
  managers: TeamManager[] = [];
  history: TeamHistoryItem[] = [];
  titleYears: (string | number)[] = [];
  imageFailed = false;
  loading = true;
  error = '';

  get teamImage(): string {
    if (!this.team) return '';
    return this.team.image_url || this.team.logo_url || `media/${encodeURIComponent(this.team.id)}.png`;
  }

  get teamSubtitle(): string {
    if (!this.team) return '';
    return [this.team.full_name, translateCountry(this.team.country)].filter(Boolean).join(' · ');
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.teamId = params.get('id') || '';
      void this.load();
    });
  }

  async load(): Promise<void> {
    this.loading = true;
    this.error = '';
    this.imageFailed = false;
    try {
      const [team, championships] = await Promise.all([
        this.api.getTeam(this.teamId),
        this.api.getTeamChampionships(this.teamId),
      ]);
      this.team = team;
      this.championships = championships;
      this.drivers = Array.isArray(team.drivers) ? team.drivers : [];
      this.managers = Array.isArray(team.managers) ? team.managers : [];
      this.history = Array.isArray(championships?.history)
        ? championships.history
        : Array.isArray(team.championship_history)
          ? team.championship_history
          : [];
      this.titleYears = Array.isArray(championships?.title_years)
        ? championships.title_years
        : Array.isArray(team.title_years)
          ? team.title_years
          : [];
    } catch (err) {
      this.error = (err as Error).message || 'Takım profili yüklenemedi.';
    } finally {
      this.loading = false;
    }
  }

  driverSubtitle(driver: Driver): string {
    return [driver.code, translateCountry(driver.nationality)].filter(Boolean).join(' · ');
  }

  managerSubtitle(manager: TeamManager): string {
    return [manager.role, translateCountry(manager.nationality)].filter(Boolean).join(' · ');
  }
}

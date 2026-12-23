import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Team } from '../../models/f1.models';
import { F1ApiService } from '../../services/f1-api.service';
import { SearchToolbarComponent } from '../../components/search-toolbar/search-toolbar.component';
import { SEASON, formatRound, normalizeTr, translateCountry } from '../../utils/formatters';

@Component({
  selector: 'app-teams',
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
          <p class="eyebrow">Constructors · {{ season }}</p>
          <h1>Takımlar<span style="color:var(--red)">.</span></h1>
          <p class="page-intro">
            {{ season }} Formula 1 sezonunda mücadele eden takımları, yöneticilerini, pilotlarını ve şampiyonluk geçmişlerini incele.
          </p>
        </div>
        <div class="hero-count"><strong>{{ formatRound(teams.length) }}</strong><span>takım</span></div>
      </section>

      @if (teams.length) {
        <app-search-toolbar
          placeholder="Takım ara..."
          label="Takım ara"
          [count]="filteredTeams.length"
          [(query)]="searchQuery"
        />

        @if (filteredTeams.length) {
          <div class="team-grid">
            @for (team of filteredTeams; track team.id) {
              <a class="team-card" [routerLink]="['/teams', team.id]">
                <div class="team-avatar">
                  @if (!failedImages.has(team.id)) {
                    <img
                      [src]="getTeamImage(team)"
                      [alt]="team.name"
                      loading="lazy"
                      (error)="onImageError(team.id)"
                    />
                  } @else {
                    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
                      <rect x="8" y="12" width="32" height="24" rx="4" stroke="currentColor" stroke-width="2.2" />
                      <path d="M16 24h16M24 18v12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
                    </svg>
                  }
                </div>
                <div class="team-info">
                  <h2>{{ team.name }}</h2>
                  <p class="team-full-name">{{ team.full_name || '' }}</p>
                  <div class="team-meta">
                    <span>{{ translateCountry(team.country) || '—' }}</span>
                    <span>Şampiyonluk: <strong>{{ team.constructors_titles ?? 0 }}</strong></span>
                    <span>Galibiyet: <strong>{{ team.wins ?? 0 }}</strong></span>
                  </div>
                </div>
                <span class="driver-card-arrow" aria-hidden="true">↗</span>
              </a>
            }
          </div>
        } @else {
          <div class="empty-state search-empty">
            <span class="empty-mark">?</span>
            <h2>Sonuç bulunamadı</h2>
            <p>Aramanızla eşleşen takım bulunamadı.</p>
          </div>
        }
      } @else {
        <div class="empty-state">
          <span class="empty-mark">—</span>
          <h2>Takım verisi bulunamadı</h2>
          <p>Backend henüz {{ season }} sezonu için takım listesi sunmuyor.</p>
        </div>
      }
    }
  `,
})
export class TeamsComponent implements OnInit {
  private readonly api = inject(F1ApiService);

  readonly season = SEASON;
  readonly formatRound = formatRound;
  readonly translateCountry = translateCountry;

  teams: Team[] = [];
  searchQuery = '';
  loading = true;
  error = '';
  failedImages = new Set<string>();

  get filteredTeams(): Team[] {
    const q = normalizeTr(this.searchQuery);
    if (!q) return this.teams;
    return this.teams.filter((t) => normalizeTr(t.name).includes(q));
  }

  ngOnInit(): void {
    void this.load();
  }

  async load(): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      this.teams = await this.api.getTeams();
    } catch (err) {
      this.error = (err as Error).message || 'Takım verileri yüklenemedi.';
    } finally {
      this.loading = false;
    }
  }

  getTeamImage(team: Team): string {
    return team.image_url || team.logo_url || `media/${encodeURIComponent(team.id)}.png`;
  }

  onImageError(teamId: string): void {
    this.failedImages.add(teamId);
  }
}

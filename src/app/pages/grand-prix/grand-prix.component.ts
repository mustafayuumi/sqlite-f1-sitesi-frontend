import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { GrandPrix, Session, SessionResult } from '../../models/f1.models';
import { F1ApiService } from '../../services/f1-api.service';
import { ResultsTableComponent } from '../../components/results-table/results-table.component';
import {
  SEASON,
  formatDate,
  formatRound,
  getSessionLabel,
  translateCountry,
} from '../../utils/formatters';

@Component({
  selector: 'app-grand-prix',
  standalone: true,
  imports: [RouterLink, ResultsTableComponent],
  template: `
    @if (loading) {
      <div class="loading-state"><span class="spinner"></span><span>Grand Prix seansları yükleniyor</span></div>
    } @else if (error) {
      <section class="error-state" role="alert">
        <span class="empty-mark">!</span>
        <h2>Veriler yüklenemedi</h2>
        <p>{{ error }}</p>
        <button class="retry-button" type="button" (click)="load()">Yeniden dene</button>
      </section>
    } @else if (race) {
      <a class="back-link" routerLink="/">← Takvime dön</a>
      <section class="detail-hero">
        <p class="eyebrow">Round {{ formatRound(race.round) }} · {{ season }}</p>
        <h1>{{ race.name }}</h1>
        <p class="detail-subtitle">
          {{ subtitle }}
          @if (race.start_date) {
            <span> &nbsp;·&nbsp; {{ formatDate(race.start_date, { day: 'numeric', month: 'long', year: 'numeric' }) }}</span>
          }
        </p>
      </section>

      @if (!sessions.length) {
        <div class="empty-state">
          <span class="empty-mark">—</span>
          <h2>Seans verisi bulunamadı</h2>
          <p>Bu Grand Prix için backend henüz seans kaydı sunmuyor.</p>
        </div>
      } @else {
        <div class="section-heading">
          <h2>Hafta sonu seansları</h2>
          <span class="section-meta">{{ sessions.length }} SEANS</span>
        </div>

        <div class="session-tabs" role="tablist" aria-label="Grand Prix seansları">
          @for (session of sessions; track session.id) {
            <button
              class="session-tab"
              [class.active]="activeSession?.id === session.id"
              type="button"
              role="tab"
              [attr.aria-selected]="activeSession?.id === session.id"
              (click)="selectSession(session)"
            >
              {{ getSessionLabel(session.session_type) }}
            </button>
          }
        </div>

        <section class="result-panel" aria-live="polite">
          @if (resultsLoading) {
            <div class="loading-state"><span class="spinner"></span><span>Seans sonuçları yükleniyor</span></div>
          } @else if (activeSession) {
            <div class="result-panel-heading">
              <h2>{{ getSessionLabel(activeSession.session_type) }}</h2>
              <span>
                {{
                  activeSession.starts_at
                    ? formatDate(activeSession.starts_at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
                    : race.name
                }}
              </span>
            </div>
            <app-results-table [results]="results" />
          }
        </section>
      }
    }
  `,
})
export class GrandPrixComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(F1ApiService);

  readonly season = SEASON;
  readonly formatDate = formatDate;
  readonly formatRound = formatRound;
  readonly getSessionLabel = getSessionLabel;

  grandPrixId = '';
  race: GrandPrix | null = null;
  sessions: Session[] = [];
  activeSession: Session | null = null;
  results: SessionResult[] = [];
  loading = true;
  resultsLoading = false;
  error = '';

  get subtitle(): string {
    if (!this.race) return '';
    return [this.race.circuit_name, translateCountry(this.race.country)].filter(Boolean).join(' · ') || 'Grand Prix';
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.grandPrixId = params.get('id') || '';
      void this.load();
    });
  }

  async load(): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      const [races, sessions] = await Promise.all([
        this.api.getGrandPrixList(),
        this.api.getSessions(this.grandPrixId),
      ]);
      const found = races.find((item) => String(item.id) === this.grandPrixId);
      if (!found) {
        throw new Error(`Bu Grand Prix, ${SEASON} sezon takviminde bulunamadı.`);
      }
      this.race = found;
      this.sessions = sessions;
      if (sessions.length) {
        const requestedSession = this.route.snapshot.queryParamMap.get('session');
        const initial = sessions.find((s) => s.id === requestedSession) || sessions[0];
        await this.selectSession(initial);
      }
    } catch (err) {
      this.error = (err as Error).message || 'Veriler yüklenemedi.';
    } finally {
      this.loading = false;
    }
  }

  async selectSession(session: Session): Promise<void> {
    this.activeSession = session;
    this.resultsLoading = true;
    try {
      this.results = await this.api.getSessionResults(session.id);
    } catch (err) {
      this.error = (err as Error).message || 'Seans sonuçları yüklenemedi.';
    } finally {
      this.resultsLoading = false;
    }
  }
}

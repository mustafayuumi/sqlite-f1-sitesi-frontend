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

interface CategoryConfig {
  eyebrow: string;
  title: string;
  intro: string;
  emptyTitle: string;
  emptyText: string;
  sessionTypes: string[];
  preferredType: string;
}

interface GpBlock {
  race: GrandPrix;
  matching: Session[];
  activeSession: Session;
  results: SessionResult[];
  loading: boolean;
  error: string;
}

const CATEGORY_CONFIGS: Record<'qualifying' | 'practice', CategoryConfig> = {
  qualifying: {
    eyebrow: 'Qualifying',
    title: 'Sıralama turları',
    intro: "Sezonun tüm Grand Prix'lerindeki sıralama ve sprint sıralama seansı sonuçları.",
    emptyTitle: 'Sıralama sonucu bulunamadı',
    emptyText: 'Backend henüz bu sezon için sıralama seansı kaydı sunmuyor.',
    sessionTypes: ['qualifying', 'sprint_qualifying'],
    preferredType: 'qualifying',
  },
  practice: {
    eyebrow: 'Free Practice',
    title: 'Antrenman turları',
    intro: "Sezonun tüm Grand Prix'lerindeki antrenman seansları sıralamaları.",
    emptyTitle: 'Antrenman sonucu bulunamadı',
    emptyText: 'Backend henüz bu sezon için antrenman seansı kaydı sunmuyor.',
    sessionTypes: ['practice_1', 'practice_2', 'practice_3'],
    preferredType: 'practice_1',
  },
};

@Component({
  selector: 'app-session-category',
  standalone: true,
  imports: [RouterLink, ResultsTableComponent],
  template: `
    @if (loading) {
      <div class="loading-state"><span class="spinner"></span><span>{{ config.title }} verileri yükleniyor</span></div>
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
          <p class="eyebrow">{{ config.eyebrow }} · {{ season }}</p>
          <h1>{{ config.title }}<span style="color:var(--red)">.</span></h1>
          <p class="page-intro">{{ config.intro }}</p>
        </div>
        <div class="hero-count"><strong>{{ formatRound(blocks.length) }}</strong><span>Grand Prix</span></div>
      </section>

      @if (blocks.length) {
        <div class="session-group-list">
          @for (block of blocks; track block.race.id) {
            <article class="gp-session-block">
              <header class="gp-session-header">
                <div class="gp-session-title">
                  <span class="gp-session-round">R{{ formatRound(block.race.round) }}</span>
                  <div>
                    <h2>
                      <a class="driver-link" [routerLink]="['/grand-prix', block.race.id]">
                        {{ block.race.name }}
                      </a>
                    </h2>
                    <p>{{ raceSubtitle(block.race) }}</p>
                  </div>
                </div>
                <div class="gp-session-tabs" role="tablist" [attr.aria-label]="block.race.name + ' seansları'">
                  @for (session of block.matching; track session.id) {
                    <button
                      class="session-tab"
                      [class.active]="session.id === block.activeSession.id"
                      type="button"
                      role="tab"
                      [attr.aria-selected]="session.id === block.activeSession.id"
                      (click)="switchSession(block, session)"
                    >
                      {{ getSessionLabel(session.session_type) }}
                    </button>
                  }
                </div>
              </header>
              <div class="gp-session-body">
                @if (block.loading) {
                  <div class="loading-state"><span class="spinner"></span><span>Seans sonuçları yükleniyor</span></div>
                } @else if (block.error) {
                  <div class="empty-state">
                    <span class="empty-mark">!</span>
                    <h2>Sonuçlar yüklenemedi</h2>
                    <p>{{ block.error }}</p>
                  </div>
                } @else {
                  <div class="result-panel-heading">
                    <h2>{{ getSessionLabel(block.activeSession.session_type) }}</h2>
                    <span>
                      {{
                        block.activeSession.starts_at
                          ? formatDate(block.activeSession.starts_at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
                          : block.race.name
                      }}
                    </span>
                  </div>
                  <app-results-table [results]="block.results" />
                }
              </div>
            </article>
          }
        </div>
      } @else {
        <div class="empty-state">
          <span class="empty-mark">—</span>
          <h2>{{ config.emptyTitle }}</h2>
          <p>{{ config.emptyText }}</p>
        </div>
      }
    }
  `,
})
export class SessionCategoryComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(F1ApiService);

  readonly season = SEASON;
  readonly formatDate = formatDate;
  readonly formatRound = formatRound;
  readonly getSessionLabel = getSessionLabel;

  config: CategoryConfig = CATEGORY_CONFIGS.qualifying;
  blocks: GpBlock[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      const category = (data['category'] as 'qualifying' | 'practice') || 'qualifying';
      this.config = CATEGORY_CONFIGS[category];
      void this.load();
    });
  }

  raceSubtitle(race: GrandPrix): string {
    return [race.circuit_name, translateCountry(race.country)].filter(Boolean).join(' · ');
  }

  async load(): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      const races = await this.api.getGrandPrixList();
      const entries = await this.api.mapWithConcurrency(races, 6, async (race): Promise<GpBlock | null> => {
        const sessions = await this.api.getSessions(race.id);
        const matching = sessions.filter((s) => this.config.sessionTypes.includes(s.session_type));
        if (!matching.length) return null;
        const activeSession =
          matching.find((s) => s.session_type === this.config.preferredType) || matching[0];
        const results = await this.api.getSessionResults(activeSession.id);
        return {
          race,
          matching,
          activeSession,
          results,
          loading: false,
          error: '',
        };
      });
      this.blocks = entries.filter((entry): entry is GpBlock => entry !== null);
    } catch (err) {
      this.error = (err as Error).message || 'Veriler yüklenemedi.';
    } finally {
      this.loading = false;
    }
  }

  async switchSession(block: GpBlock, session: Session): Promise<void> {
    block.activeSession = session;
    block.loading = true;
    block.error = '';
    try {
      block.results = await this.api.getSessionResults(session.id);
    } catch (err) {
      block.error = (err as Error).message || 'Sonuçlar yüklenemedi.';
    } finally {
      block.loading = false;
    }
  }
}

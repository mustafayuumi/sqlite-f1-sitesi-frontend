import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SeasonComment } from '../../models/f1.models';
import { F1ApiService } from '../../services/f1-api.service';

@Component({
  selector: 'app-season-comments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-head">
      <div>
        <span class="eyebrow">2026 Sezonu</span>
        <h1 class="page-title">Sezon Yorumları</h1>
        <p class="page-subtitle">
          2026 Formula 1 sezonu hakkındaki düşüncelerinizi, yarış tahminlerinizi ve değerlendirmelerinizi paylaşın.
        </p>
      </div>
    </section>

    <section class="comments-layout">
      <div class="surface-card comment-form-card">
        <h2 class="section-title">Görüşünü Paylaş</h2>
        <form class="comment-form" (ngSubmit)="submitComment()">
          <div class="form-field">
            <label for="display-name">Görünecek Ad</label>
            <input
              id="display-name"
              name="displayName"
              type="text"
              [(ngModel)]="displayName"
              placeholder="Örn. Ayşe Yılmaz"
              maxlength="80"
              [disabled]="submitting()"
              required
            />
          </div>

          <div class="form-field">
            <label for="comment-text">Yorum</label>
            <textarea
              id="comment-text"
              name="commentText"
              rows="4"
              [(ngModel)]="commentText"
              placeholder="2026 sezonu hakkındaki görüşünüzü yazın..."
              maxlength="1000"
              [disabled]="submitting()"
              required
            ></textarea>
          </div>

          <p class="form-feedback form-feedback--error" *ngIf="submitError()">{{ submitError() }}</p>
          <p class="form-feedback form-feedback--success" *ngIf="submitSuccess()">{{ submitSuccess() }}</p>

          <button class="primary-btn" type="submit" [disabled]="submitting()">
            {{ submitting() ? 'Gönderiliyor...' : 'Yorumu Paylaş' }}
          </button>
        </form>
      </div>

      <div class="comments-list-section">
        <div class="comments-list-header">
          <h2 class="section-title">Tüm Yorumlar</h2>
          <span class="comments-count" *ngIf="!loading() && !error()">{{ comments().length }} yorum</span>
        </div>

        <div class="state-box" *ngIf="loading()">
          <p>Yorumlar yükleniyor...</p>
        </div>

        <div class="state-box state-box--error" *ngIf="!loading() && error()">
          <p>{{ error() }}</p>
          <button class="secondary-btn" type="button" (click)="loadComments()">Tekrar Dene</button>
        </div>

        <div class="state-box" *ngIf="!loading() && !error() && comments().length === 0">
          <p>Henüz sezon yorumu yapılmamış. İlk yorumu siz paylaşın!</p>
        </div>

        <div class="comments-list" *ngIf="!loading() && !error() && comments().length > 0">
          <article class="surface-card comment-card" *ngFor="let item of comments()">
            <header class="comment-card-header">
              <strong class="comment-author">{{ item.display_name }}</strong>
              <time class="comment-date" *ngIf="item.created_at" [attr.datetime]="item.created_at">
                {{ formatDate(item.created_at) }}
              </time>
            </header>
            <p class="comment-body">{{ item.comment }}</p>
          </article>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .comments-layout {
        display: grid;
        grid-template-columns: minmax(280px, 380px) 1fr;
        gap: 24px;
        align-items: start;
      }

      .surface-card {
        background: var(--surface, #ffffff);
        border: 1px solid var(--border, #e2e5ea);
        border-radius: 14px;
        padding: 20px;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
      }

      .section-title {
        margin: 0 0 16px;
        font-size: 1.05rem;
        font-weight: 700;
        color: var(--text, #111827);
      }

      .comment-form {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .form-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .form-field label {
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--text-muted, #4b5563);
      }

      .form-field input,
      .form-field textarea {
        width: 100%;
        box-sizing: border-box;
        font-family: inherit;
        font-size: 0.95rem;
        padding: 10px 12px;
        border: 1px solid var(--border, #d1d5db);
        border-radius: 10px;
        background: var(--bg, #f9fafb);
        color: var(--text, #111827);
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }

      .form-field input:focus,
      .form-field textarea:focus {
        outline: none;
        border-color: var(--accent, #e10600);
        box-shadow: 0 0 0 3px rgba(225, 6, 0, 0.12);
        background: #ffffff;
      }

      .form-field textarea {
        resize: vertical;
        min-height: 110px;
      }

      .primary-btn,
      .secondary-btn {
        font-family: inherit;
        font-size: 0.92rem;
        font-weight: 600;
        border-radius: 10px;
        padding: 10px 16px;
        cursor: pointer;
        border: none;
        transition: opacity 0.15s ease, transform 0.1s ease;
      }

      .primary-btn {
        background: var(--accent, #e10600);
        color: #ffffff;
      }

      .primary-btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .secondary-btn {
        background: var(--bg, #f3f4f6);
        color: var(--text, #111827);
        border: 1px solid var(--border, #d1d5db);
      }

      .form-feedback {
        margin: 0;
        font-size: 0.85rem;
        font-weight: 500;
      }

      .form-feedback--error {
        color: #b91c1c;
      }

      .form-feedback--success {
        color: #15803d;
      }

      .comments-list-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 14px;
      }

      .comments-list-header .section-title {
        margin: 0;
      }

      .comments-count {
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--text-muted, #6b7280);
      }

      .comments-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .comment-card-header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 8px;
      }

      .comment-author {
        font-size: 0.98rem;
        font-weight: 700;
        color: var(--text, #111827);
      }

      .comment-date {
        font-size: 0.8rem;
        color: var(--text-muted, #6b7280);
        white-space: nowrap;
      }

      .comment-body {
        margin: 0;
        font-size: 0.95rem;
        line-height: 1.55;
        color: var(--text, #1f2937);
        white-space: pre-wrap;
        word-break: break-word;
      }

      .state-box {
        background: var(--surface, #ffffff);
        border: 1px solid var(--border, #e2e5ea);
        border-radius: 14px;
        padding: 24px;
        text-align: center;
        color: var(--text-muted, #6b7280);
      }

      .state-box--error {
        color: #b91c1c;
      }

      @media (max-width: 860px) {
        .comments-layout {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class SeasonCommentsComponent implements OnInit {
  private readonly api = inject(F1ApiService);

  comments = signal<SeasonComment[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  displayName = '';
  commentText = '';
  submitting = signal(false);
  submitError = signal<string | null>(null);
  submitSuccess = signal<string | null>(null);

  ngOnInit(): void {
    this.loadComments();
  }

  async loadComments(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const data = await this.api.getComments();
      this.comments.set(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Yorumlar yüklenemedi.';
      this.error.set(message);
    } finally {
      this.loading.set(false);
    }
  }

  async submitComment(): Promise<void> {
    const display_name = this.displayName.trim();
    const comment = this.commentText.trim();

    this.submitError.set(null);
    this.submitSuccess.set(null);

    if (!display_name || !comment) {
      this.submitError.set('Lütfen görünecek ad ve yorum alanlarını doldurun.');
      return;
    }

    this.submitting.set(true);
    try {
      const created = await this.api.createComment({ display_name, comment });
      this.comments.update((current) => [created, ...current]);
      this.displayName = '';
      this.commentText = '';
      this.submitSuccess.set('Yorumunuz paylaşıldı.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Yorum gönderilemedi.';
      this.submitError.set(message);
    } finally {
      this.submitting.set(false);
    }
  }

  formatDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return new Intl.DateTimeFormat('tr-TR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  }
}

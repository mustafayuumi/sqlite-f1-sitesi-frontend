import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionResult } from '../../models/f1.models';
import { formatPosition, formatResultDetail } from '../../utils/formatters';

@Component({
  selector: 'app-results-table',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (!results.length) {
      <div class="empty-state">
        <span class="empty-mark">—</span>
        <h2>Sonuç henüz yok</h2>
        <p>Bu seans için sonuç kaydı bulunmuyor.</p>
      </div>
    } @else {
      <div class="table-wrap">
        <table class="results-table">
          <thead>
            <tr>
              <th>Sıra</th>
              <th>Pilot</th>
              <th>Takım</th>
              <th>Süre / Durum</th>
              <th>Puan</th>
            </tr>
          </thead>
          <tbody>
            @for (result of results; track result.driver_id + '-' + $index) {
              <tr>
                <td class="position" [class.top-three]="isTopThree(result.position)">
                  {{ formatPosition(result.position) }}
                </td>
                <td>
                  <a class="driver-link" [routerLink]="['/drivers', result.driver_id]">
                    {{ result.driver_name }}
                  </a>
                  <span class="driver-code">{{ result.driver_code }}</span>
                </td>
                <td class="team-label">{{ result.team_name || '—' }}</td>
                <td class="points">{{ formatResultDetail(result) }}</td>
                <td class="points">{{ result.points ?? '—' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class ResultsTableComponent {
  @Input() results: SessionResult[] = [];

  readonly formatPosition = formatPosition;
  readonly formatResultDetail = formatResultDetail;

  isTopThree(position?: number): boolean {
    return typeof position === 'number' && position <= 3;
  }
}

import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-toolbar',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="search-toolbar">
      <div class="search-input-wrap">
        <span class="search-icon" aria-hidden="true">⌕</span>
        <input
          class="search-input"
          type="search"
          [placeholder]="placeholder"
          [attr.aria-label]="label"
          [ngModel]="query"
          (ngModelChange)="queryChange.emit($event)"
          autocomplete="off"
        />
      </div>
      <button class="search-clear" type="button" (click)="clear()">Temizle</button>
      <span class="search-count" aria-live="polite">{{ count }} sonuç</span>
    </div>
  `,
})
export class SearchToolbarComponent {
  @Input() placeholder = 'Ara...';
  @Input() label = 'Ara';
  @Input() count = 0;
  @Input() query = '';
  @Output() queryChange = new EventEmitter<string>();

  clear(): void {
    this.queryChange.emit('');
  }
}

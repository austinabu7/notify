import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TimeFilter } from '../time-filter/time-filter';
import { NotificationItem } from '../../models/notification-response';

@Component({
  selector: 'app-notification-dropdown',
  standalone: true,
  imports: [CommonModule, TimeFilter],
  templateUrl: './notification-dropdown.html',
  styleUrl: './notification-dropdown.scss'
})
export class NotificationDropdown {

  @Input() notifications: NotificationItem[] = [];
  @Input() lastUpdatedText = '';
  @Input() isRefreshing = false;
  @Input() isFilterActive = false;
  @Input() filterFromTime = '';
  @Input() filterToTime = '';

  @Output() refresh = new EventEmitter<void>();
  @Output() filterApply = new EventEmitter<{ fromTime: string; toTime: string }>();
  @Output() filterClear = new EventEmitter<void>();

  isFilterBoxOpen = false;

  constructor(private router: Router) {}

  onRefreshClick(event: MouseEvent): void {
    event.stopPropagation();
    this.refresh.emit();
  }

  toggleFilterBox(event: MouseEvent): void {
    event.stopPropagation();
    this.isFilterBoxOpen = !this.isFilterBoxOpen;
  }

  onFilterApplied(filter: { fromTime: string; toTime: string }): void {
    this.isFilterBoxOpen = false;
    this.filterApply.emit(filter);
  }

  onFilterCleared(): void {
    this.isFilterBoxOpen = false;
    this.filterClear.emit();
  }

  onNotificationClick(id: string): void {
    if (id) this.router.navigate(['/detail', id]);
  }

  getEventDisplay(eventName: string): { icon: string; css: string; status: string } {
    if (!eventName) return { icon: '●', css: 'default', status: 'event received.' };
    const n = eventName.toUpperCase();
    if ((n.includes('ACTIVATED') && !n.includes('DEACTIVATED')) || n.includes('SESSION_NOTIFICATION'))
      return { icon: '↑', css: 'online', status: 'is online.' };
    if (n.includes('DEACTIVATED') || n.includes('DISCONNECTED'))
      return { icon: '↓', css: 'offline', status: 'is offline.' };
    if (n.includes('ERROR') || n.includes('ALERT') || n.includes('LIMIT'))
      return { icon: '⚠', css: 'warning', status: 'data limit reached.' };
    return { icon: '●', css: 'default', status: 'event received.' };
  }

  timeAgo(dateString: string): string {
    if (!dateString) return '';
    const ms = Date.now() - new Date(dateString).getTime();
    if (ms < 0 || isNaN(ms)) return dateString;
    const s = Math.floor(ms / 1000);
    if (s < 5) return 'Just now';
    if (s < 60) return s + 's ago';
    const m = Math.floor(s / 60);
    if (m < 60) return m + 'm ago';
    const h = Math.floor(m / 60);
    if (h < 24) return h + 'h ago';
    return Math.floor(h / 24) + 'd ago';
  }

  formatDateShort(ds: string): string {
    if (!ds) return '';
    return new Date(ds).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }
}
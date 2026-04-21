import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-time-filter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './time-filter.html',
  styleUrl: './time-filter.scss'
})
export class TimeFilter {

  @Output() apply = new EventEmitter<{ fromTime: string; toTime: string }>();
  @Output() clear = new EventEmitter<void>();

  fromDate = '';
  fromTime = '00:00';
  toDate = '';
  toTime = '23:59';
  activeQuick = '';

  quickOptions = [
    { hours: 1, label: 'Last 1 hr' },
    { hours: 6, label: 'Last 6 hrs' },
    { hours: 24, label: 'Last 24 hrs' },
    { hours: 168, label: 'Last 7 days' },
    { hours: 720, label: 'Last 30 days' }
  ];

  constructor() {
    const today = new Date();
    this.toDate = this.toDateString(today);
    this.fromDate = this.toDateString(new Date(today.getTime() - 7 * 86400000));
  }

  onQuickFilter(hours: number, label: string): void {
    this.activeQuick = label;
    const now = new Date();
    const from = new Date(now.getTime() - hours * 3600000);
    this.fromDate = this.toDateString(from);
    this.fromTime = from.toTimeString().substring(0, 5);
    this.toDate = this.toDateString(now);
    this.toTime = now.toTimeString().substring(0, 5);
  }

  onApply(): void {
    if (!this.fromDate || !this.toDate) { alert('Please select both dates.'); return; }
    const fromStr = `${this.fromDate}T${this.fromTime}`;
    const toStr = `${this.toDate}T${this.toTime}`;
    if (fromStr >= toStr) { alert('From must be before To.'); return; }
    this.apply.emit({ fromTime: fromStr, toTime: toStr });
  }

  onClose(): void { this.clear.emit(); }

  private toDateString(date: Date): string { return date.toISOString().split('T')[0]; }
}
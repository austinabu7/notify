import { Component, OnInit, OnDestroy, HostListener, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationDropdown } from '../notification-dropdown/notification-dropdown';
import { NotificationService } from '../../services/notification.service';
import { SseService, BatchUpdate } from '../../services/sse.service';
import { AuthService } from '../../services/auth.service';
import { NotificationItem } from '../../models/notification-response';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [CommonModule, NotificationDropdown],
  templateUrl: './notification-bell.html',
  styleUrl: './notification-bell.scss'
})
export class NotificationBell implements OnInit, OnDestroy {

  notifications: NotificationItem[] = [];
  unreadCount = 0;
  isDropdownOpen = false;
  lastRefreshTime = Date.now();
  lastUpdatedText = 'Loading...';
  isRefreshing = false;
  isFilterActive = false;
  filterFromTime = '';
  filterToTime = '';

  private timerInterval: any;
  private sseSub: Subscription | null = null;

  constructor(
    private notifService: NotificationService,
    private sseService: SseService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // RESET everything fresh on each init (handles identity switch)
    this.notifications = [];
    this.unreadCount = 0;
    this.isDropdownOpen = false;
    this.isFilterActive = false;
    this.filterFromTime = '';
    this.filterToTime = '';
    this.lastUpdatedText = 'Loading...';

    // Load fresh data for current identity
    setTimeout(() => {
      this.loadNotifications();
    }, 500);

    this.timerInterval = setInterval(() => {
      this.updateTimerText();
      this.cdr.detectChanges();
    }, 10000);

    this.sseSub = this.sseService.batchUpdates$.subscribe((batch: BatchUpdate) => {
      this.handleLiveUpdate(batch);
    });
  }

  ngOnDestroy(): void {
    // CLEAN UP everything when component destroys (on logout/switch)
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.sseSub?.unsubscribe();
    this.sseSub = null;

    // Clear all data
    this.notifications = [];
    this.unreadCount = 0;
    this.isDropdownOpen = false;
  }

  private handleLiveUpdate(batch: BatchUpdate): void {
    if (this.isFilterActive) return;

    if (batch.topEvents && batch.topEvents.length > 0) {
      const newItems: NotificationItem[] = batch.topEvents.map(e => ({
        id: e.id,
        iccid: e.iccid,
        eventName: e.eventName,
        companyName: e.companyName,
        eventTime: e.eventTime,
        unread: true
      }));
      this.notifications = [...newItems, ...this.notifications].slice(0, 200);
    }

    this.unreadCount += batch.newCount;
    this.lastRefreshTime = Date.now();
    this.lastUpdatedText = `✓ ${batch.newCount} new live`;

    setTimeout(() => {
      this.updateTimerText();
      this.cdr.detectChanges();
    }, 5000);

    this.cdr.detectChanges();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.notification-area')) {
      this.isDropdownOpen = false;
    }
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange(): void {
    if (document.visibilityState === 'visible' && !this.isFilterActive) {
      if (Date.now() - this.lastRefreshTime > 30000) {
        this.loadNotifications();
      }
    }
  }

  toggleDropdown(event: MouseEvent): void {
    event.stopPropagation();
    this.isDropdownOpen = !this.isDropdownOpen;
    if (this.isDropdownOpen) this.markAllRead();
  }

  loadNotifications(fromTime?: string, toTime?: string): void {
    const isSuperAdmin = this.authService.isSuperAdmin();
    const sellerId = isSuperAdmin ? undefined : this.authService.getSellerId();
    const accountId = isSuperAdmin ? undefined : this.authService.getAccountId();

    this.notifService.getNotifications(sellerId, accountId, fromTime, toTime)
      .subscribe({
        next: (response) => {
          this.notifications = response.data;
          this.unreadCount = response.unreadCount;
          this.lastRefreshTime = Date.now();
          this.updateTimerText();
          this.cdr.detectChanges();
        },
        error: () => {
          this.lastUpdatedText = '✗ Failed';
          this.cdr.detectChanges();
        }
      });
  }

  onRefresh(): void {
    if (this.isRefreshing) return;
    this.isRefreshing = true;
    this.lastUpdatedText = 'Refreshing...';
    this.cdr.detectChanges();

    const isSuperAdmin = this.authService.isSuperAdmin();
    const sellerId = isSuperAdmin ? undefined : this.authService.getSellerId();
    const accountId = isSuperAdmin ? undefined : this.authService.getAccountId();
    const prevCount = this.notifications.length;

    const load$ = this.isFilterActive
      ? this.notifService.getNotifications(sellerId, accountId, this.filterFromTime, this.filterToTime)
      : this.notifService.getNotifications(sellerId, accountId);

    load$.subscribe({
      next: (response) => {
        this.notifications = response.data;
        this.unreadCount = response.unreadCount;
        this.lastRefreshTime = Date.now();
        const delta = this.notifications.length - prevCount;
        this.lastUpdatedText = delta > 0 ? `✓ ${delta} new event${delta > 1 ? 's' : ''}` : '✓ All caught up';
        this.isRefreshing = false;
        this.cdr.detectChanges();
        setTimeout(() => { this.updateTimerText(); this.cdr.detectChanges(); }, 5000);
      },
      error: () => {
        this.lastUpdatedText = '✗ Failed'; this.isRefreshing = false;
        this.cdr.detectChanges();
      }
    });
  }

  onFilterApply(filter: { fromTime: string; toTime: string }): void {
    this.isFilterActive = true;
    this.filterFromTime = filter.fromTime;
    this.filterToTime = filter.toTime;
    this.lastUpdatedText = 'Filtering...';
    this.cdr.detectChanges();

    const isSuperAdmin = this.authService.isSuperAdmin();
    const sellerId = isSuperAdmin ? undefined : this.authService.getSellerId();
    const accountId = isSuperAdmin ? undefined : this.authService.getAccountId();

    this.notifService.getNotifications(sellerId, accountId, filter.fromTime, filter.toTime)
      .subscribe({
        next: (response) => {
          this.notifications = response.data;
          this.unreadCount = response.unreadCount;
          this.lastRefreshTime = Date.now();
          this.lastUpdatedText = `✓ ${this.notifications.length} events found`;
          this.cdr.detectChanges();
        }
      });
  }

  onFilterClear(): void {
    this.isFilterActive = false;
    this.filterFromTime = '';
    this.filterToTime = '';
    this.onRefresh();
  }

  private markAllRead(): void {
    let latest = '';
    for (const n of this.notifications) {
      if (n.eventTime && n.eventTime > latest) latest = n.eventTime;
    }
    this.notifService.saveLastSeenTime(latest);
    this.notifications.forEach(n => n.unread = false);
    this.unreadCount = 0;
  }

  private updateTimerText(): void {
    const secs = Math.floor((Date.now() - this.lastRefreshTime) / 1000);
    if (secs < 5) this.lastUpdatedText = 'Updated just now';
    else if (secs < 60) this.lastUpdatedText = `Updated ${secs}s ago`;
    else if (secs < 3600) this.lastUpdatedText = `Updated ${Math.floor(secs / 60)}m ago`;
    else this.lastUpdatedText = `Updated ${Math.floor(secs / 3600)}h ago`;
  }
}
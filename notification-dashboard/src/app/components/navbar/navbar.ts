import { 
  Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef 
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationBell } from '../notification-bell/notification-bell';
import { AuthService } from '../../services/auth.service';
import { SseService } from '../../services/sse.service';
import { Subscription, BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, NotificationBell],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush  // ← ADD THIS
})
export class NavbarComponent implements OnInit, OnDestroy {

  // ← CHANGE TO OBSERVABLES
  sellerId$ = new BehaviorSubject<string>('');
  accountId$ = new BehaviorSubject<string>('');
  isSuperAdmin$ = new BehaviorSubject<boolean>(false);
  sseConnected$ = new BehaviorSubject<boolean>(false);

  private sub: Subscription | null = null;
  private sseConnectedSub: Subscription | null = null;

  constructor(
    public authService: AuthService,
    private sseService: SseService,
    private router: Router,
    private cdr: ChangeDetectorRef  // ← ADD THIS
  ) {}

  ngOnInit(): void {
    // ← DEFER INITIALIZATION
    setTimeout(() => {
      this.initializeAuth();
      this.cdr.markForCheck();
    }, 100);
  }

  private initializeAuth(): void {
    // Get current auth state
    const sellerId = this.authService.getSellerId() || 'N/A';
    const accountId = this.authService.getAccountId() || 'N/A';
    const isSuperAdmin = this.authService.isSuperAdmin();

    // Update observables
    this.sellerId$.next(sellerId);
    this.accountId$.next(accountId);
    this.isSuperAdmin$.next(isSuperAdmin);

    console.log('NavBar Init:', { sellerId, accountId, isSuperAdmin });

    // Connect SSE if logged in
    if (this.authService.isLoggedIn()) {
      console.log('Connecting SSE from navbar');
      this.sseService.connect();
    }

    // Listen to SSE connection status
    this.sseConnectedSub = this.sseService.connected$.subscribe(status => {
      console.log('SSE Connection Status:', status);
      this.sseConnected$.next(status);
      this.cdr.markForCheck();
    });
  }

  ngOnDestroy(): void {
    console.log('NavBar Destroy');
    this.sub?.unsubscribe();
    this.sseConnectedSub?.unsubscribe();
    this.sseService.disconnect();
  }

  onLogout(): void {
    console.log('Logging out');
    this.sseService.disconnect();
    this.authService.logout();
    
    // Small delay to ensure cleanup
    setTimeout(() => {
      window.location.href = '/login';
    }, 200);
  }

  // Helper for template
  get isSuperAdmin(): boolean {
    return this.authService.isSuperAdmin();
  }
}
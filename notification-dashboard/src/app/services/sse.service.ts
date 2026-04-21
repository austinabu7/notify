import { Injectable, NgZone } from '@angular/core';
import { AuthService } from './auth.service';
import { Subject } from 'rxjs';

export interface BatchUpdate {
  type: string;
  room: string;
  newCount: number;
  topEvents: Array<{
    id:string,
    iccid: string;
    eventName: string;
    companyName: string;
    eventTime: string;
  }>;
}

@Injectable({ providedIn: 'root' })
export class SseService {

  private eventSource: EventSource | null = null;

  readonly batchUpdates$ = new Subject<BatchUpdate>();
  readonly connected$ = new Subject<boolean>();

  constructor(
    private authService: AuthService,
    private zone: NgZone
  ) { }



  connect(): void {
    this.disconnect();

    const sellerId = this.authService.getSellerId();
    const accountId = this.authService.getAccountId();
    const role = this.authService.getRole();

    // Determine if super admin
    const isSuperAdmin = role?.toUpperCase() === 'SUPER_ADMIN' || role?.toUpperCase() === 'ADMIN';
    
    // Build URL with proper values
    let finalSellerId: string;
    let finalAccountId: string;
    
    if (isSuperAdmin) {
        finalSellerId = 'SUPER_ADMIN';
        finalAccountId = 'SUPER_ADMIN';
    } else {
        finalSellerId = sellerId && sellerId !== 'undefined' ? sellerId : 'NA';
        finalAccountId = accountId && accountId !== 'undefined' ? accountId : 'NA';
    }

    const finalRole = role && role !== 'undefined' ? role : 'COMPANY';

    const url = `/sse/subscribe?sellerId=${encodeURIComponent(finalSellerId)}&accountId=${encodeURIComponent(finalAccountId)}&role=${encodeURIComponent(finalRole)}`;

    console.log('🔌 SSE Connecting:', {
        isSuperAdmin,
        finalSellerId,
        finalAccountId,
        finalRole,
        url
    });

    this.eventSource = new EventSource(url);

    this.eventSource.addEventListener('connected', (event: any) => {
        this.zone.run(() => {
            try {
                const data = JSON.parse(event.data);
                console.log('✅ SSE Connected:', data);
                this.connected$.next(true);
            } catch (e) {
                console.error('❌ Failed to parse connected event:', e);
            }
        });
    });

    this.eventSource.addEventListener('notification', (event: any) => {
        this.zone.run(() => {
            try {
                const data: BatchUpdate = JSON.parse(event.data);
                console.log('📬 SSE Notification received:', {
                    room: data.room,
                    eventCount: data.newCount,
                    topEventsCount: data.topEvents?.length
                });
                this.batchUpdates$.next(data);
            } catch (e) {
                console.error('❌ Failed to parse notification event:', e);
            }
        });
    });

    this.eventSource.addEventListener('heartbeat', () => {
        console.log('❤️ Heartbeat');
    });

    this.eventSource.onerror = () => {
        this.zone.run(() => {
            console.error('❌ SSE Error - attempting reconnect in 5s');
            this.connected$.next(false);
            setTimeout(() => this.connect(), 5000);
        });
    };
}

disconnect(): void {
    if (this.eventSource) {
        console.log('🔌 SSE Disconnecting');
        this.eventSource.close();
        this.eventSource = null;
        this.connected$.next(false);
    }
}
}
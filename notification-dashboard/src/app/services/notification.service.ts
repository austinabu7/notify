import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NotificationResponse } from '../models/notification-response';

@Injectable({ providedIn: 'root' })
export class NotificationService {

  private readonly STORAGE_KEY = 'notif_lastSeenTime';
  

  constructor(private http: HttpClient) {}

  getNotifications(
    sellerId?: string, accountId?: string,
    fromTime?: string, toTime?: string
  ): Observable<NotificationResponse> {
    let params = new HttpParams();
    const lastSeen = this.getLastSeenTime();
    if (lastSeen) params = params.set('lastSeenTime', lastSeen);
    if (sellerId) params = params.set('sellerId', sellerId);
    if (accountId) params = params.set('accountId', accountId);
    if (fromTime) params = params.set('fromTime', fromTime);
    if (toTime) params = params.set('toTime', toTime);
    return this.http.get<NotificationResponse>(`/notifications`, { params });
  }

  getLastSeenTime(): string {
    return localStorage.getItem(this.STORAGE_KEY) || '';
  }

  saveLastSeenTime(time: string): void {
    if (time) localStorage.setItem(this.STORAGE_KEY, time);
  }
}
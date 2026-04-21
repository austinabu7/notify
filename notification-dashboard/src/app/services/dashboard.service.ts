import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DashboardResponse } from '../models/notification-response';
import { NetworkEvent } from '../models/network-event';

@Injectable({ providedIn: 'root' })
export class DashboardService {

  constructor(private http: HttpClient) {}

  getEvents(page: number, sellerId?: string, accountId?: string): Observable<DashboardResponse> {
    let params = new HttpParams().set('page', page.toString());
    if (sellerId) params = params.set('sellerId', sellerId);
    if (accountId) params = params.set('accountId', accountId);
    
    return this.http.get<DashboardResponse>(`/networkevents`, { params }).pipe(
      map(response => ({
        ...response,
        data: response.data.map(event => this.mapEvent(event))
      }))
    );
  }

  getEventById(id: string): Observable<NetworkEvent> {
    return this.http.get<NetworkEvent>(`/networkevents/${id}`).pipe(
      map(event => this.mapEvent(event))
    );
  }

  private mapEvent(raw: any): NetworkEvent {
    return {
      id: raw.id,
      eventName: raw.textk_event_name,
      iccid: raw.textk_iccid,
      sessionId: raw.textk_session_id,
      simId: raw.textk_sim_id,
      groupName: raw.textk_group_name,
      companyName: raw.textk_company_name,
      sellerId: raw.seller_id,
      accountId: raw.account_id,
      multiSim: raw.bool_multi_sim,
      recovery: raw.bool_recovery,
      eventTime: raw.event_time
    };
  }
}
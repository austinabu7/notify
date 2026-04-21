import { NetworkEvent } from './network-event';

export interface NotificationItem {
  id: string;
  iccid: string;
  eventName: string;
  companyName: string;
  eventTime: string;
  unread: boolean;
}

export interface NotificationResponse {
  data: NotificationItem[];
  totalCount: number;
  unreadCount: number;
  filtered: boolean;
}

export interface DashboardResponse {
  data: NetworkEvent[];
  page: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
}
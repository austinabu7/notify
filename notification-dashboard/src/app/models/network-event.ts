export interface NetworkEvent {
  id: string;
  eventName: string;
  iccid: string;
  sessionId: string;
  simId: string;
  groupName: string;
  companyName: string;
  sellerId: string;
  accountId: string;
  multiSim: boolean;
  recovery: boolean;
  eventTime: string;
}
export type TenderStatus = 'NEW' | 'INIT_MT' | 'PUB_MT' | 'OPEN_BID' | 'PUB_KQLCNT' | 'CANCEL_BID';
export type TenderType = 'GOODS' | 'CONSTRUCTION' | 'NON_CONSULTING' | 'CONSULTING';
export type TenderMethod = 'OPEN_BIDDING' | 'COMPETITIVE_QUOTE' | 'DIRECT';

export interface Tender {
  id: string;
  planId: string;
  planCode: string;
  name: string;
  code: string;
  type: TenderType;
  method: TenderMethod;
  estimatedValue: number;
  hsmtIssueDate: string;
  bidOpenDate: string;
  bidDeadline: string;
  contractDuration: number;
  status: TenderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTenderRequest {
  planId: string;
  name: string;
  type: TenderType;
  method: TenderMethod;
  estimatedValue?: number;
  bidDeadline?: string;
  contractDuration?: number;
}

export interface UpdateTenderRequest {
  name: string;
  type: TenderType;
  method: TenderMethod;
  estimatedValue?: number;
  bidDeadline?: string;
  contractDuration?: number;
}

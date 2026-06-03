export type BiddingDocStatus = 'DRAFT' | 'ACTIVE' | 'SUPERSEDED';

export interface BiddingDocFile {
  id: string;
  fileName: string;
  fileSize: number;
  downloadUrl: string;
  uploadedAt: string;
}

export interface BiddingDoc {
  id: string;
  tenderId: string;
  tenderCode: string;
  tenderName: string;
  version: string;
  status: BiddingDocStatus;
  description: string | null;
  technicalRequirements: string | null;
  evaluationCriteria: string | null;
  publishedAt: string | null;
  createdAt: string;
  files: BiddingDocFile[];
}

export interface CreateBiddingDocRequest {
  description?: string;
  technicalRequirements?: string;
  evaluationCriteria?: string;
}

export interface UpdateBiddingDocRequest {
  description?: string;
  technicalRequirements?: string;
  evaluationCriteria?: string;
}

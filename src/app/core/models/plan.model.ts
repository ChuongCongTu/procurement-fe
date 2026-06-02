export type PlanStatus = 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface Plan {
  id: string;
  investorId: string;
  investorName: string;
  name: string;
  code: string;
  totalBudget: number;
  fiscalYear: number;
  description: string;
  status: PlanStatus;
  createdAt: string;
}

export interface CreatePlanRequest {
  name: string;
  totalBudget?: number;
  fiscalYear?: number;
  description?: string;
}

export interface UpdatePlanRequest {
  name: string;
  totalBudget?: number;
  fiscalYear?: number;
  description?: string;
}

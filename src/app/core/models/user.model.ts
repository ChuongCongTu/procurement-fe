export type UserRole = 'ADMIN' | 'INVESTOR' | 'CONTRACTOR';
export type UserStatus = 'ACTIVE' | 'INACTIVE';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  fullName: string;
  taxCode: string;
  address: string;
  phone: string;
  organizationName: string;
  companyName: string;
  representativeName: string;
  createdAt: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  role: 'INVESTOR' | 'CONTRACTOR';
  fullName: string;
  taxCode?: string;
  address?: string;
  phone?: string;
  organizationName?: string;
  companyName?: string;
  representativeName?: string;
}

export interface UpdateUserRequest {
  fullName: string;
  taxCode?: string;
  address?: string;
  phone?: string;
  organizationName?: string;
  companyName?: string;
  representativeName?: string;
}

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  CLIENT = 'CLIENT'
}

export enum SubscriptionTier {
  BASIC = 'BASIC', // $49
  PRO = 'PRO',     // $99
  ENTERPRISE = 'ENTERPRISE' // $199
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tier?: SubscriptionTier;
  avatarUrl?: string;
  password?: string; // Simple mock password
  company?: string;
  phone?: string;
}

export interface Project {
  id: string;
  clientId: string;
  name: string;
  url: string;
  createdAt: string;
  description?: string;
}

export enum BacklinkStatus {
  LIVE = 'Live',
  PENDING = 'Pending',
  REMOVED = 'Removed'
}

export enum PaymentType {
  FREE = 'Free',
  PAID = 'Paid'
}

export interface Backlink {
  id: string;
  projectId: string;
  date: string;
  websiteUrl: string;
  liveUrl: string;
  status: BacklinkStatus;
  type: string;
  category: string;
  da: number;
  country: string;
  priceType: PaymentType;
  priceAmount?: number;
  notes?: string;
}

export interface Opportunity {
  id: string;
  websiteUrl: string;
  da: number;
  type: string;
  category: string;
  country: string;
  priceType: PaymentType;
  priceAmount?: number;
}

export interface Report {
  id: string;
  clientId: string;
  projectId?: string;
  name: string;
  createdDate: string;
  backlinkIds: string[];
  status: 'Draft' | 'Generated';
}

export interface MasterData {
  types: string[];
  categories: string[];
}
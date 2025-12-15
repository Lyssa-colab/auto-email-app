export interface Lead {
  id: string;
  name: string;
  company: string;
  role: string;
  email: string;
  industry: string;
  painPoints: string[];
  status: 'new' | 'contacted' | 'replied' | 'converted';
  matchScore: number; // 0-100
  campaignId?: string;
}

export interface Campaign {
  id: string;
  name: string;
  targetNiche: string;
  strategy: 'outreach' | 'network' | 'launch' | 'newsletter';
  leads: Lead[];
  status: 'draft' | 'active' | 'completed';
  emailsSent: number;
  openRate: number;
  createdAt: Date;
}

export interface GeneratedEmail {
  subject: string;
  body: string;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  CREATE_CAMPAIGN = 'CREATE_CAMPAIGN',
  LEAD_GEN = 'LEAD_GEN',
  CAMPAIGNS = 'CAMPAIGNS',
}
export type UserRole = 'ADMIN' | 'INNOVATOR' | 'MENTOR' | 'INVESTOR' | 'RESEARCHER' | 'TTO_OFFICER' | 'INDUSTRY';

export type InvestorType = 'EQUITY' | 'REVENUE_BASED' | 'STRATEGIC';

export type User = {
  id: string;
  email: string;
  fullName: string;
  registrationNumber?: string;
  role: UserRole;
  investorType?: InvestorType;
  isVerified: boolean;
  isActive: boolean;
};

export type TeamMember = {
  id?: string;
  innovationId: string;
  fullName: string;
  registrationNumber: string;
  phoneNumber: string;
};

export type PrototypeTestStatus = 'PENDING' | 'FAILED' | 'SUCCESS';

export type Innovation = {
  id: string;
  title: string;
  problemStatement?: string;
  proposedSolution?: string;
  description: string;
  sector: string;
  school: string;
  trlLevel: number;
  status: string;
  prototypeTestStatus: PrototypeTestStatus;
  isTeam: boolean;
  innovationScore?: number;
  primaryResearcherId: string;
  mentorId?: string;
  createdAt: string;
  updatedAt: string;
};

export type IPType = 'PATENT' | 'COPYRIGHT' | 'TRADEMARK' | 'NDA';
export type IPStatus = 
  | 'IDF_DRAFT' 
  | 'IDF_SUBMITTED' 
  | 'IDF_APPROVED' 
  | 'READY_FOR_KIPI' 
  | 'SUBMITTED_TO_KIPI' 
  | 'UNDER_EXAMINATION' 
  | 'EXAMINATION_IN_PROGRESS'
  | 'PROVISIONAL_GRANTED' 
  | 'PATENT_GRANTED' 
  | 'PATENT_REJECTED'
  | 'REVISION_REQUIRED';

export type IPDisclosure = {
  id: string;
  innovationId: string;
  ipType: IPType;
  status: IPStatus;
  filingNumber?: string;
  kipiRefNumber?: string;
  provisionalNumber?: string;
  idfData?: any;
  documentUrl?: string;
  submissionDate?: string;
  provisionalPatentNumber?: string;
  patentNumber?: string;
  certificateUrl?: string;
};

export type DealType = 'STARTUP' | 'LICENSE' | 'PARTNERSHIP' | 'INVESTMENT';
export type DealStatus = 'INTEREST' | 'DISCUSSION' | 'NEGOTIATION' | 'AGREEMENT' | 'ACTIVE' | 'CLOSED' | 'APPROVED';

export type Deal = {
  id: string;
  innovationId: string;
  investorId?: string;
  dealType: DealType;
  partnerName: string;
  status: DealStatus;
  equityPercentage?: number;
  revenueShare?: number;
  fundingAmount?: number;
  createdAt: string;
  updatedAt: string;
};

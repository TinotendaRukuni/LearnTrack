
export enum AnalysisStatus {
  IDLE = 'IDLE',
  PREVIEW = 'PREVIEW',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export type PlanType = 'FREE' | 'BASIC' | 'STANDARD' | 'PREMIUM';
export type SchoolType = 'PRIMARY' | 'HIGH_SCHOOL' | 'COLLEGE';
export type UserRole = 'ADMIN' | 'GUEST' | 'SUPER_ADMIN';
export type SubscriptionStatus = 'TRIAL' | 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED';
export type ThemeType = 'LIGHT' | 'DARK';

export type MessageType = 'ANNOUNCEMENT' | 'PAYMENT_REMINDER' | 'SYSTEM_UPDATE';
export type TargetAudience = 'ALL' | 'ACTIVE_ONLY' | 'INACTIVE_ONLY';

// Feature Keys for Permissions
export type FeatureKey = 
  | 'AI_EXTRACTION' 
  | 'ANALYTICS_BASIC' 
  | 'ANALYTICS_ADVANCED' 
  | 'CUSTOM_BRANDING' 
  | 'EXCEL_UPLOAD' 
  | 'MASS_MESSAGING' 
  | 'EXPORT_REPORTS';

// Audit Types
export type AuditAction = 'PAYMENT_APPROVAL' | 'ACCOUNT_ACTIVATION' | 'ACCOUNT_DEACTIVATION' | 'MASS_MESSAGE' | 'SYSTEM_RESET' | 'UPDATE_FEES' | 'REGENERATE_LINK' | 'UPDATE_ID_SETTINGS';

export interface AuditLogEntry {
  id: string;
  timestamp: number;
  adminId: string;
  action: AuditAction;
  targetId?: string; // School ID involved
  details: string;
}

export interface SystemMessage {
  id: string;
  type: MessageType;
  title: string;
  content: string;
  createdAt: number;
  isRead: boolean;
}

export interface AdminProfile {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  schoolId: string;
  role?: UserRole;
}

export interface Session {
  token: string;
  adminId: string;
  schoolId: string;
  role: UserRole;
  expiresAt: number;
}

export interface PaymentRecord {
  id: string;
  date: number;
  plan: PlanType;
  studentCount: number;
  totalAmount: number;
  method: 'ECOCASH' | 'INNBUCKS' | 'NOSTRO';
  proofUrl: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  
  // Audit Trail
  reviewedBy?: string;
  reviewedAt?: number;
  rejectionReason?: string;
}

export interface SchoolProfile {
  id: string;
  name: string;
  type: SchoolType;
  address: string;
  phoneNumber: string;
  
  // Branding
  primaryColor: string;
  backgroundColor?: string;
  theme?: ThemeType;
  logoUrl?: string;
  motto?: string;
  mission?: string;
  vision?: string;
  
  plan: PlanType;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiresAt?: number;
  currency: string;
  paymentHistory?: PaymentRecord[];
  
  // Communication
  notifications?: SystemMessage[];

  // Settings & Features
  expectedTotalFees: number;
  portalAccessCode: string;
  studentIdFormat: 'MANUAL' | 'AUTO_SEQUENTIAL';
  sequenceCounter: number;
}

// Normalized Academic Record (Subject Result)
export interface AcademicRecord {
  id: string; // unique ID for the record (e.g. SUB-001)
  subjectName: string; // e.g. "Mathematics"
  mark: number; // e.g. 85
  gradeSymbol: string; // e.g. "A"
  teacherComment?: string; // e.g. "Excellent grasp of algebra"
}

// Enriched Student Model
export interface Student {
  // Identity
  id: string; // Unique Student ID
  name: string; // Full Name
  profilePicture?: string; // Base64 string
  transcriptUrl?: string; // Base64 string of the uploaded result slip
  guardianName?: string;
  
  // Placement
  gradeLevel: string; // e.g. "Form 4", "Grade 7"
  className: string; // e.g. "4A", "East Wing"
  classPosition?: number; // Rank in class (e.g. 5)

  // Financial
  balance: number; // Fees Outstanding

  // Academics (One-to-Many)
  academicRecords: AcademicRecord[];

  // Meta
  lastUpdated: number;
}

// Extraction Interface (DTO)
export interface ExtractedData {
  students: Array<Partial<Student>>;
}

export interface RegistrationData {
  adminName: string;
  email: string;
  password: string;
  schoolName: string;
  schoolType: SchoolType;
  address: string;
  phone: string;
  color: string;
  motto: string;
  mission: string;
  vision: string;
  logoFile?: File;
}

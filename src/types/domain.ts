export type UserRole = 'superadmin' | 'admin' | 'partner' | 'client' | 'prospect';

export type ProspectClassification =
  | 'nuevo_prospecto'
  | 'prospecto_interesado'
  | 'cliente'
  | 'socio_en_formacion'
  | 'socio_activo';

export type CourseAccess = 'free' | 'members';
export type VideoType = 'youtube' | 'external' | 'pending';
export type KnowledgeAudience = 'all' | 'prospect' | 'client' | 'partner';
export type AutomationEventType =
  | 'welcome_pending'
  | 'info_request'
  | 'module_completed'
  | 'referral_registered'
  | 'inactivity_followup';

export const SUPERADMIN_EMAIL = 'quiricojuanalexander@gmail.com';

export const ROLE_LABELS: Record<UserRole, string> = {
  superadmin: 'Superadministrador',
  admin: 'Administrador',
  partner: 'Socio',
  client: 'Cliente',
  prospect: 'Prospecto',
};

export const CLASSIFICATION_LABELS: Record<ProspectClassification, string> = {
  nuevo_prospecto: 'Nuevo prospecto',
  prospecto_interesado: 'Prospecto interesado',
  cliente: 'Cliente',
  socio_en_formacion: 'Socio en formación',
  socio_activo: 'Socio activo',
};

export const AUDIENCE_LABELS: Record<KnowledgeAudience, string> = {
  all: 'Todos los perfiles',
  prospect: 'Prospectos',
  client: 'Clientes',
  partner: 'Socios',
};

export const FIELD_LIMITS = {
  name: 80,
  displayName: 140,
  email: 160,
  phone: 40,
  location: 80,
  interest: 160,
  notes: 1500,
  title: 200,
  quote: 1200,
  question: 400,
  answer: 3000,
  url: 1000,
} as const;

export interface SiteContent {
  id: string;
  title: string;
  subtitle?: string;
  body: string;
  secondaryBody?: string;
  mediaUrl?: string;
  videoUrl?: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface BrandValue {
  id: string;
  title: string;
  description: string;
  order: number;
  active: boolean;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  name: string;
  shortName?: string;
  category?: string;
  description: string;
  nutritionalInfo?: string;
  ingredients?: string;
  usageInstructions?: string;
  officialPrice?: string;
  commercialNotice?: string;
  imageUrl?: string;
  order: number;
  active: boolean;
  isDemo?: boolean;
  faqs?: ProductFaq[];
}

export interface Testimonial {
  id: string;
  authorName: string;
  role: string;
  location?: string;
  productId?: string;
  quote: string;
  mediaUrl?: string;
  authorized: boolean;
  isDemo: boolean;
  createdAt?: unknown;
}

export interface Course {
  id: string;
  level: number;
  title: string;
  description?: string;
  access: CourseAccess;
  active: boolean;
  order: number;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  videoUrl?: string;
  videoType: VideoType;
  thumbnailUrl?: string;
  duration?: string;
  transcript?: string;
  order: number;
  access: CourseAccess;
  active: boolean;
  isDemo?: boolean;
}

export interface KnowledgeEntry {
  id: string;
  category: string;
  audience: KnowledgeAudience;
  question: string;
  answer: string;
  active: boolean;
  updatedAt?: unknown;
}

export interface UnansweredQuestion {
  id?: string;
  question: string;
  userRole: string;
  status: 'pending' | 'resolved';
  createdAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  classification: ProspectClassification;
  referralCode: string;
  referredByUid?: string;
  referredByCode?: string;
  country?: string;
  city?: string;
  interest?: string;
  active: boolean;
  progressPercent: number;
  completedLessonsCount: number;
  lastLessonId?: string;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  lastActivityAt?: unknown;
}

export interface UserPrivateContact {
  uid: string;
  email: string;
  phone?: string;
  updatedAt?: unknown;
}

export interface ReferralDirectoryEntry {
  code: string;
  ownerUid: string;
  ownerName: string;
  active: boolean;
}

export interface Invitation {
  id?: string;
  referrerUid: string;
  referrerCode: string;
  inviteeUid?: string;
  inviteeName: string;
  classification: ProspectClassification;
  source: string;
  progressPercent: number;
  createdAt?: unknown;
}

export interface UserProgress {
  id?: string;
  uid: string;
  courseId: string;
  lessonId: string;
  completed: boolean;
  updatedAt?: unknown;
}

export interface Lead {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  interest: string;
  referrerCode?: string;
  referrerName?: string;
  category: ProspectClassification;
  source: string;
  notes?: string;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AutomationEvent {
  id?: string;
  eventType: AutomationEventType;
  targetName: string;
  summary: string;
  channel: 'internal' | 'email_pending' | 'whatsapp_pending';
  status: 'queued' | 'pending_provider' | 'reviewed';
  createdAt?: unknown;
}

export interface AdminGrant {
  uid: string;
  displayName: string;
  role: 'admin';
  grantedAt?: unknown;
}

export type AppRoute = 'home' | 'products' | 'academy' | 'assistant' | 'office' | 'admin' | 'invite';

export interface IntegrationStatus {
  geminiConfigured: boolean;
  emailProviderConfigured: boolean;
  whatsappProviderConfigured: boolean;
}

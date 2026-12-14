import { Timestamp } from 'firebase/firestore';

export const PRACTICE_AREAS = [
  'Ceza Hukuku',
  'Aile Hukuku',
  'İş Hukuku',
  'Miras Hukuku',
  'Şirket Danışmanlığı',
  'Gayrimenkul Hukuku',
] as const;

export type PracticeArea = (typeof PRACTICE_AREAS)[number];

export const CASE_STATUSES = [
  'Ön İnceleme',
  'Dilekçe Aşaması',
  'Duruşma Süreci',
  'Bilirkişi / Delil',
  'Karar Aşaması',
  'Tamamlandı',
] as const;

export type CaseStatus = (typeof CASE_STATUSES)[number];

export const CONSULTATION_STATUSES = [
  'Yeni',
  'İncelendi',
  'Randevu Planlandı',
  'Arşivlendi',
] as const;

export type ConsultationStatus = (typeof CONSULTATION_STATUSES)[number];

export const CLIENT_TYPES = ['Bireysel', 'Kurumsal'] as const;
export type ClientType = (typeof CLIENT_TYPES)[number];

export const ADMIN_EMAIL = 'av.edaaldanmaz@gmail.com';

// Validation constants synchronized verbatim with firebase-blueprint.json
export const VALIDATION_RULES = {
  TRACKING_CODE_REGEX: /^[A-Z0-9-]+$/,
  CLIENT_CODE_REGEX: /^[A-Z0-9-]+$/,
  DOC_ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  MAX_NAME_LEN: 120,
  MIN_NAME_LEN: 2,
  MAX_CODE_LEN: 32,
  MIN_CODE_LEN: 4,
  MAX_CLIENT_CODE_LEN: 40,
  MIN_CLIENT_CODE_LEN: 3,
  MAX_PHONE_LEN: 30,
  MIN_PHONE_LEN: 7,
  MAX_EMAIL_LEN: 120,
  MAX_TITLE_LEN: 160,
  MIN_TITLE_LEN: 3,
  MAX_COURT_LEN: 160,
  MIN_COURT_LEN: 2,
  MAX_FILE_NUM_LEN: 60,
  MIN_FILE_NUM_LEN: 2,
  MAX_DATE_LEN: 40,
  MAX_NOTE_LEN: 1500,
  MAX_CLIENT_NOTES_LEN: 1000,
  MAX_MILESTONES: 12,
  MIN_MESSAGE_LEN: 10,
  MAX_MESSAGE_LEN: 1500,
} as const;

export interface ClientRecord {
  id: string;
  fullName: string;
  clientCode: string;
  phone: string;
  email: string;
  clientType: ClientType;
  notes: string;
  ownerUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CaseRecord {
  id: string;
  trackingCode: string;
  clientId: string;
  clientName: string;
  clientInitials: string;
  title: string;
  practiceArea: PracticeArea;
  courtName: string;
  fileNumber: string;
  status: CaseStatus;
  progressPercent: number;
  nextHearingDate: string;
  summaryNote: string;
  milestones: string[];
  ownerUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CaseTrackerPublic {
  trackingCode: string;
  clientInitials: string;
  title: string;
  practiceArea: PracticeArea;
  courtName: string;
  status: CaseStatus;
  progressPercent: number;
  nextHearingDate: string;
  summaryNote: string;
  milestones: string[];
  ownerUid: string;
  updatedAt?: Timestamp | null;
}

export interface ConsultationRecord {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  practiceArea: PracticeArea;
  message: string;
  status: ConsultationStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

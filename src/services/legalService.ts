import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  ADMIN_EMAIL,
  CASE_STATUSES,
  CaseRecord,
  CaseStatus,
  CaseTrackerPublic,
  CLIENT_TYPES,
  ClientRecord,
  ClientType,
  CONSULTATION_STATUSES,
  ConsultationRecord,
  ConsultationStatus,
  PRACTICE_AREAS,
  PracticeArea,
  VALIDATION_RULES,
} from '../types/legal';

function assertAuthorizedAdmin(): string {
  const current = auth.currentUser;
  const hasGoogleProvider = current?.providerData?.some(
    (p) => p.providerId === 'google.com'
  );
  if (
    !current ||
    !current.emailVerified ||
    !hasGoogleProvider ||
    current.email?.toLowerCase() !== ADMIN_EMAIL
  ) {
    throw new Error('Bu işlem yalnızca yetkili avukat hesabı ile gerçekleştirilebilir.');
  }
  return current.uid;
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function computeInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'M. K.';
  if (parts.length === 1) return `${parts[0].charAt(0).toUpperCase()}.`;
  return parts
    .slice(0, 3)
    .map((p) => `${p.charAt(0).toUpperCase()}.`)
    .join(' ');
}

export function normalizeTrackingCode(code: string): string {
  return code
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, VALIDATION_RULES.MAX_CODE_LEN);
}

// Public single-document lookup by tracking code (no list query, zero PII exposed)
export async function lookupCaseTracker(
  rawCode: string
): Promise<CaseTrackerPublic | null> {
  const code = normalizeTrackingCode(rawCode);
  if (
    code.length < VALIDATION_RULES.MIN_CODE_LEN ||
    !VALIDATION_RULES.TRACKING_CODE_REGEX.test(code)
  ) {
    throw new Error(
      'Takip kodu en az 4 karakter olmalı ve yalnızca harf, rakam ve tire (-) içermelidir.'
    );
  }

  const path = `case_trackers/${code}`;
  try {
    const snap = await getDoc(doc(db, 'case_trackers', code));
    if (!snap.exists()) {
      return null;
    }
    return snap.data() as CaseTrackerPublic;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// Public consultation request submission
export async function submitConsultationRequest(input: {
  fullName: string;
  phone: string;
  email: string;
  practiceArea: PracticeArea;
  message: string;
}): Promise<void> {
  const fullName = clampString(input.fullName, VALIDATION_RULES.MAX_NAME_LEN);
  const phone = clampString(input.phone, VALIDATION_RULES.MAX_PHONE_LEN);
  const email = clampString(input.email, VALIDATION_RULES.MAX_EMAIL_LEN);
  const message = clampString(input.message, VALIDATION_RULES.MAX_MESSAGE_LEN);

  if (fullName.length < VALIDATION_RULES.MIN_NAME_LEN) {
    throw new Error('Lütfen adınızı ve soyadınızı en az 2 karakter olarak giriniz.');
  }
  if (phone.length < VALIDATION_RULES.MIN_PHONE_LEN) {
    throw new Error('Lütfen geçerli bir telefon numarası giriniz.');
  }
  if (!PRACTICE_AREAS.includes(input.practiceArea)) {
    throw new Error('Lütfen geçerli bir çalışma alanı seçiniz.');
  }
  if (message.length < VALIDATION_RULES.MIN_MESSAGE_LEN) {
    throw new Error('Lütfen hukuki talebinizi en az 10 karakter ile özetleyiniz.');
  }

  const path = 'consultations';
  try {
    await addDoc(collection(db, path), {
      fullName,
      phone,
      email,
      practiceArea: input.practiceArea,
      message,
      status: 'Yeni',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// Admin: Clients
export async function fetchClients(): Promise<ClientRecord[]> {
  const uid = assertAuthorizedAdmin();
  const path = 'clients';
  try {
    const q = query(
      collection(db, path),
      where('ownerUid', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ClientRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createClient(input: {
  fullName: string;
  clientCode: string;
  phone: string;
  email: string;
  clientType: ClientType;
  notes: string;
}): Promise<string> {
  const uid = assertAuthorizedAdmin();

  const fullName = clampString(input.fullName, VALIDATION_RULES.MAX_NAME_LEN);
  const clientCode = input.clientCode
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, VALIDATION_RULES.MAX_CLIENT_CODE_LEN);
  const phone = clampString(input.phone, VALIDATION_RULES.MAX_PHONE_LEN);
  const email = clampString(input.email, VALIDATION_RULES.MAX_EMAIL_LEN);
  const notes = clampString(input.notes, VALIDATION_RULES.MAX_CLIENT_NOTES_LEN);

  if (fullName.length < VALIDATION_RULES.MIN_NAME_LEN) {
    throw new Error('Müvekkil adı en az 2 karakter olmalıdır.');
  }
  if (
    clientCode.length < VALIDATION_RULES.MIN_CLIENT_CODE_LEN ||
    !VALIDATION_RULES.CLIENT_CODE_REGEX.test(clientCode)
  ) {
    throw new Error('Müvekkil kodu en az 3 karakter ve büyük harf/rakam olmalıdır.');
  }
  if (phone.length < VALIDATION_RULES.MIN_PHONE_LEN) {
    throw new Error('Telefon numarası en az 7 karakter olmalıdır.');
  }
  if (!CLIENT_TYPES.includes(input.clientType)) {
    throw new Error('Geçersiz müvekkil türü.');
  }

  const path = 'clients';
  try {
    const ref = await addDoc(collection(db, path), {
      fullName,
      clientCode,
      phone,
      email,
      clientType: input.clientType,
      notes,
      ownerUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateClient(
  clientId: string,
  input: {
    fullName: string;
    phone: string;
    email: string;
    clientType: ClientType;
    notes: string;
  }
): Promise<void> {
  assertAuthorizedAdmin();

  const fullName = clampString(input.fullName, VALIDATION_RULES.MAX_NAME_LEN);
  const phone = clampString(input.phone, VALIDATION_RULES.MAX_PHONE_LEN);
  const email = clampString(input.email, VALIDATION_RULES.MAX_EMAIL_LEN);
  const notes = clampString(input.notes, VALIDATION_RULES.MAX_CLIENT_NOTES_LEN);

  if (fullName.length < VALIDATION_RULES.MIN_NAME_LEN) {
    throw new Error('Müvekkil adı en az 2 karakter olmalıdır.');
  }
  if (phone.length < VALIDATION_RULES.MIN_PHONE_LEN) {
    throw new Error('Telefon numarası en az 7 karakter olmalıdır.');
  }

  const path = `clients/${clientId}`;
  try {
    await updateDoc(doc(db, 'clients', clientId), {
      fullName,
      phone,
      email,
      clientType: input.clientType,
      notes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteClient(clientId: string): Promise<void> {
  assertAuthorizedAdmin();
  const path = `clients/${clientId}`;
  try {
    await deleteDoc(doc(db, 'clients', clientId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Admin: Cases + Atomic CaseTracker Sync
export async function fetchCases(): Promise<CaseRecord[]> {
  const uid = assertAuthorizedAdmin();
  const path = 'cases';
  try {
    const q = query(
      collection(db, path),
      where('ownerUid', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CaseRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCaseWithTracker(input: {
  trackingCode: string;
  clientId: string;
  clientName: string;
  title: string;
  practiceArea: PracticeArea;
  courtName: string;
  fileNumber: string;
  status: CaseStatus;
  progressPercent: number;
  nextHearingDate: string;
  summaryNote: string;
  milestones: string[];
}): Promise<string> {
  const uid = assertAuthorizedAdmin();

  const trackingCode = normalizeTrackingCode(input.trackingCode);
  const title = clampString(input.title, VALIDATION_RULES.MAX_TITLE_LEN);
  const courtName = clampString(input.courtName, VALIDATION_RULES.MAX_COURT_LEN);
  const fileNumber = clampString(input.fileNumber, VALIDATION_RULES.MAX_FILE_NUM_LEN);
  const nextHearingDate = clampString(input.nextHearingDate, VALIDATION_RULES.MAX_DATE_LEN);
  const summaryNote = clampString(input.summaryNote, VALIDATION_RULES.MAX_NOTE_LEN);
  const clientName = clampString(input.clientName, VALIDATION_RULES.MAX_NAME_LEN);
  const clientInitials = computeInitials(clientName).slice(0, 20);
  const progressPercent = Math.min(100, Math.max(0, Math.round(input.progressPercent)));
  const milestones = input.milestones
    .map((m) => m.trim().slice(0, 240))
    .filter(Boolean)
    .slice(0, VALIDATION_RULES.MAX_MILESTONES);

  if (
    trackingCode.length < VALIDATION_RULES.MIN_CODE_LEN ||
    !VALIDATION_RULES.TRACKING_CODE_REGEX.test(trackingCode)
  ) {
    throw new Error('Takip kodu en az 4 karakter (örn: EA-2026-104) olmalıdır.');
  }
  if (!VALIDATION_RULES.DOC_ID_REGEX.test(input.clientId)) {
    throw new Error('Geçersiz müvekkil referansı.');
  }
  if (title.length < VALIDATION_RULES.MIN_TITLE_LEN) {
    throw new Error('Dava konusu en az 3 karakter olmalıdır.');
  }
  if (!PRACTICE_AREAS.includes(input.practiceArea)) {
    throw new Error('Geçersiz çalışma alanı.');
  }
  if (!CASE_STATUSES.includes(input.status)) {
    throw new Error('Geçersiz dosya aşaması.');
  }

  const caseRef = doc(collection(db, 'cases'));
  const trackerRef = doc(db, 'case_trackers', trackingCode);
  const batch = writeBatch(db);

  batch.set(caseRef, {
    trackingCode,
    clientId: input.clientId,
    clientName,
    clientInitials,
    title,
    practiceArea: input.practiceArea,
    courtName,
    fileNumber,
    status: input.status,
    progressPercent,
    nextHearingDate,
    summaryNote,
    milestones,
    ownerUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(trackerRef, {
    trackingCode,
    clientInitials,
    title,
    practiceArea: input.practiceArea,
    courtName,
    status: input.status,
    progressPercent,
    nextHearingDate,
    summaryNote,
    milestones,
    ownerUid: uid,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return caseRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `cases/${caseRef.id}`);
  }
}

export async function updateCaseWithTracker(
  caseRecord: CaseRecord,
  updates: {
    status: CaseStatus;
    progressPercent: number;
    nextHearingDate: string;
    summaryNote: string;
    milestones: string[];
    courtName: string;
    fileNumber: string;
  }
): Promise<void> {
  assertAuthorizedAdmin();

  const progressPercent = Math.min(100, Math.max(0, Math.round(updates.progressPercent)));
  const nextHearingDate = clampString(updates.nextHearingDate, VALIDATION_RULES.MAX_DATE_LEN);
  const summaryNote = clampString(updates.summaryNote, VALIDATION_RULES.MAX_NOTE_LEN);
  const courtName = clampString(updates.courtName, VALIDATION_RULES.MAX_COURT_LEN);
  const fileNumber = clampString(updates.fileNumber, VALIDATION_RULES.MAX_FILE_NUM_LEN);
  const milestones = updates.milestones
    .map((m) => m.trim().slice(0, 240))
    .filter(Boolean)
    .slice(0, VALIDATION_RULES.MAX_MILESTONES);

  const batch = writeBatch(db);
  const caseRef = doc(db, 'cases', caseRecord.id);
  const trackerRef = doc(db, 'case_trackers', caseRecord.trackingCode);

  batch.update(caseRef, {
    status: updates.status,
    progressPercent,
    nextHearingDate,
    summaryNote,
    milestones,
    courtName,
    fileNumber,
    updatedAt: serverTimestamp(),
  });

  batch.update(trackerRef, {
    status: updates.status,
    progressPercent,
    nextHearingDate,
    summaryNote,
    milestones,
    courtName,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `cases/${caseRecord.id}`);
  }
}

export async function deleteCaseWithTracker(caseRecord: CaseRecord): Promise<void> {
  assertAuthorizedAdmin();
  const batch = writeBatch(db);
  batch.delete(doc(db, 'cases', caseRecord.id));
  batch.delete(doc(db, 'case_trackers', caseRecord.trackingCode));

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cases/${caseRecord.id}`);
  }
}

// Admin: Consultations
export async function fetchConsultations(): Promise<ConsultationRecord[]> {
  assertAuthorizedAdmin();
  const path = 'consultations';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ConsultationRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateConsultationStatus(
  consultationId: string,
  status: ConsultationStatus
): Promise<void> {
  assertAuthorizedAdmin();
  if (!CONSULTATION_STATUSES.includes(status)) {
    throw new Error('Geçersiz talep durumu.');
  }
  const path = `consultations/${consultationId}`;
  try {
    await updateDoc(doc(db, 'consultations', consultationId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteConsultation(consultationId: string): Promise<void> {
  assertAuthorizedAdmin();
  const path = `consultations/${consultationId}`;
  try {
    await deleteDoc(doc(db, 'consultations', consultationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Explicit 1-click sample data seeding for lawyer evaluation (<= 6 records, never auto-runs on mount)
export async function seedSampleLawFirmData(): Promise<void> {
  const uid = assertAuthorizedAdmin();

  // Step 1: Commit clients first so Firestore Rules exists() check passes for cases
  const clientBatch = writeBatch(db);
  const client1Ref = doc(collection(db, 'clients'));
  const client2Ref = doc(collection(db, 'clients'));
  const client3Ref = doc(collection(db, 'clients'));

  clientBatch.set(client1Ref, {
    fullName: 'Ahmet Yılmaz',
    clientCode: 'MUV-2026-01',
    phone: '0532 418 72 90',
    email: 'ahmet.yilmaz@example.com',
    clientType: 'Bireysel',
    notes: 'Bayraklı iş mahkemesi kıdem ve ihbar tazminatı dosyası.',
    ownerUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  clientBatch.set(client2Ref, {
    fullName: 'Ege Lojistik A.Ş.',
    clientCode: 'MUV-2026-02',
    phone: '0232 464 19 80',
    email: 'hukuk@egeloji.example.com',
    clientType: 'Kurumsal',
    notes: 'Aylık düzenli şirket hukuk danışmanlığı ve sözleşme denetimi.',
    ownerUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  clientBatch.set(client3Ref, {
    fullName: 'Selin Demirtaş',
    clientCode: 'MUV-2026-03',
    phone: '0505 319 44 12',
    email: 'selin.demirtas@example.com',
    clientType: 'Bireysel',
    notes: 'Urla taşınmaz ortaklığın giderilmesi ve miras intikali süreci.',
    ownerUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await clientBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'clients');
  }

  // Step 2: Commit cases + public case_trackers
  const caseBatch = writeBatch(db);
  const casesToCreate = [
    {
      trackingCode: 'EA-2026-104',
      clientId: client1Ref.id,
      clientName: 'Ahmet Yılmaz',
      clientInitials: 'A. Y.',
      title: 'İşe İade ve İşçilik Alacakları Davası',
      practiceArea: 'İş Hukuku' as PracticeArea,
      courtName: 'İzmir 7. İş Mahkemesi',
      fileNumber: '2026/312 E.',
      status: 'Bilirkişi / Delil' as CaseStatus,
      progressPercent: 68,
      nextHearingDate: '18.02.2027 · 10:15',
      summaryNote:
        'Bilirkişi hesap raporu dosyaya sunuldu. Rapor incelemesi tamamlandı, beyan dilekçemiz UYAP üzerinden iletildi.',
      milestones: [
        '14.09.2026 | Ön İnceleme | Zorunlu arabuluculuk anlaşamama tutanağı sonrası dava açıldı.',
        '03.11.2026 | Duruşma Süreci | İlk tahkikat duruşması gerçekleşti, tanıklar dinlendi.',
        '04.12.2026 | Bilirkişi / Delil | Hesap bilirkişisi raporu tebliğ edildi, itiraz süresi takip ediliyor.',
      ],
    },
    {
      trackingCode: 'EA-2026-108',
      clientId: client2Ref.id,
      clientName: 'Ege Lojistik A.Ş.',
      clientInitials: 'E. L. A.Ş.',
      title: 'Tedarik Sözleşmesi Revizyonu ve İhtilaf Önleme',
      practiceArea: 'Şirket Danışmanlığı' as PracticeArea,
      courtName: 'Kurumsal Hukuk Danışmanlığı',
      fileNumber: 'DAN-2026/08',
      status: 'Dilekçe Aşaması' as CaseStatus,
      progressPercent: 45,
      nextHearingDate: '22.01.2027 · Değerlendirme',
      summaryNote:
        'Uluslararası taşımacılık çerçeve sözleşmelerindeki cezai şart ve mücbir sebep maddeleri revize ediliyor.',
      milestones: [
        '20.10.2026 | Ön İnceleme | Mevcut 4 ana tedarik sözleşmesi risk analizine alındı.',
        '28.11.2026 | Dilekçe Aşaması | Hukuki görüş raporu ve yeni sözleşme taslağı yönetime sunuldu.',
      ],
    },
    {
      trackingCode: 'EA-2026-112',
      clientId: client3Ref.id,
      clientName: 'Selin Demirtaş',
      clientInitials: 'S. D.',
      title: 'Miras Taksimi ve Tapu İntikal Süreci',
      practiceArea: 'Miras Hukuku' as PracticeArea,
      courtName: 'İzmir 4. Sulh Hukuk Mahkemesi',
      fileNumber: '2026/519 E.',
      status: 'Duruşma Süreci' as CaseStatus,
      progressPercent: 55,
      nextHearingDate: '09.02.2027 · 09:40',
      summaryNote:
        'Veraset ilamı kesinleşti. Urla ve Karşıyaka taşınmazlarının rayiç değer tespiti için keşif günü beklenmektedir.',
      milestones: [
        '05.10.2026 | Ön İnceleme | Mirasçılık belgesi temin edildi ve tapu kayıtları incelendi.',
        '19.11.2026 | Dilekçe Aşaması | Dava dilekçesi ve ihtiyati tedbir talebi sunuldu.',
        '08.12.2026 | Duruşma Süreci | Ön inceleme duruşması tamamlandı, keşif kararı verildi.',
      ],
    },
  ];

  for (const c of casesToCreate) {
    const cRef = doc(collection(db, 'cases'));
    const tRef = doc(db, 'case_trackers', c.trackingCode);

    caseBatch.set(cRef, {
      ...c,
      ownerUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    caseBatch.set(tRef, {
      trackingCode: c.trackingCode,
      clientInitials: c.clientInitials,
      title: c.title,
      practiceArea: c.practiceArea,
      courtName: c.courtName,
      status: c.status,
      progressPercent: c.progressPercent,
      nextHearingDate: c.nextHearingDate,
      summaryNote: c.summaryNote,
      milestones: c.milestones,
      ownerUid: uid,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await caseBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'cases');
  }
}

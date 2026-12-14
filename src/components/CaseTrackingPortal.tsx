import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCopy,
  FileText,
  FolderOpen,
  Inbox,
  Lock,
  LogOut,
  Plus,
  Search,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import {
  createCaseWithTracker,
  createClient,
  deleteCaseWithTracker,
  deleteClient,
  deleteConsultation,
  fetchCases,
  fetchClients,
  fetchConsultations,
  lookupCaseTracker,
  normalizeTrackingCode,
  seedSampleLawFirmData,
  updateCaseWithTracker,
  updateClient,
  updateConsultationStatus,
} from '../services/legalService';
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
} from '../types/legal';

type PortalMode = 'lookup' | 'admin';
type AdminSection = 'cases' | 'clients' | 'consultations';

export const CaseTrackingPortal: React.FC = () => {
  const [mode, setMode] = useState<PortalMode>('lookup');

  // Public case lookup state
  const [trackingQuery, setTrackingQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupNotFound, setLookupNotFound] = useState(false);
  const [trackerResult, setTrackerResult] = useState<CaseTrackerPublic | null>(null);

  // Auth & Admin state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [adminSection, setAdminSection] = useState<AdminSection>('cases');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminSuccess, setAdminSuccess] = useState<string | null>(null);

  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);

  // New Client Form State
  const [showNewClient, setShowNewClient] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientCode, setNewClientCode] = useState('MUV-2026-04');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientType, setNewClientType] = useState<ClientType>('Bireysel');
  const [newClientNotes, setNewClientNotes] = useState('');

  // Edit Client State
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [editClientName, setEditClientName] = useState('');
  const [editClientPhone, setEditClientPhone] = useState('');
  const [editClientEmail, setEditClientEmail] = useState('');
  const [editClientType, setEditClientType] = useState<ClientType>('Bireysel');
  const [editClientNotes, setEditClientNotes] = useState('');

  // New Case Form State
  const [showNewCase, setShowNewCase] = useState(false);
  const [newCaseTrackingCode, setNewCaseTrackingCode] = useState('EA-2026-115');
  const [newCaseClientId, setNewCaseClientId] = useState('');
  const [newCaseTitle, setNewCaseTitle] = useState('');
  const [newCaseArea, setNewCaseArea] = useState<PracticeArea>('Ceza Hukuku');
  const [newCaseCourt, setNewCaseCourt] = useState('');
  const [newCaseFileNum, setNewCaseFileNum] = useState('');
  const [newCaseStatus, setNewCaseStatus] = useState<CaseStatus>('Ön İnceleme');
  const [newCaseProgress, setNewCaseProgress] = useState(20);
  const [newCaseHearing, setNewCaseHearing] = useState('');
  const [newCaseNote, setNewCaseNote] = useState('');

  // Edit Case State
  const [editingCaseId, setEditingCaseId] = useState<string | null>(null);
  const [editCaseStatus, setEditCaseStatus] = useState<CaseStatus>('Ön İnceleme');
  const [editCaseProgress, setEditCaseProgress] = useState(0);
  const [editCaseHearing, setEditCaseHearing] = useState('');
  const [editCaseCourt, setEditCaseCourt] = useState('');
  const [editCaseFileNum, setEditCaseFileNum] = useState('');
  const [editCaseNote, setEditCaseNote] = useState('');
  const [newMilestoneText, setNewMilestoneText] = useState('');

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [caseSearchFilter, setCaseSearchFilter] = useState('');

  const isStrictAuthorizedUser = (candidate: User | null): boolean => {
    if (!candidate) return false;
    const hasGoogleProvider = candidate.providerData.some(
      (p) => p.providerId === 'google.com'
    );
    return Boolean(
      candidate.emailVerified &&
        hasGoogleProvider &&
        candidate.email?.toLowerCase() === ADMIN_EMAIL
    );
  };

  const isAuthorizedAdmin = isStrictAuthorizedUser(user);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && !isStrictAuthorizedUser(currentUser)) {
        void signOut(auth);
        setUser(null);
        setClients([]);
        setCases([]);
        setConsultations([]);
        setAdminError(
          `Güvenlik Politikası: Yalnızca yetkili avukat hesabı (${ADMIN_EMAIL}) ile giriş yapılabilir. Yetkisiz oturum otomatik olarak sonlandırıldı.`
        );
        setAuthReady(true);
        return;
      }
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!authReady || !isAuthorizedAdmin) return;
    setAdminLoading(true);
    setAdminError(null);
    try {
      const [clientsList, casesList, consultationsList] = await Promise.all([
        fetchClients(),
        fetchCases(),
        fetchConsultations(),
      ]);
      setClients(clientsList);
      setCases(casesList);
      setConsultations(consultationsList);
      if (clientsList.length > 0 && !newCaseClientId) {
        setNewCaseClientId(clientsList[0].id);
      }
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : 'Veriler yüklenirken hata oluştu.'
      );
    } finally {
      setAdminLoading(false);
    }
  }, [authReady, isAuthorizedAdmin, newCaseClientId]);

  useEffect(() => {
    if (mode === 'admin' && authReady && isAuthorizedAdmin) {
      void loadAdminData();
    }
  }, [mode, authReady, isAuthorizedAdmin, loadAdminData]);

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupNotFound(false);
    setTrackerResult(null);
    setLookupLoading(true);

    try {
      const res = await lookupCaseTracker(trackingQuery);
      if (!res) {
        setLookupNotFound(true);
      } else {
        setTrackerResult(res);
      }
    } catch (err) {
      setLookupError(
        err instanceof Error ? err.message : 'Sorgulama sırasında bir hata oluştu.'
      );
    } finally {
      setLookupLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAdminError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!isStrictAuthorizedUser(cred.user)) {
        await signOut(auth);
        setAdminError(
          `Güvenlik Politikası: Yalnızca yetkili avukat hesabı (${ADMIN_EMAIL}) ile giriş yapılabilir. Yetkisiz hesap (${cred.user.email || 'bilinmeyen'}) reddedildi.`
        );
      }
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : 'Google ile giriş yapılamadı.'
      );
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setClients([]);
    setCases([]);
    setConsultations([]);
  };

  const handleSeedSamples = async () => {
    setAdminLoading(true);
    setAdminError(null);
    setAdminSuccess(null);
    try {
      await seedSampleLawFirmData();
      await loadAdminData();
      setAdminSuccess(
        '3 örnek müvekkil ve 3 örnek dava dosyası (EA-2026-104, EA-2026-108, EA-2026-112) oluşturuldu.'
      );
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : 'Örnek veriler oluşturulamadı.'
      );
    } finally {
      setAdminLoading(false);
    }
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    setAdminSuccess(null);
    try {
      await createClient({
        fullName: newClientName,
        clientCode: newClientCode,
        phone: newClientPhone,
        email: newClientEmail,
        clientType: newClientType,
        notes: newClientNotes,
      });
      setNewClientName('');
      setNewClientPhone('');
      setNewClientEmail('');
      setNewClientNotes('');
      setShowNewClient(false);
      await loadAdminData();
      setAdminSuccess('Yeni müvekkil kaydı oluşturuldu.');
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Müvekkil eklenemedi.');
    }
  };

  const handleSaveClientEdit = async (clientId: string) => {
    setAdminError(null);
    try {
      await updateClient(clientId, {
        fullName: editClientName,
        phone: editClientPhone,
        email: editClientEmail,
        clientType: editClientType,
        notes: editClientNotes,
      });
      setEditingClientId(null);
      await loadAdminData();
      setAdminSuccess('Müvekkil bilgileri güncellendi.');
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Güncelleme başarısız.');
    }
  };

  const handleRemoveClient = async (clientId: string) => {
    setAdminError(null);
    try {
      await deleteClient(clientId);
      await loadAdminData();
      setAdminSuccess('Müvekkil kaydı silindi.');
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Müvekkil silinemedi.');
    }
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    setAdminSuccess(null);
    const chosenClient = clients.find((c) => c.id === newCaseClientId);
    if (!chosenClient) {
      setAdminError('Lütfen önce kayıtlı bir müvekkil seçiniz.');
      return;
    }

    const todayStr = new Date().toLocaleDateString('tr-TR');
    try {
      await createCaseWithTracker({
        trackingCode: newCaseTrackingCode,
        clientId: chosenClient.id,
        clientName: chosenClient.fullName,
        title: newCaseTitle,
        practiceArea: newCaseArea,
        courtName: newCaseCourt,
        fileNumber: newCaseFileNum,
        status: newCaseStatus,
        progressPercent: newCaseProgress,
        nextHearingDate: newCaseHearing,
        summaryNote: newCaseNote,
        milestones: [`${todayStr} | ${newCaseStatus} | Dosya kaydı oluşturuldu.`],
      });
      setNewCaseTitle('');
      setNewCaseCourt('');
      setNewCaseFileNum('');
      setNewCaseHearing('');
      setNewCaseNote('');
      setShowNewCase(false);
      await loadAdminData();
      setAdminSuccess('Dava dosyası ve müvekkil takip kaydı oluşturuldu.');
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Dava kaydı eklenemedi.');
    }
  };

  const startEditingCase = (c: CaseRecord) => {
    setEditingCaseId(c.id);
    setEditCaseStatus(c.status);
    setEditCaseProgress(c.progressPercent);
    setEditCaseHearing(c.nextHearingDate);
    setEditCaseCourt(c.courtName);
    setEditCaseFileNum(c.fileNumber);
    setEditCaseNote(c.summaryNote);
    setNewMilestoneText('');
  };

  const handleSaveCaseEdit = async (c: CaseRecord) => {
    setAdminError(null);
    const updatedMilestones = [...(c.milestones || [])];
    if (newMilestoneText.trim()) {
      const todayStr = new Date().toLocaleDateString('tr-TR');
      updatedMilestones.push(
        `${todayStr} | ${editCaseStatus} | ${newMilestoneText.trim()}`
      );
    }

    try {
      await updateCaseWithTracker(c, {
        status: editCaseStatus,
        progressPercent: editCaseProgress,
        nextHearingDate: editCaseHearing,
        courtName: editCaseCourt,
        fileNumber: editCaseFileNum,
        summaryNote: editCaseNote,
        milestones: updatedMilestones,
      });
      setEditingCaseId(null);
      await loadAdminData();
      setAdminSuccess(`${c.trackingCode} numaralı dosya güncellendi.`);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Dosya güncellenemedi.');
    }
  };

  const handleRemoveCase = async (c: CaseRecord) => {
    setAdminError(null);
    try {
      await deleteCaseWithTracker(c);
      await loadAdminData();
      setAdminSuccess(`${c.trackingCode} dosyası silindi.`);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Dosya silinemedi.');
    }
  };

  const handleCopyCode = (code: string) => {
    void navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleConsultationStatusChange = async (
    id: string,
    status: ConsultationStatus
  ) => {
    setAdminError(null);
    try {
      await updateConsultationStatus(id, status);
      await loadAdminData();
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : 'Talep durumu güncellenemedi.'
      );
    }
  };

  const handleRemoveConsultation = async (id: string) => {
    setAdminError(null);
    try {
      await deleteConsultation(id);
      await loadAdminData();
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Talep silinemedi.');
    }
  };

  const filteredCases = cases.filter((c) => {
    const q = caseSearchFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      c.trackingCode.toLowerCase().includes(q) ||
      c.clientName.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.practiceArea.toLowerCase().includes(q)
    );
  });

  const activeCaseCount = cases.filter((c) => c.status !== 'Tamamlandı').length;
  const completedCaseCount = cases.filter((c) => c.status === 'Tamamlandı').length;
  const newConsultationsCount = consultations.filter((c) => c.status === 'Yeni').length;

  return (
    <section
      id="dava-takip"
      className="py-20 lg:py-28 bg-white border-y border-[#E2E6EC]"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Section Header + Clean Mode Switch */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#E2E6EC]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#64748B] mb-3">
              Dijital Müvekkil &amp; Dava Takip Sistemi
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#0B192C] tracking-tight text-balance">
              Şeffaf Süreç Yönetimi ve Anlık Dosya Sorgulama
            </h2>
            <p className="text-base text-[#475569] mt-3 leading-relaxed">
              Müvekkillerimiz kendilerine iletilen takip kodu ile davalarının güncel aşamasını ve duruşma tarihlerini görüntüleyebilir; büro yönetim panelimizden tüm dosya ve müvekkil süreçleri tek merkezden yönetilir.
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-[#F1F4F8] border border-[#DCE1E8] rounded-lg self-start lg:self-auto shrink-0"
            role="tablist"
            aria-label="Portal Görünümü"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'lookup'}
              onClick={() => setMode('lookup')}
              className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'lookup'
                  ? 'bg-[#0B192C] text-white'
                  : 'text-[#475569] hover:text-[#0B192C]'
              }`}
            >
              Müvekkil Dosya Sorgula
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'admin'}
              onClick={() => setMode('admin')}
              className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'admin'
                  ? 'bg-[#0B192C] text-white'
                  : 'text-[#475569] hover:text-[#0B192C]'
              }`}
            >
              Avukat Yönetim Paneli
            </button>
          </div>
        </div>

        {/* MODE 1: PUBLIC CLIENT CASE LOOKUP */}
        {mode === 'lookup' && (
          <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-[#F8FAFC] border border-[#DCE1E8] rounded-lg p-6 sm:p-8">
              <h3 className="text-lg font-semibold text-[#0B192C] mb-2">
                Dosya Takip Kodu ile Sorgulama
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed mb-6">
                Kişisel verilerin korunması gereği sorgulama ekranında yalnızca dosya ilerleme durumu ve baş harf bilgisi gösterilir.
              </p>

              <form onSubmit={handleLookupSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="tracking-code-input"
                    className="block text-xs font-medium text-[#334155] mb-1.5"
                  >
                    Takip Kodu
                  </label>
                  <input
                    id="tracking-code-input"
                    type="text"
                    required
                    value={trackingQuery}
                    onChange={(e) =>
                      setTrackingQuery(normalizeTrackingCode(e.target.value))
                    }
                    placeholder="Örn. EA-2026-104"
                    className="w-full px-4 py-2.5 text-sm font-mono uppercase tracking-wider text-[#0B192C] bg-white border border-[#CBD5E1] rounded-md focus:outline-none focus:border-[#0B192C]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0B192C] rounded-md hover:bg-[#132945] disabled:opacity-60 transition-colors whitespace-nowrap"
                >
                  <Search className="w-4 h-4" />
                  {lookupLoading ? 'Sorgulanıyor...' : 'Dosyayı Sorgula'}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#E2E6EC] text-xs text-[#64748B] space-y-1.5">
                <p>Takip kodunuzu bilmiyorsanız veya yeni kayıt açtıysanız avukatınızla iletişime geçebilirsiniz.</p>
                <p className="font-mono text-[#475569]">
                  Örnek kod formatı: EA-2026-104
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              {lookupError && (
                <div
                  role="alert"
                  className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-lg p-5 text-sm"
                >
                  {lookupError}
                </div>
              )}

              {lookupNotFound && (
                <div className="bg-[#F8FAFC] border border-[#DCE1E8] rounded-lg p-8 text-center">
                  <FolderOpen className="w-8 h-8 text-[#64748B] mx-auto mb-3" />
                  <h4 className="text-base font-semibold text-[#0B192C]">
                    Dosya Kaydı Bulunamadı
                  </h4>
                  <p className="text-sm text-[#475569] mt-2 max-w-md mx-auto leading-relaxed">
                    Girdiğiniz takip koduna ait aktif bir dijital kayıt bulunamadı. Kodu büyük harflerle ve tire işaretiyle (örn. EA-2026-104) kontrol ederek tekrar deneyiniz.
                  </p>
                </div>
              )}

              {!trackerResult && !lookupNotFound && !lookupError && (
                <div className="bg-[#F8FAFC] border border-[#DCE1E8] rounded-lg p-8 sm:p-10">
                  <div className="flex items-center gap-3 text-[#0B192C] mb-4">
                    <FileText className="w-5 h-5" />
                    <h4 className="text-lg font-semibold">
                      Dijital Dava Takibinde Neleri Görürsünüz?
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6 text-sm text-[#475569]">
                    <div className="border-t border-[#DCE1E8] pt-4">
                      <p className="font-medium text-[#0B192C] mb-1">
                        Güncel Yargılama Aşaması
                      </p>
                      <p className="leading-relaxed">
                        Ön inceleme, dilekçe teatisi, bilirkişi veya karar aşamasındaki anlık durum.
                      </p>
                    </div>
                    <div className="border-t border-[#DCE1E8] pt-4">
                      <p className="font-medium text-[#0B192C] mb-1">
                        Duruşma &amp; İşlem Takvimi
                      </p>
                      <p className="leading-relaxed">
                        Yaklaşan duruşma günü, saat bilgisi ve keşif veya süre sonu tarihleri.
                      </p>
                    </div>
                    <div className="border-t border-[#DCE1E8] pt-4">
                      <p className="font-medium text-[#0B192C] mb-1">
                        Avukat Değerlendirme Notu
                      </p>
                      <p className="leading-relaxed">
                        Dosyaya sunulan son dilekçe veya bilirkişi raporuna ilişkin sadeleştirilmiş özet.
                      </p>
                    </div>
                    <div className="border-t border-[#DCE1E8] pt-4">
                      <p className="font-medium text-[#0B192C] mb-1">
                        Kronolojik Süreç Geçmişi
                      </p>
                      <p className="leading-relaxed">
                        Davanın başlangıcından bugüne kadar tamamlanan tüm hukuki adımların tarihçesi.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {trackerResult && (
                <div className="bg-white border border-[#CBD5E1] rounded-lg p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E2E6EC]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mb-2">
                        <span className="font-mono font-medium text-[#0B192C]">
                          {trackerResult.trackingCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{trackerResult.practiceArea}</span>
                        <span aria-hidden="true">·</span>
                        <span>Müvekkil: {trackerResult.clientInitials}</span>
                      </div>
                      <h4 className="text-xl font-semibold text-[#0B192C]">
                        {trackerResult.title}
                      </h4>
                      <p className="text-sm text-[#475569] mt-1">
                        {trackerResult.courtName}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-[#CBD5E1] rounded-md bg-[#F8FAFC] text-xs font-medium text-[#0B192C] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0B192C]" />
                      <span>{trackerResult.status}</span>
                    </div>
                  </div>

                  {/* Progress & Next Hearing */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-medium text-[#334155]">
                          Süreç İlerlemesi
                        </span>
                        <span className="font-mono tabular-nums font-medium text-[#0B192C]">
                          %{trackerResult.progressPercent}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#E2E6EC] rounded-sm overflow-hidden">
                        <div
                          className="h-full bg-[#0B192C] transition-all duration-300"
                          style={{ width: `${trackerResult.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 bg-[#F8FAFC] border border-[#E2E6EC] rounded-md px-4 py-3">
                      <Calendar className="w-4 h-4 text-[#0B192C] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs text-[#64748B]">
                          Sonraki Duruşma / İşlem
                        </p>
                        <p className="text-sm font-medium text-[#0B192C] font-mono tabular-nums mt-0.5">
                          {trackerResult.nextHearingDate || 'Belirleniyor'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Lawyer Summary Note */}
                  <div className="bg-[#F8FAFC] border border-[#E2E6EC] rounded-md p-4">
                    <p className="text-xs font-medium text-[#334155] mb-1.5">
                      Avukat Güncelleme Notu
                    </p>
                    <p className="text-sm text-[#1E293B] leading-relaxed">
                      {trackerResult.summaryNote}
                    </p>
                  </div>

                  {/* Milestones */}
                  {trackerResult.milestones && trackerResult.milestones.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-[#334155] mb-3">
                        Süreç Adımları
                      </p>
                      <div className="divide-y divide-[#E2E6EC] border border-[#E2E6EC] rounded-md">
                        {trackerResult.milestones.map((item, idx) => {
                          const [datePart, stagePart, descPart] = item.split(' | ');
                          return (
                            <div
                              key={idx}
                              className="px-4 py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 text-sm"
                            >
                              <span className="font-mono tabular-nums text-xs text-[#64748B] shrink-0 w-24">
                                {datePart}
                              </span>
                              <span className="font-medium text-[#0B192C] shrink-0 w-36">
                                {stagePart || ''}
                              </span>
                              <span className="text-[#475569]">
                                {descPart || item}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* MODE 2: LAWYER MANAGEMENT PANEL */}
        {mode === 'admin' && (
          <div className="pt-10">
            {!authReady ? (
              <div className="py-12 text-center text-sm text-[#64748B]">
                Oturum durumu kontrol ediliyor...
              </div>
            ) : !user ? (
              <div className="max-w-lg mx-auto bg-[#F8FAFC] border border-[#DCE1E8] rounded-lg p-8 text-center">
                <Lock className="w-8 h-8 text-[#0B192C] mx-auto mb-3" />
                <h3 className="text-xl font-semibold text-[#0B192C]">
                  Avukat Yönetim Paneli Girişi
                </h3>
                <p className="text-sm text-[#475569] mt-2 leading-relaxed mb-6">
                  Müvekkil kayıtlarını yönetmek, yeni dava dosyası açmak ve gelen danışmanlık taleplerini incelemek için yetkili Google hesabınızla oturum açın.
                </p>
                {adminError && (
                  <p className="text-xs text-[#991B1B] mb-4">{adminError}</p>
                )}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#0B192C] rounded-md hover:bg-[#132945] transition-colors whitespace-nowrap"
                >
                  Google ile Avukat Girişi
                </button>
              </div>
            ) : !isAuthorizedAdmin ? (
              <div className="max-w-lg mx-auto bg-[#F8FAFC] border border-[#DCE1E8] rounded-lg p-8 text-center">
                <h3 className="text-lg font-semibold text-[#0B192C]">
                  Yetkisiz Hesap
                </h3>
                <p className="text-sm text-[#475569] mt-2 mb-5 leading-relaxed">
                  Giriş yapılan hesap ({user.email}) büro yönetim yetkisine sahip değildir. Lütfen yetkili büro hesabıyla ({ADMIN_EMAIL}) giriş yapınız.
                </p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-[#0B192C] border border-[#CBD5E1] rounded-md hover:bg-white transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-4 h-4" />
                  Çıkış Yap
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Admin Top Bar & KPIs */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E6EC]">
                  <div>
                    <p className="text-xs text-[#64748B]">
                      Yetkili Oturum · {user.email}
                    </p>
                    <h3 className="text-xl font-semibold text-[#0B192C] mt-0.5">
                      EA Hukuk Dijital Büro Yönetimi
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {clients.length === 0 && cases.length === 0 && (
                      <button
                        type="button"
                        onClick={handleSeedSamples}
                        disabled={adminLoading}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#0B192C] bg-[#F1F5F9] border border-[#CBD5E1] rounded-md hover:bg-[#E2E8F0] transition-colors whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Örnek Müvekkil ve Dava Kayıtları Oluştur
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#475569] border border-[#DCE1E8] rounded-md hover:text-[#0B192C] hover:border-[#94A3B8] transition-colors whitespace-nowrap"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Oturumu Kapat
                    </button>
                  </div>
                </div>

                {/* 4 KPI Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-[#F8FAFC] border border-[#E2E6EC] rounded-md p-4">
                    <p className="text-xs text-[#64748B]">Aktif Dava Dosyası</p>
                    <p className="text-2xl font-semibold text-[#0B192C] font-mono tabular-nums mt-1">
                      {activeCaseCount}
                    </p>
                  </div>
                  <div className="bg-[#F8FAFC] border border-[#E2E6EC] rounded-md p-4">
                    <p className="text-xs text-[#64748B]">Tamamlanan Dosya</p>
                    <p className="text-2xl font-semibold text-[#0B192C] font-mono tabular-nums mt-1">
                      {completedCaseCount}
                    </p>
                  </div>
                  <div className="bg-[#F8FAFC] border border-[#E2E6EC] rounded-md p-4">
                    <p className="text-xs text-[#64748B]">Kayıtlı Müvekkil</p>
                    <p className="text-2xl font-semibold text-[#0B192C] font-mono tabular-nums mt-1">
                      {clients.length}
                    </p>
                  </div>
                  <div className="bg-[#F8FAFC] border border-[#E2E6EC] rounded-md p-4">
                    <p className="text-xs text-[#64748B]">Yeni Danışmanlık Talebi</p>
                    <p className="text-2xl font-semibold text-[#0B192C] font-mono tabular-nums mt-1">
                      {newConsultationsCount}
                    </p>
                  </div>
                </div>

                {adminError && (
                  <div
                    role="alert"
                    className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-md px-4 py-3 text-sm"
                  >
                    {adminError}
                  </div>
                )}

                {adminSuccess && (
                  <div className="bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] rounded-md px-4 py-3 text-sm">
                    {adminSuccess}
                  </div>
                )}

                {/* Sub-section Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="inline-flex items-center p-1 bg-[#F1F4F8] border border-[#DCE1E8] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setAdminSection('cases')}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        adminSection === 'cases'
                          ? 'bg-white text-[#0B192C] shadow-xs'
                          : 'text-[#475569] hover:text-[#0B192C]'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Dava Dosyaları ({cases.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminSection('clients')}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        adminSection === 'clients'
                          ? 'bg-white text-[#0B192C] shadow-xs'
                          : 'text-[#475569] hover:text-[#0B192C]'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      Müvekkiller ({clients.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminSection('consultations')}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        adminSection === 'consultations'
                          ? 'bg-white text-[#0B192C] shadow-xs'
                          : 'text-[#475569] hover:text-[#0B192C]'
                      }`}
                    >
                      <Inbox className="w-3.5 h-3.5" />
                      Danışmanlık Talepleri ({consultations.length})
                    </button>
                  </div>

                  {adminSection === 'cases' && (
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={caseSearchFilter}
                        onChange={(e) => setCaseSearchFilter(e.target.value)}
                        placeholder="Dosya, kod veya müvekkil ara..."
                        className="px-3.5 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-md focus:outline-none focus:border-[#0B192C]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewCase((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0B192C] rounded-md hover:bg-[#132945] transition-colors whitespace-nowrap shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Yeni Dava Dosyası
                      </button>
                    </div>
                  )}

                  {adminSection === 'clients' && (
                    <button
                      type="button"
                      onClick={() => setShowNewClient((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0B192C] rounded-md hover:bg-[#132945] transition-colors whitespace-nowrap shrink-0"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Yeni Müvekkil Ekle
                    </button>
                  )}
                </div>

                {/* ADMIN SUB-SECTION: CASES */}
                {adminSection === 'cases' && (
                  <div className="space-y-6">
                    {showNewCase && (
                      <form
                        onSubmit={handleCreateCase}
                        className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-6 space-y-4"
                      >
                        <h4 className="text-base font-semibold text-[#0B192C]">
                          Yeni Dava Dosyası ve Müvekkil Takip Kaydı
                        </h4>
                        {clients.length === 0 ? (
                          <p className="text-sm text-[#991B1B]">
                            Dava dosyası açabilmek için önce &ldquo;Müvekkiller&rdquo; sekmesinden bir müvekkil kaydı oluşturmalısınız.
                          </p>
                        ) : (
                          <>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              <div>
                                <label className="block text-xs font-medium text-[#334155] mb-1">
                                  Takip Kodu *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={newCaseTrackingCode}
                                  onChange={(e) =>
                                    setNewCaseTrackingCode(
                                      normalizeTrackingCode(e.target.value)
                                    )
                                  }
                                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-md"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-[#334155] mb-1">
                                  Müvekkil *
                                </label>
                                <select
                                  value={newCaseClientId}
                                  onChange={(e) => setNewCaseClientId(e.target.value)}
                                  className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                                >
                                  {clients.map((cl) => (
                                    <option key={cl.id} value={cl.id}>
                                      {cl.fullName} ({cl.clientCode})
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-[#334155] mb-1">
                                  Çalışma Alanı *
                                </label>
                                <select
                                  value={newCaseArea}
                                  onChange={(e) =>
                                    setNewCaseArea(e.target.value as PracticeArea)
                                  }
                                  className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                                >
                                  {PRACTICE_AREAS.map((area) => (
                                    <option key={area} value={area}>
                                      {area}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              <div>
                                <label className="block text-xs font-medium text-[#334155] mb-1">
                                  Dosya Konusu *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={newCaseTitle}
                                  onChange={(e) => setNewCaseTitle(e.target.value)}
                                  placeholder="Örn. Tapu İptali ve Tescil Davası"
                                  className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-[#334155] mb-1">
                                  Mahkeme / Merci *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={newCaseCourt}
                                  onChange={(e) => setNewCaseCourt(e.target.value)}
                                  placeholder="İzmir 3. Asliye Hukuk Mahkemesi"
                                  className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-[#334155] mb-1">
                                  Esas / Dosya No *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={newCaseFileNum}
                                  onChange={(e) => setNewCaseFileNum(e.target.value)}
                                  placeholder="2026/418 E."
                                  className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              <div>
                                <label className="block text-xs font-medium text-[#334155] mb-1">
                                  Güncel Aşama
                                </label>
                                <select
                                  value={newCaseStatus}
                                  onChange={(e) =>
                                    setNewCaseStatus(e.target.value as CaseStatus)
                                  }
                                  className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                                >
                                  {CASE_STATUSES.map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-[#334155] mb-1">
                                  İlerleme Yüzdesi (%{newCaseProgress})
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={newCaseProgress}
                                  onChange={(e) =>
                                    setNewCaseProgress(Number(e.target.value))
                                  }
                                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-md"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-[#334155] mb-1">
                                  Sonraki Duruşma / İşlem Tarihi
                                </label>
                                <input
                                  type="text"
                                  value={newCaseHearing}
                                  onChange={(e) => setNewCaseHearing(e.target.value)}
                                  placeholder="15.03.2027 · 10:30"
                                  className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#334155] mb-1">
                                Müvekkile Yansıtılan Özet Not
                              </label>
                              <textarea
                                rows={2}
                                value={newCaseNote}
                                onChange={(e) => setNewCaseNote(e.target.value)}
                                placeholder="Süreç hakkında müvekkilin göreceği kısa bilgilendirme..."
                                className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                              />
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                type="submit"
                                className="px-5 py-2 text-xs font-medium text-white bg-[#0B192C] rounded-md hover:bg-[#132945] transition-colors whitespace-nowrap"
                              >
                                Dosyayı Kaydet
                              </button>
                              <button
                                type="button"
                                onClick={() => setShowNewCase(false)}
                                className="px-4 py-2 text-xs font-medium text-[#475569] border border-[#CBD5E1] rounded-md hover:bg-white transition-colors whitespace-nowrap"
                              >
                                İptal
                              </button>
                            </div>
                          </>
                        )}
                      </form>
                    )}

                    {filteredCases.length === 0 ? (
                      <div className="bg-[#F8FAFC] border border-[#E2E6EC] rounded-lg p-8 text-center text-sm text-[#64748B]">
                        Henüz kayıtlı dava dosyası bulunmuyor.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredCases.map((c) => {
                          const isEditing = editingCaseId === c.id;
                          return (
                            <div
                              key={c.id}
                              className="bg-white border border-[#DCE1E8] rounded-lg p-5 sm:p-6"
                            >
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mb-1.5">
                                    <span className="font-mono font-semibold text-[#0B192C]">
                                      {c.trackingCode}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{c.clientName}</span>
                                    <span aria-hidden="true">·</span>
                                    <span>{c.practiceArea}</span>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono">{c.fileNumber}</span>
                                  </div>
                                  <h4 className="text-base font-semibold text-[#0B192C]">
                                    {c.title}
                                  </h4>
                                  <p className="text-xs text-[#475569] mt-1">
                                    {c.courtName} · Aşama: {c.status} (%{c.progressPercent}) · Duruşma: {c.nextHearingDate || 'Belirtilmedi'}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleCopyCode(c.trackingCode)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#334155] border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
                                  >
                                    {copiedCode === c.trackingCode ? (
                                      <>
                                        <Check className="w-3.5 h-3.5" />
                                        Kopyalandı
                                      </>
                                    ) : (
                                      <>
                                        <ClipboardCopy className="w-3.5 h-3.5" />
                                        Kodu Kopyala
                                      </>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      isEditing
                                        ? setEditingCaseId(null)
                                        : startEditingCase(c)
                                    }
                                    className="px-3 py-1.5 text-xs font-medium text-[#0B192C] bg-[#F1F5F9] border border-[#CBD5E1] rounded-md hover:bg-[#E2E8F0] transition-colors whitespace-nowrap"
                                  >
                                    {isEditing ? 'Kapat' : 'Güncelle'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveCase(c)}
                                    aria-label="Dosyayı Sil"
                                    className="p-1.5 text-[#64748B] hover:text-[#991B1B] border border-[#E2E6EC] rounded-md transition-colors"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              {isEditing && (
                                <div className="mt-5 pt-5 border-t border-[#E2E6EC] space-y-4">
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                      <label className="block text-xs font-medium text-[#334155] mb-1">
                                        Aşama
                                      </label>
                                      <select
                                        value={editCaseStatus}
                                        onChange={(e) =>
                                          setEditCaseStatus(e.target.value as CaseStatus)
                                        }
                                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                                      >
                                        {CASE_STATUSES.map((st) => (
                                          <option key={st} value={st}>
                                            {st}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-[#334155] mb-1">
                                        İlerleme (%)
                                      </label>
                                      <input
                                        type="number"
                                        min={0}
                                        max={100}
                                        value={editCaseProgress}
                                        onChange={(e) =>
                                          setEditCaseProgress(Number(e.target.value))
                                        }
                                        className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-[#334155] mb-1">
                                        Sonraki Duruşma / Tarih
                                      </label>
                                      <input
                                        type="text"
                                        value={editCaseHearing}
                                        onChange={(e) =>
                                          setEditCaseHearing(e.target.value)
                                        }
                                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                                      />
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                      <label className="block text-xs font-medium text-[#334155] mb-1">
                                        Mahkeme
                                      </label>
                                      <input
                                        type="text"
                                        value={editCaseCourt}
                                        onChange={(e) => setEditCaseCourt(e.target.value)}
                                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-[#334155] mb-1">
                                        Esas No
                                      </label>
                                      <input
                                        type="text"
                                        value={editCaseFileNum}
                                        onChange={(e) =>
                                          setEditCaseFileNum(e.target.value)
                                        }
                                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                                      />
                                    </div>
                                  </div>

                                  <div>
                                    <label className="block text-xs font-medium text-[#334155] mb-1">
                                      Müvekkil Özet Notu
                                    </label>
                                    <textarea
                                      rows={2}
                                      value={editCaseNote}
                                      onChange={(e) => setEditCaseNote(e.target.value)}
                                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-xs font-medium text-[#334155] mb-1">
                                      Yeni Süreç Adımı Ekle (İsteğe Bağlı)
                                    </label>
                                    <input
                                      type="text"
                                      value={newMilestoneText}
                                      onChange={(e) =>
                                        setNewMilestoneText(e.target.value)
                                      }
                                      placeholder="Örn. Bilirkişi ek raporu talep edildi."
                                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                                    />
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleSaveCaseEdit(c)}
                                    className="px-5 py-2 text-xs font-medium text-white bg-[#0B192C] rounded-md hover:bg-[#132945] transition-colors whitespace-nowrap"
                                  >
                                    Değişiklikleri Kaydet ve Müvekkile Yansıt
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* ADMIN SUB-SECTION: CLIENTS */}
                {adminSection === 'clients' && (
                  <div className="space-y-6">
                    {showNewClient && (
                      <form
                        onSubmit={handleCreateClient}
                        className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-6 space-y-4"
                      >
                        <h4 className="text-base font-semibold text-[#0B192C]">
                          Yeni Müvekkil Kaydı
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-[#334155] mb-1">
                              Ad Soyad / Şirket Unvanı *
                            </label>
                            <input
                              type="text"
                              required
                              value={newClientName}
                              onChange={(e) => setNewClientName(e.target.value)}
                              className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#334155] mb-1">
                              Müvekkil Kodu *
                            </label>
                            <input
                              type="text"
                              required
                              value={newClientCode}
                              onChange={(e) =>
                                setNewClientCode(e.target.value.toUpperCase())
                              }
                              className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-md"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#334155] mb-1">
                              Tür
                            </label>
                            <select
                              value={newClientType}
                              onChange={(e) =>
                                setNewClientType(e.target.value as ClientType)
                              }
                              className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                            >
                              {CLIENT_TYPES.map((t) => (
                                <option key={t} value={t}>
                                  {t}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-[#334155] mb-1">
                              Telefon *
                            </label>
                            <input
                              type="tel"
                              required
                              value={newClientPhone}
                              onChange={(e) => setNewClientPhone(e.target.value)}
                              className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#334155] mb-1">
                              E-posta
                            </label>
                            <input
                              type="email"
                              value={newClientEmail}
                              onChange={(e) => setNewClientEmail(e.target.value)}
                              className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#334155] mb-1">
                            Büro İçi Notlar
                          </label>
                          <textarea
                            rows={2}
                            value={newClientNotes}
                            onChange={(e) => setNewClientNotes(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-md"
                          />
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="submit"
                            className="px-5 py-2 text-xs font-medium text-white bg-[#0B192C] rounded-md hover:bg-[#132945] transition-colors whitespace-nowrap"
                          >
                            Müvekkili Kaydet
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowNewClient(false)}
                            className="px-4 py-2 text-xs font-medium text-[#475569] border border-[#CBD5E1] rounded-md hover:bg-white transition-colors whitespace-nowrap"
                          >
                            İptal
                          </button>
                        </div>
                      </form>
                    )}

                    {clients.length === 0 ? (
                      <div className="bg-[#F8FAFC] border border-[#E2E6EC] rounded-lg p-8 text-center text-sm text-[#64748B]">
                        Henüz kayıtlı müvekkil bulunmuyor.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {clients.map((cl) => {
                          const clientCaseCount = cases.filter(
                            (c) => c.clientId === cl.id
                          ).length;
                          const isEditing = editingClientId === cl.id;
                          return (
                            <div
                              key={cl.id}
                              className="bg-white border border-[#DCE1E8] rounded-lg p-5 space-y-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <div className="flex items-center gap-2 text-xs text-[#64748B] mb-1">
                                    <span className="font-mono font-medium text-[#0B192C]">
                                      {cl.clientCode}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{cl.clientType}</span>
                                    <span aria-hidden="true">·</span>
                                    <span>{clientCaseCount} Dosya</span>
                                  </div>
                                  <h4 className="text-base font-semibold text-[#0B192C]">
                                    {cl.fullName}
                                  </h4>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isEditing) {
                                        setEditingClientId(null);
                                      } else {
                                        setEditingClientId(cl.id);
                                        setEditClientName(cl.fullName);
                                        setEditClientPhone(cl.phone);
                                        setEditClientEmail(cl.email);
                                        setEditClientType(cl.clientType);
                                        setEditClientNotes(cl.notes);
                                      }
                                    }}
                                    className="px-3 py-1 text-xs font-medium text-[#0B192C] bg-[#F1F5F9] border border-[#CBD5E1] rounded-md"
                                  >
                                    {isEditing ? 'Kapat' : 'Düzenle'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveClient(cl.id)}
                                    aria-label="Müvekkili Sil"
                                    className="p-1.5 text-[#64748B] hover:text-[#991B1B] border border-[#E2E6EC] rounded-md"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              <p className="text-xs text-[#475569]">
                                {cl.phone}
                                {cl.email ? ` · ${cl.email}` : ''}
                              </p>
                              {cl.notes && (
                                <p className="text-xs text-[#64748B] leading-relaxed">
                                  {cl.notes}
                                </p>
                              )}

                              {isEditing && (
                                <div className="pt-3 border-t border-[#E2E6EC] space-y-3">
                                  <input
                                    type="text"
                                    value={editClientName}
                                    onChange={(e) => setEditClientName(e.target.value)}
                                    className="w-full px-3 py-1.5 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                                  />
                                  <div className="grid grid-cols-2 gap-2">
                                    <input
                                      type="text"
                                      value={editClientPhone}
                                      onChange={(e) =>
                                        setEditClientPhone(e.target.value)
                                      }
                                      className="w-full px-3 py-1.5 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                                    />
                                    <input
                                      type="email"
                                      value={editClientEmail}
                                      onChange={(e) =>
                                        setEditClientEmail(e.target.value)
                                      }
                                      className="w-full px-3 py-1.5 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                                    />
                                  </div>
                                  <textarea
                                    rows={2}
                                    value={editClientNotes}
                                    onChange={(e) => setEditClientNotes(e.target.value)}
                                    className="w-full px-3 py-1.5 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSaveClientEdit(cl.id)}
                                    className="px-4 py-1.5 text-xs font-medium text-white bg-[#0B192C] rounded-md"
                                  >
                                    Kaydet
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* ADMIN SUB-SECTION: CONSULTATIONS */}
                {adminSection === 'consultations' && (
                  <div className="space-y-4">
                    {consultations.length === 0 ? (
                      <div className="bg-[#F8FAFC] border border-[#E2E6EC] rounded-lg p-8 text-center text-sm text-[#64748B]">
                        İletişim formundan gelen yeni bir danışmanlık talebi henüz bulunmuyor.
                      </div>
                    ) : (
                      consultations.map((req) => (
                        <div
                          key={req.id}
                          className="bg-white border border-[#DCE1E8] rounded-lg p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                              <span className="font-medium text-[#0B192C]">
                                {req.practiceArea}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{req.phone}</span>
                              {req.email && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{req.email}</span>
                                </>
                              )}
                            </div>
                            <h4 className="text-base font-semibold text-[#0B192C]">
                              {req.fullName}
                            </h4>
                            <p className="text-sm text-[#475569] leading-relaxed">
                              {req.message}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <select
                              value={req.status}
                              onChange={(e) =>
                                handleConsultationStatusChange(
                                  req.id,
                                  e.target.value as ConsultationStatus
                                )
                              }
                              className="px-3 py-1.5 text-xs font-medium text-[#0B192C] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                            >
                              {CONSULTATION_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => handleRemoveConsultation(req.id)}
                              aria-label="Talebi Sil"
                              className="p-1.5 text-[#64748B] hover:text-[#991B1B] border border-[#E2E6EC] rounded-md"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

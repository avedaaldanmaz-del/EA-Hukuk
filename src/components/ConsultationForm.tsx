import React, { useEffect, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { PRACTICE_AREAS, PracticeArea } from '../types/legal';
import { submitConsultationRequest } from '../services/legalService';
import { KvkkModal } from './KvkkModal';

interface ConsultationFormProps {
  selectedArea?: PracticeArea;
}

export const ConsultationForm: React.FC<ConsultationFormProps> = ({
  selectedArea,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [practiceArea, setPracticeArea] = useState<PracticeArea>(
    selectedArea || 'Ceza Hukuku'
  );
  const [message, setMessage] = useState('');
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [kvkkModalOpen, setKvkkModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (selectedArea) {
      setPracticeArea(selectedArea);
    }
  }, [selectedArea]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!kvkkAccepted) {
      setError(
        'Talebinizi iletmeden önce KVKK Aydınlatma Metni onay kutusunu işaretlemeniz gerekmektedir.'
      );
      return;
    }

    setSubmitting(true);

    try {
      await submitConsultationRequest({
        fullName,
        phone,
        email,
        practiceArea,
        message,
      });
      setSubmitted(true);
      setFullName('');
      setPhone('');
      setEmail('');
      setMessage('');
      setKvkkAccepted(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Talebiniz gönderilirken bir sorun oluştu. Lütfen tekrar deneyin.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-white border border-[#DCE1E8] rounded-lg p-8">
        <div className="flex items-start gap-3 mb-4">
          <CheckCircle2 className="w-6 h-6 text-[#0B192C] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-xl font-semibold text-[#0B192C]">
              Danışmanlık Talebiniz Alındı
            </h3>
            <p className="text-sm text-[#475569] mt-2 leading-relaxed">
              Başvurunuz büromuz dijital kayıt sistemine güvenle iletildi. Av. Eda Aldanmaz talebinizi inceleyerek en kısa sürede tarafınıza dönüş yapacaktır.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-4 px-5 py-2.5 text-sm font-medium text-[#0B192C] border border-[#CBD5E1] rounded-md hover:bg-[#F1F5F9] transition-colors whitespace-nowrap"
        >
          Yeni Talep Oluştur
        </button>
      </div>
    );
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#DCE1E8] rounded-lg p-6 sm:p-8 space-y-5"
      >
        <div>
          <h3 className="text-xl font-semibold text-[#0B192C]">
            Ön Görüşme ve Hukuki Danışmanlık Talebi
          </h3>
          <p className="text-sm text-[#475569] mt-1">
            Sürecinizi özetleyin; aynı iş günü içinde sizinle iletişime geçelim.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-md px-4 py-3"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-fullname"
              className="block text-xs font-medium text-[#334155] mb-1.5"
            >
              Ad Soyad *
            </label>
            <input
              id="contact-fullname"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Örn. Zeynep Kaya"
              className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md focus:outline-none focus:border-[#0B192C] focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="contact-phone"
              className="block text-xs font-medium text-[#334155] mb-1.5"
            >
              Telefon Numarası *
            </label>
            <input
              id="contact-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="05XX XXX XX XX"
              className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md focus:outline-none focus:border-[#0B192C] focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-email"
              className="block text-xs font-medium text-[#334155] mb-1.5"
            >
              E-posta Adresi
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@alanadi.com"
              className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md focus:outline-none focus:border-[#0B192C] focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="contact-area"
              className="block text-xs font-medium text-[#334155] mb-1.5"
            >
              Çalışma Alanı *
            </label>
            <select
              id="contact-area"
              value={practiceArea}
              onChange={(e) => setPracticeArea(e.target.value as PracticeArea)}
              className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md focus:outline-none focus:border-[#0B192C] focus:bg-white transition-colors"
            >
              {PRACTICE_AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-xs font-medium text-[#334155] mb-1.5"
          >
            Hukuki Süreç Özeti *
          </label>
          <textarea
            id="contact-message"
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Danışmanlık almak istediğiniz konu hakkında kısaca bilgi veriniz..."
            className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md focus:outline-none focus:border-[#0B192C] focus:bg-white transition-colors resize-y"
          />
        </div>

        <div className="pt-1 border-t border-[#E2E6EC]">
          <div className="flex items-start gap-3 pt-4">
            <input
              id="contact-kvkk"
              type="checkbox"
              checked={kvkkAccepted}
              onChange={(e) => {
                setKvkkAccepted(e.target.checked);
                if (error && e.target.checked) {
                  setError(null);
                }
              }}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#0B192C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C] focus-visible:ring-offset-2 cursor-pointer"
            />
            <div className="text-xs text-[#475569] leading-relaxed">
              <button
                type="button"
                onClick={() => setKvkkModalOpen(true)}
                className="font-semibold text-[#0B192C] underline underline-offset-2 hover:text-[#132945] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C] rounded-sm cursor-pointer"
              >
                KVKK Aydınlatma Metni
              </button>
              <label htmlFor="contact-kvkk" className="cursor-pointer">
                &apos;ni okudum; paylaştığım kişisel verilerin ön görüşme ve hukuki danışmanlık talebimin değerlendirilmesi amacıyla işlenmesini onaylıyorum. *
              </label>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-5">
            <p className="text-xs text-[#64748B]">
              Paylaştığınız bilgiler avukatlık sırrı ve 6698 sayılı KVKK kapsamında korunur.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#0B192C] rounded-md hover:bg-[#132945] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Gönderiliyor...' : 'Talebi İlet'}
            </button>
          </div>
        </div>
      </form>

      <KvkkModal
        isOpen={kvkkModalOpen}
        onClose={() => setKvkkModalOpen(false)}
        onAccept={() => {
          setKvkkAccepted(true);
          setError(null);
        }}
      />
    </>
  );
};

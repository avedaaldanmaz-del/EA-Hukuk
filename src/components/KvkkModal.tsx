import React, { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';

interface KvkkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
}

export const KvkkModal: React.FC<KvkkModalProps> = ({
  isOpen,
  onClose,
  onAccept,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B192C]/65 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="kvkk-modal-title"
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-white border border-[#DCE1E8] rounded-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E2E6EC] bg-[#F8FAFC] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-md bg-[#0B192C] text-white flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#64748B]">
                6698 Sayılı Kanun Kapsamında Bilgilendirme
              </p>
              <h3
                id="kvkk-modal-title"
                className="text-lg sm:text-xl font-semibold text-[#0B192C] mt-0.5"
              >
                Kişisel Verilerin Korunması Aydınlatma Metni
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Aydınlatma metnini kapat"
            className="p-2 text-[#475569] hover:text-[#0B192C] hover:bg-[#E2E8F0] rounded-md transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="px-6 py-6 overflow-y-auto space-y-5 text-sm text-[#334155] leading-relaxed">
          <section className="space-y-1.5">
            <h4 className="text-sm font-semibold text-[#0B192C]">
              01. Veri Sorumlusunun Kimliği
            </h4>
            <p>
              6698 sayılı Kişisel Verilerin Korunması Kanunu (&ldquo;KVKK&rdquo;) uyarınca kişisel verileriniz; veri sorumlusu sıfatıyla{' '}
              <strong className="font-semibold text-[#0B192C]">
                Av. Eda Aldanmaz — EA Hukuk &amp; Danışmanlık
              </strong>{' '}
              (İzmir Barosu Sicil No: 14245 · Adalet Mahallesi, İzmir Adliyesi Çevresi, Bayraklı / İzmir ·{' '}
              <span className="font-mono text-xs">av.edaaldanmaz@gmail.com</span> · 0542 615 52 75) tarafından aşağıda açıklanan kapsamda işlenmektedir.
            </p>
          </section>

          <section className="pt-4 border-t border-[#E2E6EC] space-y-1.5">
            <h4 className="text-sm font-semibold text-[#0B192C]">
              02. İşlenen Kişisel Verileriniz
            </h4>
            <p>
              İletişim ve ön görüşme formu aracılığıyla tarafımızla paylaştığınız kimlik bilgileriniz (ad, soyad), iletişim bilgileriniz (telefon numarası ve isteğe bağlı e-posta adresi) ile hukuki danışmanlık talebinize konu olan uyuşmazlık alanı ve süreç özeti mesajınız işlenmektedir.
            </p>
          </section>

          <section className="pt-4 border-t border-[#E2E6EC] space-y-1.5">
            <h4 className="text-sm font-semibold text-[#0B192C]">
              03. Kişisel Verilerin İşlenme Amaçları
            </h4>
            <p>
              Toplanan kişisel verileriniz yalnızca; hukuki danışmanlık ve ön görüşme taleplerinizin alınması, randevu planlaması için sizinle iletişime geçilmesi, talep edilen hukuki hizmet kapsamında ön değerlendirme yapılması ve 1136 sayılı Avukatlık Kanunu&apos;ndan doğan mesleki yükümlülüklerin yerine getirilmesi amaçlarıyla sınırlı olarak işlenir.
            </p>
          </section>

          <section className="pt-4 border-t border-[#E2E6EC] space-y-1.5">
            <h4 className="text-sm font-semibold text-[#0B192C]">
              04. Toplama Yöntemi ve Hukuki Sebep
            </h4>
            <p>
              Kişisel verileriniz internet sitemizdeki iletişim formu üzerinden elektronik ortamda toplanmakta olup; KVKK&apos;nın 5. maddesinin 2. fıkrasının (c) bendi uyarınca bir sözleşmenin kurulması veya ifasıyla doğrudan doğruya ilgili olması ve (f) bendi uyarınca veri sorumlusunun meşru menfaatleri ile açık rızanız hukuki sebeplerine dayanılarak işlenmektedir.
            </p>
          </section>

          <section className="pt-4 border-t border-[#E2E6EC] space-y-1.5">
            <h4 className="text-sm font-semibold text-[#0B192C]">
              05. Avukatlık Sırrı, Veri Güvenliği ve Aktarım
            </h4>
            <p>
              İlettiğiniz tüm bilgi ve belgeler 1136 sayılı Avukatlık Kanunu&apos;nun 36. maddesi kapsamındaki{' '}
              <strong className="font-semibold text-[#0B192C]">
                sır saklama yükümlülüğü
              </strong>{' '}
              çerçevesinde şifreli dijital altyapımızda muhafaza edilir. Kanunen yetkili kılınmış yargı mercileri ve resmi kurumların hukuka uygun talepleri dışında hiçbir üçüncü kişi, reklam ağı veya ticari kuruluşla paylaşılmaz.
            </p>
          </section>

          <section className="pt-4 border-t border-[#E2E6EC] space-y-1.5">
            <h4 className="text-sm font-semibold text-[#0B192C]">
              06. Saklama Süresi ve KVKK Madde 11 Haklarınız
            </h4>
            <p>
              Kişisel verileriniz, ön görüşme sürecinin tamamlanması veya hukuki ilişkinin gerektirdiği yasal saklama ve zamanaşımı sürelerinin sona ermesiyle birlikte mevzuata uygun şekilde silinir veya anonim hale getirilir. KVKK m. 11 kapsamında verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme haklarınıza ilişkin başvurularınızı{' '}
              <span className="font-mono text-xs text-[#0B192C]">
                av.edaaldanmaz@gmail.com
              </span>{' '}
              adresine iletebilirsiniz.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E2E6EC] bg-[#F8FAFC] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F1F5F9] transition-colors whitespace-nowrap"
          >
            Kapat
          </button>
          <button
            type="button"
            onClick={() => {
              onAccept();
              onClose();
            }}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#0B192C] rounded-md hover:bg-[#132945] transition-colors whitespace-nowrap"
          >
            Okudum, Onaylıyorum
          </button>
        </div>
      </div>
    </div>
  );
};

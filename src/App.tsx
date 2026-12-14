/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Clock,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Scale,
  X,
} from 'lucide-react';

const TEL_URL = 'tel:+905426155275';
const WHATSAPP_URL =
  'https://wa.me/905426155275?text=Merhaba%20Av.%20Eda%20Han%C4%B1m%2C%20hukuki%20dan%C4%B1%C5%9Fmanl%C4%B1k%20hakk%C4%B1nda%20bilgi%20almak%20istiyorum.';
import { MonogramLogo } from './components/MonogramLogo';
import { CaseTrackingPortal } from './components/CaseTrackingPortal';
import { ConsultationForm } from './components/ConsultationForm';
import { FaqSection } from './components/FaqSection';
import { PracticeArea } from './types/legal';

interface PracticeAreaItem {
  number: string;
  title: PracticeArea;
  summary: string;
  scope: string;
}

const PRACTICE_ITEMS: PracticeAreaItem[] = [
  {
    number: '01.',
    title: 'Ceza Hukuku',
    summary:
      'Soruşturma ve kovuşturma aşamalarının her adımında etkin savunma stratejisi, ifade ve sorgu refakati ile hak kayıplarının önüne geçen titiz dosya takibi.',
    scope: 'Ağır Ceza · Asliye Ceza · Uzlaştırma',
  },
  {
    number: '02.',
    title: 'Aile Hukuku',
    summary:
      'Anlaşmalı ve çekişmeli boşanma süreçleri, velayet, nafaka, mal rejiminin tasfiyesi ve aile içi uyuşmazlıklarda gizlilik ve hassasiyet odaklı hukuki temsil.',
    scope: 'Boşanma · Velayet · Mal Rejimi',
  },
  {
    number: '03.',
    title: 'İş Hukuku',
    summary:
      'İşe iade, kıdem ve ihbar tazminatı, fazla mesai alacakları ve iş sözleşmelerinin düzenlenmesinde işçi ve işveren vekilliği ile arabuluculuk süreçleri.',
    scope: 'İşe İade · Tazminat · Arabuluculuk',
  },
  {
    number: '04.',
    title: 'Miras Hukuku',
    summary:
      'Veraset ilamı, tenkis ve muris muvazaası davaları, vasiyetname düzenlenmesi ve miras paylaşım uyuşmazlıklarında hakkaniyete dayalı çözüm üretimi.',
    scope: 'Miras Taksimi · Tenkis · Muvazaa',
  },
  {
    number: '05.',
    title: 'Şirket Danışmanlığı',
    summary:
      'Ticari sözleşmelerin hazırlanması ve risk analizi, kurumsal uyuşmazlıkların önlenmesi, şirket genel kurul süreçleri ve sürekli önleyici hukuk danışmanlığı.',
    scope: 'Sözleşmeler · Risk Analizi · Kurumsal Uyum',
  },
  {
    number: '06.',
    title: 'Gayrimenkul Hukuku',
    summary:
      'Tapu iptal ve tescil davaları, kat karşılığı inşaat sözleşmeleri, kira uyuşmazlıkları, tahliye süreçleri ve ortaklığın giderilmesi davalarında kapsamlı takip.',
    scope: 'Tapu Tescil · Kira · İnşaat Hukuku',
  },
];

const CORE_VALUES = [
  {
    title: 'Çalışma Disiplini',
    description:
      'Her dava dosyası ve danışmanlık süreci, süreleri ve usul kurallarını merkeze alan planlı bir iş takvimi ile yürütülür.',
  },
  {
    title: 'Profesyonel ve Detaycı Yaklaşım',
    description:
      'Yüzlerce dosyanın kazandırdığı tecrübeyle; deliller, güncel Yargıtay içtihatları ve sözleşme maddeleri en ince ayrıntısına kadar incelenir.',
  },
  {
    title: 'Ulaşılabilir Avukat',
    description:
      'Müvekkillerimiz süreç boyunca yalnızca duruşma günlerinde değil, ihtiyaç duydukları her aşamada doğrudan iletişim ve dijital takip imkânına sahiptir.',
  },
  {
    title: 'Güven Odaklı Hizmet',
    description:
      'Hukuki risklerin açık ve gerçekçi biçimde paylaşılması, şeffaf bilgilendirme ve mesleki sır saklama yükümlülüğü temel ilkemizdir.',
  },
];

export default function App() {
  const [selectedArea, setSelectedArea] = useState<PracticeArea>('Ceza Hukuku');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [portraitImgFailed, setPortraitImgFailed] = useState(false);
  const [deskImgFailed, setDeskImgFailed] = useState(false);

  useEffect(() => {
    const canonicalUrl = 'https://avukataldanmaz.com/';
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;

    let ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.content = canonicalUrl;
  }, []);

  const handleSelectPracticeForContact = (area: PracticeArea) => {
    setSelectedArea(area);
    const contactEl = document.getElementById('iletisim');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F8] text-[#111827]">
      {/* TOP BAR CONTRACT: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E6EC]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark + EA Monogram */}
          <a
            href="#ust"
            className="flex items-center gap-3 text-lg font-semibold tracking-tight text-[#0B192C] whitespace-nowrap shrink-0"
          >
            <MonogramLogo variant="navy" size="sm" />
            <span className="font-editorial text-xl font-semibold tracking-tight">
              Av. Eda Aldanmaz
            </span>
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Ana Menü"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]"
          >
            <a
              href="#hakkimda"
              className="hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0"
            >
              Hakkımda
            </a>
            <a
              href="#calisma-alanlari"
              className="hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0"
            >
              Çalışma Alanları
            </a>
            <a
              href="#dava-takip"
              className="hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0"
            >
              Dava Takibi
            </a>
            <a
              href="#iletisim"
              className="hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0"
            >
              İletişim
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#iletisim"
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-medium text-white bg-[#0B192C] rounded-md hover:bg-[#132945] transition-colors whitespace-nowrap shrink-0"
            >
              Randevu Al
            </a>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Menüyü Kapat' : 'Menüyü Aç'}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2 text-[#0B192C] border border-[#DCE1E8] rounded-md"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-[#E2E6EC] px-6 py-4 space-y-3">
            <a
              href="#hakkimda"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-[#334155] py-1.5"
            >
              Hakkımda
            </a>
            <a
              href="#calisma-alanlari"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-[#334155] py-1.5"
            >
              Çalışma Alanları
            </a>
            <a
              href="#dava-takip"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-[#334155] py-1.5"
            >
              Dava Takibi
            </a>
            <a
              href="#iletisim"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-[#0B192C] py-1.5"
            >
              İletişim ve Randevu
            </a>
          </div>
        )}
      </header>

      <main id="ust" className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-[#0B192C] text-white">
          {/* Full-width low-opacity background imagery */}
          {!heroImgFailed && (
            <img
              src="/src/assets/images/hero_law_library_scales_1797019403207.jpg"
              alt="Hukuk Kütüphanesi ve Adalet Terazisi"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-45 pointer-events-none select-none"
            />
          )}
          {/* Measured navy contrast scrims */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0B192C]/90 via-[#0B192C]/65 to-[#0B192C]/30 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B192C]/90 via-transparent to-[#0B192C]/35 pointer-events-none"
          />

          <div className="relative z-10 max-w-[1200px] mx-auto px-6 py-20 lg:py-28">
            <div className="max-w-3xl">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#CBD5E1] mb-4">
                İzmir Barosu · EA Hukuk &amp; Danışmanlık
              </p>
              <h1 className="text-[clamp(2.25rem,4.2vw,3.75rem)] font-semibold leading-[1.12] tracking-tight text-white text-balance">
                Disiplinli Çalışma, Detaycı Yaklaşım ve Güven Odaklı Temsil
              </h1>
              <p className="text-base sm:text-lg text-[#E2E8F0] mt-6 leading-relaxed max-w-2xl">
                Kapsamlı mesleki tecrübe ve yüzlerce yönetilen dava süreciyle İzmir&apos;de bireysel ve kurumsal müvekkillerimize ulaşılabilir, şeffaf ve dijital takip destekli hukuki danışmanlık sunuyoruz.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a
                  href="#dava-takip"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-[#0B192C] bg-white rounded-md hover:bg-[#E2E8F0] transition-colors whitespace-nowrap shrink-0"
                >
                  Dava Dosyanızı Sorgulayın
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#hakkimda"
                  className="inline-flex items-center px-5 py-3 text-sm font-medium text-white border border-[#475569] bg-[#0B192C]/50 rounded-md hover:bg-[#132945] transition-colors whitespace-nowrap shrink-0"
                >
                  Mesleki Özgeçmiş
                </a>
              </div>
            </div>

            {/* 4-column Quantitative Proof Strip directly below Hero */}
            <div className="mt-16 pt-10 border-t border-[#1E3A5F]/90 grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <p className="font-editorial text-3xl sm:text-4xl font-semibold text-white">
                  İzmir Merkezli
                </p>
                <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1.5">
                  İzmir Barosu Kayıtlı Avukatlık ve Danışmanlık
                </p>
              </div>
              <div>
                <p className="font-editorial text-3xl sm:text-4xl font-semibold text-white tabular-nums">
                  450+
                </p>
                <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1.5">
                  Başarıyla Yönetilen Dava ve Hukuki Süreç
                </p>
              </div>
              <div>
                <p className="font-editorial text-3xl sm:text-4xl font-semibold text-white">
                  Disiplinli Süreç
                </p>
                <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1.5">
                  Detaycı Hazırlık ve Birebir Hukuki Temsil
                </p>
              </div>
              <div>
                <p className="font-editorial text-3xl sm:text-4xl font-semibold text-white">
                  Dijital Takip
                </p>
                <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1.5">
                  Müvekkil Portalı ile Şeffaf Dosya İzleme
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT SECTION (Hakkımda) */}
        <section id="hakkimda" className="py-20 lg:py-28 bg-white border-b border-[#E2E6EC]">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
              {/* Portrait Column */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                <div className="rounded-lg overflow-hidden border border-[#DCE1E8] bg-[#F1F5F9] aspect-[3/4]">
                  {!portraitImgFailed ? (
                    <img
                      src="/src/assets/images/av_eda_office_robe_1797019187133.jpg"
                      alt="Av. Eda Aldanmaz Cübbeli Ofis Portresi"
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitImgFailed(true)}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                      <Scale className="w-10 h-10 text-[#0B192C] mb-3" />
                      <p className="font-semibold text-[#0B192C]">
                        Av. Eda Aldanmaz
                      </p>
                      <p className="text-xs text-[#64748B] mt-1">
                        İzmir Barosu
                      </p>
                    </div>
                  )}
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E6EC] rounded-lg p-5 flex items-center gap-4">
                  <MonogramLogo variant="navy" size="md" />
                  <div>
                    <p className="text-sm font-semibold text-[#0B192C]">
                      Av. Eda Aldanmaz
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Kurucu Avukat · İzmir Barosu (Sicil No: 14245)
                    </p>
                  </div>
                </div>
              </div>

              {/* Bio & Core Principles Column */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#64748B] mb-3">
                    Hakkımda &amp; Mesleki Yaklaşım
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-semibold text-[#0B192C] tracking-tight text-balance">
                    Her Dosyada Titiz Hazırlık, Doğrudan İletişim ve Güven
                  </h2>

                  <div className="mt-6 space-y-4 text-base text-[#475569] leading-relaxed">
                    <p>
                      İzmir merkezli hukuk büromuzda, aktif meslek hayatım boyunca yüzlerce dava dosyası, icra takibi, sözleşme müzakeresi ve kurumsal hukuki danışmanlık sürecini bizzat yönettim. Edindiğim saha tecrübesi bana, hukuki başarının yalnızca duruşma salonunda değil, dosyanın ilk incelendiği anda başlayan disiplinli ve detaycı bir hazırlıkla kazanıldığını gösterdi.
                    </p>
                    <p>
                      Müvekkillerimizin hukuki süreçlerinde kendilerini güvende ve bilgilendirilmiş hissetmeleri benim için temel önceliktir. Bu nedenle ulaşılabilir avukatlık anlayışımızı modern dijital altyapıyla birleştirerek, hem büro içi müvekkil yönetimimizi hem de dava takip aşamalarını şeffaf bir sisteme taşıdık.
                    </p>
                  </div>

                  {/* 4 Core Values Grid */}
                  <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {CORE_VALUES.map((val) => (
                      <div
                        key={val.title}
                        className="border-t border-[#DCE1E8] pt-4"
                      >
                        <h3 className="text-base font-semibold text-[#0B192C]">
                          {val.title}
                        </h3>
                        <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
                          {val.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Secondary Detail Image Strip */}
                <div className="mt-10 rounded-lg overflow-hidden border border-[#DCE1E8] bg-[#F8FAFC] grid grid-cols-1 sm:grid-cols-12 items-stretch">
                  <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto">
                    {!deskImgFailed ? (
                      <img
                        src="/src/assets/images/legal_consultation_desk_1797017931146.jpg"
                        alt="Hukuki Dosya Hazırlığı ve Danışmanlık"
                        referrerPolicy="no-referrer"
                        onError={() => setDeskImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full min-h-[140px] flex items-center justify-center bg-[#E2E8F0]">
                        <Scale className="w-8 h-8 text-[#0B192C]" />
                      </div>
                    )}
                  </div>
                  <div className="sm:col-span-7 p-6 flex flex-col justify-center">
                    <p className="text-xs font-medium text-[#64748B] mb-1">
                      Büro Çalışma Standardı
                    </p>
                    <p className="text-sm font-medium text-[#0B192C] leading-relaxed">
                      &ldquo;Hukuki uyuşmazlıklarda en güçlü savunma; zamanında tespit edilen risk, eksiksiz delil dosyası ve müvekkille kurulan açık iletişimdir.&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRACTICE AREAS SECTION (Çalışma Alanları) */}
        <section id="calisma-alanlari" className="py-20 lg:py-28 bg-[#F5F6F8]">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#64748B] mb-3">
                Çalışma Alanlarımız
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#0B192C] tracking-tight text-balance">
                Uzmanlık Alanlarımızda Net ve Sonuç Odaklı Danışmanlık
              </h2>
              <p className="text-base text-[#475569] mt-3 leading-relaxed">
                Bireysel uyuşmazlıklardan şirketlerin günlük hukuki operasyonlarına kadar her alanda uzmanlık ve özenle hizmet veriyoruz.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PRACTICE_ITEMS.map((item) => (
                <article
                  key={item.title}
                  className="bg-white border border-[#DCE1E8] rounded-lg p-7 flex flex-col justify-between hover:border-[#94A3B8] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] mb-4">
                      <span className="font-mono font-medium text-[#0B192C]">
                        {item.number}
                      </span>
                      <span>{item.scope}</span>
                    </div>
                    <h3 className="text-xl font-semibold text-[#0B192C]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#475569] mt-3 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#F1F5F9]">
                    <button
                      type="button"
                      onClick={() => handleSelectPracticeForContact(item.title)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B192C] hover:text-[#1D3B61] transition-colors whitespace-nowrap"
                    >
                      Bu alanda danışmanlık talep et
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* DIGITAL CLIENT & CASE TRACKING PORTAL */}
        <CaseTrackingPortal />

        {/* FAQ SECTION (Sıkça Sorulan Sorular) */}
        <FaqSection />

        {/* CONTACT & CONSULTATION SECTION */}
        <section id="iletisim" className="py-20 lg:py-28 bg-[#F5F6F8]">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 space-y-8">
                <div>
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#64748B] mb-3">
                    İletişim &amp; Randevu
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-semibold text-[#0B192C] tracking-tight text-balance">
                    İzmir Hukuk Büromuzla Doğrudan İletişime Geçin
                  </h2>
                  <p className="text-base text-[#475569] mt-3 leading-relaxed">
                    Yüz yüze veya çevrim içi ön değerlendirme görüşmesi planlamak için form üzerinden talebinizi iletebilir ya da doğrudan büro iletişim kanallarımızdan ulaşabilirsiniz.
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-[#DCE1E8] text-sm">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-4 h-4 text-[#0B192C] shrink-0 mt-1" />
                    <div>
                      <p className="font-medium text-[#0B192C]">Büro Adresi &amp; Hizmet Bölgesi</p>
                      <p className="text-[#475569] mt-0.5">
                        Adalet Mahallesi, İzmir Adliyesi Çevresi · Bayraklı / İzmir
                      </p>
                      <p className="text-xs text-[#64748B] mt-1">
                        Bayraklı, Karşıyaka, Menemen, Foça, Çiğli ve tüm İzmir adliyelerinde dava takibi ve hukuki danışmanlık.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Mail className="w-4 h-4 text-[#0B192C] shrink-0 mt-1" />
                    <div>
                      <p className="font-medium text-[#0B192C]">E-posta</p>
                      <a
                        href="mailto:av.edaaldanmaz@gmail.com"
                        className="text-[#475569] hover:text-[#0B192C] transition-colors mt-0.5 inline-block"
                      >
                        av.edaaldanmaz@gmail.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Phone className="w-4 h-4 text-[#0B192C] shrink-0 mt-1" />
                    <div>
                      <p className="font-medium text-[#0B192C]">
                        Büro Danışma Hattı
                      </p>
                      <a
                        href="tel:+905426155275"
                        className="text-[#475569] hover:text-[#0B192C] transition-colors font-mono tabular-nums mt-0.5 inline-block"
                      >
                        0542 615 52 75
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Clock className="w-4 h-4 text-[#0B192C] shrink-0 mt-1" />
                    <div>
                      <p className="font-medium text-[#0B192C]">
                        Çalışma Saatleri
                      </p>
                      <p className="text-[#475569] mt-0.5">
                        Pazartesi – Cuma · 09:00 – 18:00
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Building2 className="w-4 h-4 text-[#0B192C] shrink-0 mt-1" />
                    <div>
                      <p className="font-medium text-[#0B192C]">Baro Kaydı</p>
                      <p className="text-[#475569] mt-0.5">
                        İzmir Barosu (Sicil No: 14245) · Türkiye Barolar Birliği
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <a
                    href={TEL_URL}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0B192C] rounded-md hover:bg-[#132945] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Phone className="w-4 h-4" />
                    Hemen Ara
                  </a>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#166534] rounded-md hover:bg-[#14532D] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp ile Yazın
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <ConsultationForm selectedArea={selectedArea} />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* QUIET FOOTER */}
      <footer className="bg-[#0B192C] text-[#94A3B8] border-t border-[#1E3A5F]">
        <div className="max-w-[1200px] mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <MonogramLogo variant="light" size="sm" />
            <div>
              <p className="text-sm font-medium text-white">
                Av. Eda Aldanmaz — EA Hukuk &amp; Danışmanlık
              </p>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                İzmir Barosu · Avukatlık Kanunu ve KVKK ilkelerine uygun dijital bilgilendirme.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <a href="#hakkimda" className="hover:text-white transition-colors">
              Hakkımda
            </a>
            <a
              href="#calisma-alanlari"
              className="hover:text-white transition-colors"
            >
              Çalışma Alanları
            </a>
            <a href="#dava-takip" className="hover:text-white transition-colors">
              Dava Takibi
            </a>
            <a href="#sss" className="hover:text-white transition-colors">
              Sıkça Sorulan Sorular
            </a>
            <a href="#iletisim" className="hover:text-white transition-colors">
              İletişim
            </a>
          </div>
        </div>
      </footer>

      {/* FLOATING QUICK CONTACT BAR (CALL & WHATSAPP) */}
      <div
        aria-label="Hızlı İletişim"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5"
      >
        <a
          href={TEL_URL}
          aria-label="Av. Eda Aldanmaz'ı Hemen Ara"
          className="inline-flex items-center gap-2 h-11 px-4 text-xs font-medium text-white bg-[#0B192C] border border-[#1E3A5F] rounded-md shadow-lg hover:bg-[#132945] transition-colors whitespace-nowrap shrink-0"
        >
          <Phone className="w-4 h-4" />
          <span>Ara</span>
        </a>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp ile İletişime Geç"
          className="inline-flex items-center gap-2 h-11 px-4 text-xs font-medium text-white bg-[#166534] border border-[#14532D] rounded-md shadow-lg hover:bg-[#14532D] transition-colors whitespace-nowrap shrink-0"
        >
          <MessageCircle className="w-4 h-4" />
          <span>WhatsApp</span>
        </a>
      </div>
    </div>
  );
}

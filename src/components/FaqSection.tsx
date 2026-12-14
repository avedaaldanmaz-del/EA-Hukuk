import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  category: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: 'Ceza Hukuku',
    question:
      'Soruşturma veya ifade çağrısı aşamasında avukat desteği neden önemlidir?',
    answer:
      'Ceza yargılamasında ifade ve sorgu aşamasında verilen beyanlar dosyanın tüm seyrini doğrudan etkiler. Müdafi refakatiyle soruşturma dosyasının incelenmesi, yasal hakların zamanında kullanılması ve hukuka aykırı işlemlere itiraz edilmesi olası hak kayıplarının önüne geçer.',
  },
  {
    category: 'Aile Hukuku',
    question:
      'Anlaşmalı boşanma davası ne kadar sürede sonuçlanır ve şartları nelerdir?',
    answer:
      'Anlaşmalı boşanma için evlilik birliğinin en az bir yıl sürmüş olması, eşlerin boşanma ile nafaka, velayet ve mal paylaşımı gibi sonuçlarda eksiksiz bir protokolle uzlaşması ve duruşmada iradelerini bizzat beyan etmesi gerekir. Mahkeme yoğunluğuna bağlı olarak genellikle tek celsede sonuçlanır.',
  },
  {
    category: 'İş Hukuku',
    question:
      'İşe iade ve işçilik alacakları davalarında arabuluculuk zorunlu mudur?',
    answer:
      'Evet. İşe iade taleplerinde fesih bildiriminin tebliğinden itibaren bir ay içinde; kıdem, ihbar tazminatı ve fazla mesai gibi işçilik alacaklarında ise dava açmadan önce zorunlu arabuluculuğa başvurulması yasal dava şartıdır.',
  },
  {
    category: 'Miras Hukuku',
    question:
      'Mirasçılık belgesi (veraset ilamı) nasıl alınır ve tenkis davası nedir?',
    answer:
      'Mirasçılık belgesi noterliklerden veya Sulh Hukuk Mahkemelerinden alınabilir. Mirasbırakanın saklı paylı mirasçıların haklarını ihlal eden tasarruflarına karşı tenkis veya muris muvazaası davaları açılabilmekte olup bu davalar yasal hak düşürücü sürelere tabidir.',
  },
  {
    category: 'Şirket Danışmanlığı',
    question:
      'Düzenli şirket hukuk danışmanlığı ticari riskleri nasıl azaltır?',
    answer:
      'Ticari sözleşmelerin imzalanmadan önce hukuki denetimden geçirilmesi, iş hukuku ve KVKK uyum süreçlerinin güncel tutulması, ihtar ve tahsilat adımlarının zamanında planlanması sayesinde uyuşmazlıkların yargıya taşınmadan önlenmesi sağlanır.',
  },
  {
    category: 'Gayrimenkul Hukuku',
    question:
      'Kira uyuşmazlıkları ve tapu iptal davalarında izlenen temel süreç nedir?',
    answer:
      'Kira tespit ve tahliye uyuşmazlıklarında dava öncesinde zorunlu arabuluculuk süreci uygulanır. Tapu iptal, tescil ve ortaklığın giderilmesi davalarında ise güncel tapu kayıtları, imar durumu ve sözleşme belgeleri incelenerek usulüne uygun dava stratejisi oluşturulur.',
  },
  {
    category: 'İcra Hukuku',
    question:
      'İlamlı ve ilamsız icra takibi ile borca itiraz süreçleri nasıl yürütülür?',
    answer:
      'İcra takibi alacaklı veya borçlu vekilliğinde yasal sürelerin eksiksiz izlenmesini gerektirir. Ödeme emrinin tebliğinden itibaren ilamsız takiplerde kural olarak yedi gün içinde itiraz hakkı kullanılmakta; alacak takibinde ise haciz, muhafaza ve itirazın iptali davaları aşama aşama takip edilmektedir.',
  },
  {
    category: 'İdare & Memur Hukuku',
    question:
      'Devlet memurları disiplin cezası, atama veya görevden uzaklaştırma işlemlerine nasıl itiraz edebilir?',
    answer:
      '657 sayılı Devlet Memurları Kanunu kapsamında tesis edilen disiplin cezaları, naklen atama, sicil veya güvenlik soruşturması kaynaklı idari işlemlere karşı tebliğ tarihinden itibaren idari itiraz ve altmış günlük hak düşürücü süre içinde İdare Mahkemesinde yürütmenin durdurulması istemli iptal davası açılabilir.',
  },
  {
    category: 'Trafik İdari Para Cezası',
    question:
      'İzmir’de trafik idari para cezasına itiraz süresi ve başvuru süreci nasıldır?',
    answer:
      'Trafik idari para cezası tutanaklarına karşı cezanın tebliğinden itibaren on beş gün içinde yetkili Sulh Ceza Hakimliğine gerekçeli itiraz dilekçesi ve kamera, radar veya ruhsat gibi deliller sunularak başvuru yapılabilir; ehliyete el koyma ve ceza puanı işlemlerinde de idari yargı veya hakimlik yolları değerlendirilir.',
  },
  {
    category: 'Bölgeler & Danışma',
    question:
      'Bayraklı, Karşıyaka, Menemen, Foça ve Çiğli bölgelerinde avukata nasıl danışabilirim?',
    answer:
      'Adalet Mahallesi Bayraklı’da bulunan büromuz; Karşıyaka, Menemen, Foça, Çiğli ve tüm İzmir genelinde yüz yüze veya çevrim içi hukuki danışmanlık hizmeti sunmaktadır. Sayfadaki danışmanlık talep formunu doldurarak ya da telefon ve WhatsApp hattımız üzerinden avukata danışmak istediğiniz konuyu iletebilirsiniz.',
  },
  {
    category: 'Ücretlendirme Esasları',
    question:
      'Hukuki danışmanlık ve dava vekalet ücretleri nasıl belirlenir?',
    answer:
      'Avukatlık danışmanlık ve dava vekalet ücretleri, Türkiye Barolar Birliği Avukatlık Asgari Ücret Tarifesi (AAÜT) alt sınırından az olmamak üzere İzmir Barosu tavsiye niteliğindeki ücret tarifesi, uyuşmazlığın niteliği ve harcanacak hukuki emek doğrultusunda ön görüşme sırasında şeffaf biçimde belirlenir.',
  },
  {
    category: 'Dijital Dava Takibi',
    question:
      'Dava dosyamın güncel aşamasını çevrim içi nasıl takip edebilirim?',
    answer:
      'Büromuz tarafından size iletilen dosya takip kodunu sayfadaki Dava Takibi bölümüne girerek güncel yargılama aşamasını, yaklaşan duruşma tarihini ve süreç adımlarını kişisel verileriniz korunarak anlık olarak görüntüleyebilirsiniz.',
  },
];

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section id="sss" className="py-20 lg:py-24 bg-white border-b border-[#E2E6EC]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#64748B] mb-3">
              Hukuki Bilgilendirme
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#0B192C] tracking-tight text-balance">
              Sıkça Sorulan Sorular
            </h2>
            <p className="text-sm sm:text-base text-[#475569] mt-3 leading-relaxed">
              Çalışma alanlarımız ve yargılama süreçlerine ilişkin en sık yöneltilen soruların temel hukuki yanıtlarını aşağıda bulabilirsiniz.
            </p>
            <p className="text-xs text-[#64748B] mt-4 leading-relaxed">
              Bu bölüm yalnızca genel bilgilendirme amacı taşır; somut olayınıza özel değerlendirme için ön görüşme talep edebilirsiniz.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#E2E6EC] border-y border-[#E2E6EC]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleItem(idx)}
                    className="w-full flex items-start justify-between gap-4 text-left group"
                  >
                    <div>
                      <span className="block text-xs font-medium text-[#64748B] mb-1">
                        {item.category}
                      </span>
                      <span className="text-base sm:text-lg font-medium text-[#0B192C] group-hover:text-[#1D3B61] transition-colors">
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-[#475569] shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0B192C]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <p className="mt-3 pr-8 text-sm sm:text-base text-[#475569] leading-relaxed">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

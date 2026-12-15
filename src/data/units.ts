// Açık Kimya — Ünite tanımları.
export type Track = 'lise' | 'universite' | 'ortak';

export interface Unit {
  slug: string;
  title: string;
  description: string;
  icon: string;
  level: 'Lise' | 'Üniversite' | 'Lise & Üniversite';
  track: Track;
  curriculumTag: string;
  color: string;
}

export const units: Unit[] = [
  {
    slug: 'atom-ve-periyodik-sistem',
    title: 'Atom ve Periyodik Sistem',
    description:
      'Altını kurşundan ayıran tek sayı nedir? Proton, izotop, kuantum orbitalleri (Aufbau/Hund) ve periyodik eğilimler.',
    icon: '⚛️',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT / AYT · Genel Kimya',
    color: '#0ca678',
  },
  {
    slug: 'kimyasal-baglar',
    title: 'Kimyasal Türler ve Bağlar',
    description:
      'Su molekülü neden 104,5° bükülmüştür ve oda sıcaklığında neden sıvıdır? İyonik–kovalent geçişi, VSEPR ve hidrojen bağı.',
    icon: '🧲',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT / AYT · Genel Kimya',
    color: '#1971c2',
  },
  {
    slug: 'mol-ve-stokiyometri',
    title: 'Mol Kavramı ve Stokiyometri',
    description:
      'Avogadro sayısı, kütle–mol–NŞA hacim köprüsü, tepkime denkleştirme, sınırlayıcı bileşen ve yüzde verim.',
    icon: '⚖️',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT / AYT · Genel Kimya',
    color: '#f08c00',
  },
  {
    slug: 'gazlar-ve-haller',
    title: 'Maddenin Hâlleri ve Gazlar',
    description:
      'İdeal gaz pistonu (PV = nRT), Dalton kısmi basıncı, Graham difüzyon yarışı ve P–T faz diyagramları.',
    icon: '🎈',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT / AYT · Fizikokimya',
    color: '#7048e8',
  },
  {
    slug: 'cozeltiler',
    title: 'Sıvı Çözeltiler ve Koligatif Özellikler',
    description:
      'Kışın buzlu yollara neden tuz serpilir? Molarite, seyreltme, çözünürlük eğrileri ve donma noktası alçalması.',
    icon: '🧪',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Genel Kimya',
    color: '#1098ad',
  },
  {
    slug: 'termokimya',
    title: 'Kimyasal Enerji ve Termokimya',
    description:
      'Tepkimeler neden ısı verir veya alır? Entalpi (ΔH), Hess Yasası, bağ enerjileri ve Gibbs serbest enerjisi (ΔG).',
    icon: '🔥',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Fizikokimya',
    color: '#e8590c',
  },
  {
    slug: 'tepkime-hizi',
    title: 'Kimyasal Tepkimelerde Hız',
    description:
      'Buzdolabı yemekleri nasıl korur, katalizör tepkimeyi nasıl hızlandırır? Aktifleşme enerjisi, hız yasası ve Arrhenius.',
    icon: '⏱️',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Fizikokimya',
    color: '#ae3ec9',
  },
  {
    slug: 'kimyasal-denge',
    title: 'Kimyasal Denge ve Çözünürlük (K_çç)',
    description:
      'Denge anında tepkime durur mu? Dinamik denge (K_c, K_p), Le Chatelier ilkesi ve ortak iyon etkisi.',
    icon: '🔄',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Fizikokimya',
    color: '#2b8a3e',
  },
  {
    slug: 'asit-baz-ph',
    title: 'Asitler, Bazlar ve pH',
    description:
      'Kanımızın pH’ı neden 7,4’te sabit kalır? Kuvvetli/zayıf asit–bazlar, tampon çözeltiler ve titrasyon eğrileri.',
    icon: '🧫',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT / AYT · Analitik Kimya',
    color: '#e03131',
  },
  {
    slug: 'elektrokimya',
    title: 'Elektrokimya ve Piller',
    description:
      'Telefon pilleri ve metal kaplama nasıl çalışır? Redoks, galvanik pil (Daniell), Nernst ve Faraday elektrolizi.',
    icon: '🔋',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Fizikokimya',
    color: '#d9480f',
  },
  {
    slug: 'organik-kimya',
    title: 'Organik Kimya Temelleri',
    description:
      'Karbon neden milyonlarca bileşik kurar? Hibritleşme (sp³, sp², sp), fonksiyonel gruplar, izomeri ve polimerler.',
    icon: '🌿',
    level: 'Lise',
    track: 'lise',
    curriculumTag: 'AYT · Organik Kimya',
    color: '#099268',
  },
  {
    slug: 'kuantum-kimyasi',
    title: 'Kuantum Kimyası ve Spektroskopi',
    description:
      'Sıvı oksijen neden mıknatısa yapışır? Hidrojen çizgi spektrumu, Moleküler Orbital (MO) teorisi ve Beer–Lambert yasası.',
    icon: '🌈',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · İleri Kimya',
    color: '#5f3dc4',
  },
  {
    slug: 'kati-hal-kristaller',
    title: 'Katı Hal ve Kristal Yapılar',
    description:
      'Elmas neden dünyadaki en sert maddeyken grafit kâğıda iz bırakır? SC/BCC/FCC birim hücreler, örgü enerjisi ve yarı iletken bant kuramı.',
    icon: '💎',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Anorganik & Malzeme',
    color: '#0b7285',
  },
  {
    slug: 'nukleer-kimya',
    title: 'Nükleer Kimya ve Radyoaktivite',
    description:
      '5.300 yıllık Ötzi’nin yaşı nasıl hesaplandı? Alfa/beta/gama bozunması, ¹⁴C yarı ömür tarihlemesi, kütle defekti, fisyon ve füzyon.',
    icon: '☢️',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Nükleer Kimya',
    color: '#e67700',
  },
  {
    slug: 'hidrokarbonlar-stereokimya',
    title: 'Hidrokarbonlar ve Stereokimya',
    description:
      'Nane ve kimyon kokusu neden aynı formüle sahiptir? Markovnikov katılması, R/S kiralite, enantiyomerler ve siklohekzan konformasyonları.',
    icon: '🧬',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · Organik Kimya I',
    color: '#2f9e44',
  },
  {
    slug: 'organik-mekanizmalar',
    title: 'Organik Tepkime Mekanizmaları',
    description:
      'Moleküller çarpıştığında yer değiştirme mi yoksa ayrılma mı kazanır? S_N2/S_N1, E2/E1, Zaitsev kuralı ve alkol yükseltgenmesi.',
    icon: '⚙️',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · Organik Kimya I–II',
    color: '#1c7ed6',
  },
  {
    slug: 'karbonil-aromatik',
    title: 'Karboniller ve Aromatik Kimya',
    description:
      'Muz ve ananas kokusu laboratuvarda nasıl sentezlenir? Aldehit–keton (Tollens), Fischer esterleşmesi, Hückel aromatikliği ve benzen EAS.',
    icon: '⬡',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · Organik Kimya II',
    color: '#9c36b5',
  },
  {
    slug: 'koordinasyon-kimyasi',
    title: 'Anorganik ve Koordinasyon Kimyası',
    description:
      'Yakut neden kırmızı, zümrüt neden yeşildir? Kompleks iyonlar, Kristal Alan Kuramı (Δ_o), şelat etkisi (EDTA) ve hemoglobin/klorofil.',
    icon: '👑',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · Anorganik Kimya',
    color: '#c2255c',
  },
  {
    slug: 'analitik-enstrumantal',
    title: 'Analitik ve Enstrümantal Kimya',
    description:
      'Bilinmeyen bir molekülün kimliği gözle görülmeden nasıl çözülür? IR, ¹H NMR, Kütle Spektrometrisi (MS) ve TLC/HPLC kromatografisi.',
    icon: '📡',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · Analitik Kimya',
    color: '#1864ab',
  },
  {
    slug: 'biyokimya',
    title: 'Biyokimya ve Yaşam Molekülleri',
    description:
      'Enzimler tepkimeleri milyonlarca kat nasıl hızlandırır? Amino asitler, protein katlanması, Michaelis–Menten kinetiği, ATP ve DNA baz eşleşmesi.',
    icon: '🧬',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'Üniversite · Biyokimya',
    color: '#087f5b',
  },
  {
    slug: 'yuzey-kimyasi-kataliz',
    title: 'Yüzey Kimyası, Kolloidler ve Kataliz',
    description:
      'Sabun yağı nasıl çözer, egzoz katalitik konvertörü zehirli gazları nasıl temizler? Langmuir izotermi, heterojen kataliz ve miseller.',
    icon: '🫧',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · Fizikokimya II',
    color: '#364fc7',
  },
  {
    slug: 'cevre-yesil-kimya',
    title: 'Çevre ve Yeşil Kimya',
    description:
      'Bir klor radikali 100.000 ozon molekülünü nasıl yok eder? Ozon döngüsü, sera gazı IR soğurması, okyanus asitlenmesi ve Atom Ekonomisi.',
    icon: '🌍',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT / Üniversite · Sürdürülebilir Kimya',
    color: '#2b8a3e',
  },
  {
    slug: 'istatistiksel-termodinamik',
    title: 'İstatistiksel Termodinamik ve Kimyasal Potansiyel',
    description:
      'Mikroskobik kuantum düzeyleri makroskobik sıcaklığı ve entropiyi nasıl doğurur? Boltzmann dağılımı, S = k_B ln W ve kimyasal potansiyel.',
    icon: '📊',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · İleri Fizikokimya',
    color: '#6741d9',
  },
  {
    slug: 'polimer-nanomalzeme',
    title: 'Polimer ve Nanomalzeme Kimyası',
    description:
      'Aynı altın nanoboyutta neden yakut kırmızısı olur? Camsı geçiş (T_g), 2023 Nobel Kuantum Noktaları, grafen, nanotüpler ve MOF kafesleri.',
    icon: '🔬',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · Malzeme & Nanokimya',
    color: '#0c8599',
  },
  {
    slug: 'organometalik-ilac-kimyasi',
    title: 'Organometalik ve İlaç (Medisinal) Kimya',
    description:
      'Modern ilaçlar nasıl sentezlenir ve ağızdan alınan bir molekül hedefe nasıl ulaşır? Ferrosen, 18-elektron kuralı, Suzuki–Miyaura ve Lipinski.',
    icon: '💊',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · Organometalik & Medisinal',
    color: '#c92a2a',
  },
];

export const getUnit = (slug: string) => units.find((u) => u.slug === slug);

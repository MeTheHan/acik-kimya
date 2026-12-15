// Açık Kimya — Prosedürel, Görsel & Teşhisli SAT Adaptif Sınav Motoru
import type { DiagramSpec } from './examDiagrams';

export type Difficulty = 1 | 2 | 3;

export interface Choice {
  text: string;
  diagnosis: string;
}

export interface GeneratedQuestion {
  id: string;
  unit: string;
  unitTitle: string;
  lessonId: string;
  difficulty: Difficulty;
  tag: string;
  diagram?: DiagramSpec;
  prompt: string;
  hint: string;
  choices: Choice[];
  answer: number;
  steps: string[];
  mistakeNote: string;
}

export class Rng {
  private s: number;
  constructor(seed: number) {
    this.s = (seed >>> 0) || 1337;
  }
  next(): number {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
  shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}

export function hashSeed(code: string): number {
  let h = 2166136261;
  for (let i = 0; i < code.length; i++) {
    h ^= code.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function randomSeedCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = 'AK-';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

const fmt = (n: number, d = 1) => {
  const r = Number(n.toFixed(d));
  return String(r === 0 ? 0 : r).replace('.', ',');
};

type Distractor = { val: number; diag: string };

function packChoices(
  rng: Rng,
  correctVal: number,
  distractors: Distractor[],
  unit: string,
  digits = 1,
): { choices: Choice[]; answer: number } {
  const u = unit ? ` ${unit}` : '';
  const correctStr = fmt(correctVal, digits) + u;
  const seen = new Set<string>([correctStr]);
  const wrongs: Choice[] = [];
  for (const d of distractors) {
    if (!Number.isFinite(d.val)) continue;
    const s = fmt(d.val, digits) + u;
    if (!seen.has(s)) {
      seen.add(s);
      wrongs.push({ text: s, diagnosis: d.diag });
    }
    if (wrongs.length === 3) break;
  }
  for (const m of [0.5, 2, 1.5, 0.25, 3, 1.25]) {
    if (wrongs.length === 3) break;
    const cand = correctVal === 0 ? m * 10 : correctVal * m;
    const s = fmt(cand, digits) + u;
    if (!seen.has(s)) {
      seen.add(s);
      wrongs.push({ text: s, diagnosis: 'İşlem adımında bir katsayı veya oran hatası yaptın.' });
    }
  }
  const correctChoice: Choice = { text: correctStr, diagnosis: 'Doğru kimyasal akıl yürütme ve hesaplama!' };
  const all = rng.shuffle([correctChoice, ...wrongs.slice(0, 3)]);
  return { choices: all, answer: all.indexOf(correctChoice) };
}

function packTextChoices(
  rng: Rng,
  correctText: string,
  distractors: { text: string; diag: string }[],
): { choices: Choice[]; answer: number } {
  const correctChoice: Choice = { text: correctText, diagnosis: 'Doğru kimyasal kavramsal akıl yürütme!' };
  const wrongs: Choice[] = distractors.slice(0, 3).map((d) => ({ text: d.text, diagnosis: d.diag }));
  const all = rng.shuffle([correctChoice, ...wrongs]);
  return { choices: all, answer: all.indexOf(correctChoice) };
}

type Generator = {
  id: string;
  unit: string;
  unitTitle: string;
  lessonId: string;
  difficulty: Difficulty;
  build: (rng: Rng) => Omit<GeneratedQuestion, 'id' | 'unit' | 'unitTitle' | 'lessonId' | 'difficulty'>;
};

// ============================================================================
// 12 PARAMETRİK KİMYA SORU JENERATÖRÜ (4 ÜNİTE × 3 ZORLUK)
// ============================================================================
export const GENERATORS: Generator[] = [
  // ======================== 1. ATOM VE PERİYODİK SİSTEM ========================
  {
    id: 'atm-ion-elec',
    unit: 'atom-ve-periyodik-sistem',
    unitTitle: 'Atom ve Periyodik Sistem',
    lessonId: 'atom-ve-periyodik-sistem/01-atom-modelleri-ve-izotoplar',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { sym: 'Al', Z: 13, A: 27, q: 3 },
        { sym: 'S', Z: 16, A: 32, q: -2 },
        { sym: 'Mg', Z: 12, A: 24, q: 2 },
        { sym: 'P', Z: 15, A: 31, q: -3 },
        { sym: 'Ca', Z: 20, A: 40, q: 2 },
      ]);
      const e = cfg.Z - cfg.q;
      const { choices, answer } = packChoices(
        rng,
        e,
        [
          { val: cfg.Z + cfg.q, diag: 'İyon yükü işaretini ters aldın! Katyon ($+$) elektron VERİR, anyon ($-$) elektron ALIR ($e^- = Z - q$).' },
          { val: cfg.A - cfg.Z, diag: 'Elektron sayısı yerine nötron sayısını ($A - Z$) hesapladın!' },
          { val: cfg.Z, diag: 'İyon yükünü dikkate almadan nötr atomun elektron sayısını seçtin!' },
        ],
        'elektron',
        0,
      );
      const qTxt = cfg.q > 0 ? `+${cfg.q}` : `${cfg.q}`;
      return {
        tag: 'İyon Elektron Sayısı',
        diagram: { type: 'atom-ion', sym: cfg.sym, Z: cfg.Z, A: cfg.A, q: cfg.q },
        prompt: `Sembolü verilen $^{${cfg.A}}_{${cfg.Z}}\\text{${cfg.sym}}^{${qTxt}}$ iyonunun toplam **elektron sayısı** ($e^-$) kaçtır?`,
        hint: 'İyon yükü $q = Z - e^- \\implies e^- = Z - q$.',
        choices,
        answer,
        steps: [
          `Proton sayısı $Z = ${cfg.Z}$ ve iyon yükü $q = ${qTxt}$.`,
          `$e^- = Z - q = ${cfg.Z} - (${cfg.q}) = ${e}$ elektron.`,
        ],
        mistakeNote: 'Artı yüklü katyon elektron vermiştir ($e^- < Z$); eksi yüklü anyon elektron almıştır ($e^- > Z$).',
      };
    },
  },
  {
    id: 'atm-shell-cap',
    unit: 'atom-ve-periyodik-sistem',
    unitTitle: 'Atom ve Periyodik Sistem',
    lessonId: 'atom-ve-periyodik-sistem/02-kuantum-sayilari-ve-orbitaller',
    difficulty: 2,
    build: (rng) => {
      const n = rng.pick([2, 3, 4]);
      const cap = 2 * n * n;
      const { choices, answer } = packChoices(
        rng,
        cap,
        [
          { val: n * n, diag: 'Orbital sayısını ($n^2$) buldun; her orbital $2$ elektron aldığı için $2n^2$ olmalı!' },
          { val: 2 * n, diag: '$n^2$ yerine $n$ kullandın; kabuk kapasitesi $2n^2$’dir.' },
          { val: cap + 2, diag: 'Kapasite formülü $2n^2$’dir.' },
        ],
        'elektron',
        0,
      );
      return {
        tag: 'Kuantum Kabuk Kapasitesi (2n²)',
        prompt: `Baş kuantum sayısı $n = ${n}$ olan enerji katmanında (kabuğunda) en fazla kaç **elektron** bulunabilir?`,
        hint: 'Bir katmanda $n^2$ orbital ve her orbitalde en fazla $2$ elektron vardır: $2n^2$.',
        choices,
        answer,
        steps: [
          `Orbital sayısı $= n^2 = ${n}^2 = ${n * n}$.`,
          `Maksimum elektron $= 2n^2 = 2 \\cdot ${n * n} = ${cap}$ elektron.`,
        ],
        mistakeNote: 'Pauli ilkesine göre her orbital en fazla 2 zıt spinli elektron taşır: toplam kapasite $2n^2$.',
      };
    },
  },
  {
    id: 'atm-isotope-avg',
    unit: 'atom-ve-periyodik-sistem',
    unitTitle: 'Atom ve Periyodik Sistem',
    lessonId: 'atom-ve-periyodik-sistem/01-atom-modelleri-ve-izotoplar',
    difficulty: 3,
    build: (rng) => {
      const cfg = rng.pick([
        { m1: 35, p1: 75, m2: 37, p2: 25, avg: 35.5 },
        { m1: 10, p1: 20, m2: 11, p2: 80, avg: 10.8 },
        { m1: 63, p1: 70, m2: 65, p2: 30, avg: 63.6 },
        { m1: 20, p1: 90, m2: 22, p2: 10, avg: 20.2 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.avg,
        [
          { val: (cfg.m1 + cfg.m2) / 2, diag: 'Bolluk yüzdeleri farklıyken doğrudan aritmetik ortalama $(m_1+m_2)/2$ alınmaz!' },
          { val: (cfg.m1 * cfg.p2 + cfg.m2 * cfg.p1) / 100, diag: 'İki izotopun yüzdelerini birbiriyle ters eşleştirdin!' },
          { val: cfg.m1, diag: 'İkinci izotopun katkısını hesaba katmadın.' },
        ],
        'akb',
        1,
      );
      return {
        tag: 'Ortalama Atom Kütlesi (İzotoplar)',
        prompt: `Doğada $\\%${cfg.p1}$ oranında kütle numarası $${cfg.m1}$ ve $\\%${cfg.p2}$ oranında kütle numarası $${cfg.m2}$ olan iki izotoptan oluşan bir elementin **ortalama atom kütlesi** kaç $\\text{akb}$’dir?`,
        hint: '$M_{\\text{ort}} = (m_1 \\cdot \\%_1 + m_2 \\cdot \\%_2) / 100$.',
        choices,
        answer,
        steps: [
          `Ağırlıklı ortalama: $M_{\\text{ort}} = \\dfrac{${cfg.m1} \\cdot ${cfg.p1} + ${cfg.m2} \\cdot ${cfg.p2}}{100} = ${fmt(cfg.avg, 1)}\\ \\text{akb}$.`,
        ],
        mistakeNote: 'Ortalama atom kütlesi her zaman doğada daha bol bulunan izotopun kütlesine daha yakındır.',
      };
    },
  },

  // ======================== 2. KİMYASAL TÜRLER VE BAĞLAR ========================
  {
    id: 'bnd-den',
    unit: 'kimyasal-baglar',
    unitTitle: 'Kimyasal Türler ve Bağlar',
    lessonId: 'kimyasal-baglar/01-iyonik-ve-kovalent-baglar',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { a: 'H', ena: 2.2, b: 'O', enb: 3.4, d: 1.2 },
        { a: 'Na', ena: 0.9, b: 'Cl', enb: 3.2, d: 2.3 },
        { a: 'C', ena: 2.5, b: 'F', enb: 4.0, d: 1.5 },
        { a: 'H', ena: 2.2, b: 'Cl', enb: 3.2, d: 1.0 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.d,
        [
          { val: cfg.ena + cfg.enb, diag: 'Elektronegatiflikleri çıkarmak yerine topladın!' },
          { val: (cfg.ena + cfg.enb) / 2, diag: 'Fark yerine ortalama aldın; bağ polaritesi $|\\text{EN}_B - \\text{EN}_A|$ ile ölçülür.' },
          { val: cfg.d * 2, diag: 'Farkı $2$ ile çarptın.' },
        ],
        '',
        1,
      );
      return {
        tag: 'Elektronegatiflik Farkı (ΔEN)',
        prompt: `Elektronegatiflik değerleri $\\text{${cfg.a}} = ${fmt(cfg.ena, 1)}$ ve $\\text{${cfg.b}} = ${fmt(cfg.enb, 1)}$ olduğuna göre $\\text{${cfg.a}}-\\text{${cfg.b}}$ bağının elektronegatiflik farkı ($\\Delta\\text{EN}$) kaçtır?`,
        hint: '$\\Delta\\text{EN} = |\\text{EN}_B - \\text{EN}_A|$.',
        choices,
        answer,
        steps: [
          `$\\Delta\\text{EN} = |${fmt(cfg.enb, 1)} - ${fmt(cfg.ena, 1)}| = ${fmt(cfg.d, 1)}$.`,
        ],
        mistakeNote: '$\\Delta\\text{EN} = 0$ apolar kovalent, $0 < \\Delta\\text{EN} < 1{,}7$ polar kovalent, $\\Delta\\text{EN} \\ge 1{,}7$ iyonik karakterdir.',
      };
    },
  },
  {
    id: 'bnd-vsepr-angle',
    unit: 'kimyasal-baglar',
    unitTitle: 'Kimyasal Türler ve Bağlar',
    lessonId: 'kimyasal-baglar/02-lewis-ve-vsepr-geometrisi',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { formula: 'H₂O', ax: 'AX₂E₂', angle: '104,5°', val: 104.5 },
        { formula: 'NH₃', ax: 'AX₃E', angle: '107°', val: 107 },
        { formula: 'CH₄', ax: 'AX₄', angle: '109,5°', val: 109.5 },
        { formula: 'BF₃', ax: 'AX₃', angle: '120°', val: 120 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.val,
        [
          { val: 180, diag: '$180^\\circ$ yalnızca doğrusal ($AX_2$, ör. $\\text{CO}_2$) moleküller içindir!' },
          { val: 90, diag: 'Bağ elektronları 3 boyutlu uzayda maksimum uzaklığa yerleşir; $90^\\circ$ değil!' },
          { val: cfg.val === 120 ? 109.5 : 120, diag: 'VSEPR sınıfının ($AX_mE_n$) bağ açısını karıştırdın!' },
        ],
        '°',
        1,
      );
      return {
        tag: 'VSEPR Bağ Açısı',
        diagram: { type: 'vsepr-mol', formula: cfg.formula, ax: cfg.ax, angle: '?°' },
        prompt: `VSEPR gösterimi **$${cfg.ax}$** olan **${cfg.formula}** molekülünün yaklaşık bağ açısı kaç derecedir?`,
        hint: 'Doğrusal $180^\\circ$, Üçgen düzlem $120^\\circ$, Dörtyüzlü $109{,}5^\\circ$, Piramit $107^\\circ$, Kırık doğru $104{,}5^\\circ$.',
        choices,
        answer,
        steps: [
          `${cfg.formula} molekülü $${cfg.ax}$ VSEPR sınıfındadır → bağ açısı yaklaşık $${fmt(cfg.val, 1)}^\\circ$.`,
        ],
        mistakeNote: 'Merkez atomdaki her ortaklanmamış elektron çifti ($E$) bağ açısını birkaç derece daha sıkıştırır.',
      };
    },
  },
  {
    id: 'bnd-lewis-elec',
    unit: 'kimyasal-baglar',
    unitTitle: 'Kimyasal Türler ve Bağlar',
    lessonId: 'kimyasal-baglar/02-lewis-ve-vsepr-geometrisi',
    difficulty: 3,
    build: (rng) => {
      const cfg = rng.pick([
        { name: 'CO₂', formula: '\\text{CO}_2', tot: 16, calc: '4 + 2(6)' },
        { name: 'NH₃', formula: '\\text{NH}_3', tot: 8, calc: '5 + 3(1)' },
        { name: 'CH₄', formula: '\\text{CH}_4', tot: 8, calc: '4 + 4(1)' },
        { name: 'SO₂', formula: '\\text{SO}_2', tot: 18, calc: '6 + 2(6)' },
        { name: 'CCl₄', formula: '\\text{CCl}_4', tot: 32, calc: '4 + 4(7)' },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.tot,
        [
          { val: cfg.tot / 2, diag: 'Toplam değerlik elektronu yerine elektron ÇİFTİ sayısını buldun!' },
          { val: cfg.tot + 2, diag: 'Grup numarası toplamında $2$ elektron fazla saydın.' },
          { val: cfg.tot - 2, diag: 'Grup numarası toplamında $2$ elektron eksik saydın.' },
        ],
        'elektron',
        0,
      );
      return {
        tag: 'Lewis Toplam Değerlik Elektronu',
        prompt: `$${cfg.formula}$ molekülünün Lewis nokta yapısını çizmek için kullanılacak **toplam değerlik elektronu** sayısı kaçtır? ($\\text{H}:1\\text{A}, \\text{C}:4\\text{A}, \\text{N}:5\\text{A}, \\text{O/S}:6\\text{A}, \\text{Cl}:7\\text{A}$)`,
        hint: 'Her atomun grup numarasını (değerlik elektronunu) atom sayısıyla çarpıp topla.',
        choices,
        answer,
        steps: [
          `Toplam değerlik elektronu: $${cfg.calc} = ${cfg.tot}$ elektron.`,
        ],
        mistakeNote: 'Lewis yapısı çizmenin ilk adımı daima tüm atomların değerlik elektronlarını doğru toplamaktır.',
      };
    },
  },

  // ======================== 3. MOL KAVRAMI VE STOKİYOMETRİ ========================
  {
    id: 'mol-mass',
    unit: 'mol-ve-stokiyometri',
    unitTitle: 'Mol Kavramı ve Stokiyometri',
    lessonId: 'mol-ve-stokiyometri/01-mol-ve-avogadro',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { name: 'H₂O', ma: 18 },
        { name: 'CO₂', ma: 44 },
        { name: 'CH₄', ma: 16 },
        { name: 'O₂', ma: 32 },
      ]);
      const n = rng.pick([0.5, 1.5, 2, 3, 4]);
      const m = n * cfg.ma;
      const { choices, answer } = packChoices(
        rng,
        n,
        [
          { val: m * cfg.ma, diag: 'Mol kütlesine bölmek yerine çarptın! $n = m / M_A$.' },
          { val: cfg.ma / m, diag: 'Pay ile paydayı ters çevirdin ($M_A / m$ yerine $m / M_A$).' },
          { val: n * 2, diag: 'Oranlama adımında $2$ kat kayma yaptın.' },
        ],
        'mol',
        1,
      );
      return {
        tag: 'Mol Sayısı Hesabı (n = m / M_A)',
        prompt: `Mol kütlesi $M_A = ${cfg.ma}\\ \\text{g/mol}$ olan **${cfg.name}** maddesinden $m = ${fmt(m, 0)}\\ \\text{g}$ alınıyor. Bu örnek kaç **mol**dür?`,
        hint: '$n = m / M_A$.',
        choices,
        answer,
        steps: [
          `Mol sayısı: $n = \\dfrac{m}{M_A} = \\dfrac{${fmt(m, 0)}}{${cfg.ma}} = ${fmt(n, 1)}\\ \\text{mol}$.`,
        ],
        mistakeNote: 'Gramdan mole geçerken her zaman mol kütlesine ($M_A$) bölünür.',
      };
    },
  },
  {
    id: 'mol-limiting',
    unit: 'mol-ve-stokiyometri',
    unitTitle: 'Mol Kavramı ve Stokiyometri',
    lessonId: 'mol-ve-stokiyometri/03-sinirlayici-bilesen-ve-verim',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { h2: 6, o2: 5, prod: 6, lim: 'H₂' },
        { h2: 10, o2: 3, prod: 6, lim: 'O₂' },
        { h2: 8, o2: 6, prod: 8, lim: 'H₂' },
        { h2: 12, o2: 4, prod: 8, lim: 'O₂' },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.prod,
        [
          { val: cfg.h2 + cfg.o2, diag: 'Girenlerin mollerini doğrudan topladın; oysa oluşan ürünü sınırlayıcı bileşen belirler!' },
          { val: cfg.lim === 'H₂' ? cfg.o2 * 2 : cfg.h2, diag: 'Sınırlayıcı bileşen yerine artan (aşırı) maddeye göre ürün hesapladın!' },
          { val: cfg.prod / 2, diag: '$\\text{H}_2\\text{O}$ katsayısı $2$ olduğu için mol oranını yarıya böldün.' },
        ],
        'mol',
        0,
      );
      return {
        tag: 'Sınırlayıcı Bileşen Stokiyometrisi',
        diagram: { type: 'mole-rxn', h2: cfg.h2, o2: cfg.o2 },
        prompt: `$2\\text{H}_2 + \\text{O}_2 \\to 2\\text{H}_2\\text{O}$ tepkimesinde $${cfg.h2}\\ \\text{mol}\\ \\text{H}_2$ ve $${cfg.o2}\\ \\text{mol}\\ \\text{O}_2$ tam verimle tepkimeye giriyor. En fazla kaç mol $\\text{H}_2\\text{O}$ oluşur?`,
        hint: 'Her girenin molünü katsayısına böl ($n_{\\text{H}_2}/2$ vs $n_{\\text{O}_2}/1$); küçük olan sınırlayıcıdır!',
        choices,
        answer,
        steps: [
          `Katsayı oranları: $\\text{H}_2 \\to ${cfg.h2}/2 = ${cfg.h2 / 2}$, $\\text{O}_2 \\to ${cfg.o2}/1 = ${cfg.o2}$.`,
          `Küçük olan **${cfg.lim}** sınırlayıcıdır → oluşan ürün $= ${cfg.prod}\\ \\text{mol}\\ \\text{H}_2\\text{O}$.`,
        ],
        mistakeNote: 'Ürün miktarı daima önce tükenen sınırlayıcı bileşene göre hesaplanır.',
      };
    },
  },
  {
    id: 'mol-yield',
    unit: 'mol-ve-stokiyometri',
    unitTitle: 'Mol Kavramı ve Stokiyometri',
    lessonId: 'mol-ve-stokiyometri/03-sinirlayici-bilesen-ve-verim',
    difficulty: 3,
    build: (rng) => {
      const theo = rng.pick([20, 40, 50, 80, 100]);
      const pct = rng.pick([60, 75, 80, 90]);
      const real = (theo * pct) / 100;
      const { choices, answer } = packChoices(
        rng,
        real,
        [
          { val: (theo * 100) / pct, diag: 'Verim yüzdesiyle çarpmak yerine böldün; gerçek verim teorikten büyük olamaz!' },
          { val: theo - real, diag: 'Elde edilen ürün yerine kaybedilen (eksik kalan) miktarı buldun!' },
          { val: theo, diag: 'Yüzde verimi uygulamadan doğrudan teorik verimi seçtin.' },
        ],
        'g',
        1,
      );
      return {
        tag: 'Yüzde Verim Hesabı',
        prompt: `Teorik olarak $${theo}\\ \\text{g}$ ürün oluşması beklenen bir kimyasal sentez $\\%${pct}$ verimle gerçekleşiyor. Laboratuvarda gerçekte kaç gram ürün elde edilir?`,
        hint: '$\\text{Gerçek Verim} = \\text{Teorik Verim} \\times (\\%\\text{Verim} / 100)$.',
        choices,
        answer,
        steps: [
          `$m_{\\text{gerçek}} = ${theo} \\cdot \\dfrac{${pct}}{100} = ${fmt(real, 1)}\\ \\text{g}$.`,
        ],
        mistakeNote: 'Gerçek verim her zaman teorik verimden küçük veya ona eşittir ($\\%\\text{Verim} \\le 100$).',
      };
    },
  },

  // ======================== 4. MADDENİN HÂLLERİ VE GAZLAR ========================
  {
    id: 'gas-pv-nrt',
    unit: 'gazlar-ve-haller',
    unitTitle: 'Maddenin Hâlleri ve Gazlar',
    lessonId: 'gazlar-ve-haller/01-ideal-gaz-yasasi',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { n: 2, T: 273, V: 11.2, P: 4 },
        { n: 1, T: 273, V: 5.6, P: 4 },
        { n: 3, T: 273, V: 22.4, P: 3 },
        { n: 2, T: 546, V: 22.4, P: 4 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.P,
        [
          { val: cfg.P / 2, diag: 'Mol veya sıcaklık katsayısında $2$ kat eksik hesapladın.' },
          { val: cfg.P * 2, diag: 'Hacim oranında $2$ kat fazla hesapladın.' },
          { val: cfg.n * cfg.V, diag: '$PV = nRT$ denkleminde $V$’ye bölmek yerine çarptın!' },
        ],
        'atm',
        1,
      );
      return {
        tag: 'İdeal Gaz Yasası (PV = nRT)',
        diagram: { type: 'gas-piston', n: cfg.n, T: cfg.T, V: cfg.V },
        prompt: `$V = ${fmt(cfg.V, 1)}\\ \\text{L}$ hacimli kapalı kapta $T = ${cfg.T}\\ \\text{K}$ sıcaklıkta $n = ${cfg.n}\\ \\text{mol}$ ideal gaz bulunuyor. Gazın basıncı kaç $\\text{atm}$’dir? ($R = \\frac{22{,}4}{273}$)`,
        hint: '$P = n R T / V$.',
        choices,
        answer,
        steps: [
          `$P = \\dfrac{n R T}{V} = \\dfrac{${cfg.n} \\cdot (22{,}4/273) \\cdot ${cfg.T}}{${fmt(cfg.V, 1)}} = ${cfg.P}\\ \\text{atm}$.`,
        ],
        mistakeNote: '$T$ değeri $273$’ün katıysa $R = 22{,}4/273$, $300$’ün katıysa $R = 0{,}082$ seçmek işlemi çok hızlandırır!',
      };
    },
  },
  {
    id: 'gas-dalton',
    unit: 'gazlar-ve-haller',
    unitTitle: 'Maddenin Hâlleri ve Gazlar',
    lessonId: 'gazlar-ve-haller/02-kismi-basinc-ve-difuzyon',
    difficulty: 2,
    build: (rng) => {
      const n1 = rng.pick([2, 3, 4]);
      const n2 = rng.pick([2, 3, 6]);
      const nTot = n1 + n2;
      const mult = rng.pick([1, 2, 3]);
      const Ptot = nTot * mult;
      const P1 = n1 * mult;
      const { choices, answer } = packChoices(
        rng,
        P1,
        [
          { val: n2 * mult, diag: 'İstenen gaz yerine diğer gazın kısmi basıncını hesapladın!' },
          { val: Ptot / 2, diag: 'Mol sayıları farklıyken toplam basıncı doğrudan ikiye böldün!' },
          { val: Ptot, diag: 'Kısmi basınç yerine toplam basıncı seçtin.' },
        ],
        'atm',
        1,
      );
      return {
        tag: 'Dalton Kısmi Basınç Yasası',
        prompt: `Sabit sıcaklıkta bir kapta $${n1}\\ \\text{mol}\\ \\text{He}$ ve $${n2}\\ \\text{mol}\\ \\text{N}_2$ gazları toplam $P_{\\text{top}} = ${Ptot}\\ \\text{atm}$ basınç yapıyor. $\\text{He}$ gazının **kısmi basıncı** kaç $\\text{atm}$’dir?`,
        hint: '$P_{\\text{He}} = (n_{\\text{He}} / n_{\\text{top}}) \\cdot P_{\\text{top}}$.',
        choices,
        answer,
        steps: [
          `Toplam mol: $n_{\\text{top}} = ${n1} + ${n2} = ${nTot}\\ \\text{mol}$.`,
          `$P_{\\text{He}} = \\dfrac{${n1}}{${nTot}} \\cdot ${Ptot} = ${P1}\\ \\text{atm}$.`,
        ],
        mistakeNote: 'Bir gazın kısmi basıncı kendi mol kesri ($n_i / n_{\\text{top}}$) ile toplam basıncın çarpımıdır.',
      };
    },
  },
  {
    id: 'gas-graham',
    unit: 'gazlar-ve-haller',
    unitTitle: 'Maddenin Hâlleri ve Gazlar',
    lessonId: 'gazlar-ve-haller/02-kismi-basinc-ve-difuzyon',
    difficulty: 3,
    build: (rng) => {
      const cfg = rng.pick([
        { g1: '\\text{He}', m1: 4, g2: '\\text{SO}_2', m2: 64, r: 4 },
        { g1: '\\text{H}_2', m1: 2, g2: '\\text{O}_2', m2: 32, r: 4 },
        { g1: '\\text{CH}_4', m1: 16, g2: '\\text{SO}_2', m2: 64, r: 2 },
        { g1: '\\text{He}', m1: 4, g2: '\\text{CH}_4', m2: 16, r: 2 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.r,
        [
          { val: cfg.m2 / cfg.m1, diag: 'Graham yasasındaki KAREKÖKÜ almayı unutup doğrudan $M_2/M_1$ oranını seçtin!' },
          { val: 1 / cfg.r, diag: 'Ağır gaz daha hızlıymış gibi oranı ters çevirdin! Hafif gaz daha hızlıdır.' },
          { val: cfg.r * 2, diag: 'Karekök hesabında $2$ kat kayma yaptın.' },
        ],
        'kat',
        1,
      );
      return {
        tag: 'Graham Difüzyon Yasası',
        prompt: `Aynı sıcaklıkta $${cfg.g1}$ ($M_1 = ${cfg.m1}$) gazının difüzyon hızı, $${cfg.g2}$ ($M_2 = ${cfg.m2}$) gazının difüzyon hızının kaç **katıdır**?`,
        hint: 'Graham Yasası: $v_1 / v_2 = \\sqrt{M_2 / M_1}$.',
        choices,
        answer,
        steps: [
          `$\\dfrac{v_1}{v_2} = \\sqrt{\\dfrac{M_2}{M_1}} = \\sqrt{\\dfrac{${cfg.m2}}{${cfg.m1}}} = \\sqrt{${cfg.m2 / cfg.m1}} = ${cfg.r}$ katıdır.`,
        ],
        mistakeNote: 'Aynı sıcaklıkta gazların yayılma hızı, mol kütlelerinin **kareköküyle ters** orantılıdır!',
      };
    },
  },

  // ======================== 5. SIVI ÇÖZELTİLER VE KOLİGATİF ========================
  {
    id: 'sol-dilute',
    unit: 'cozeltiler',
    unitTitle: 'Sıvı Çözeltiler ve Koligatif Özellikler',
    lessonId: 'cozeltiler/01-molarite-ve-seyreltme',
    difficulty: 1,
    build: (rng) => {
      const M1 = rng.pick([2, 3, 4, 6]);
      const V1 = rng.pick([100, 150, 200]);
      const mult = rng.pick([2, 3, 4]);
      const V2 = V1 * mult;
      const M2 = M1 / mult;
      const { choices, answer } = packChoices(
        rng,
        M2,
        [
          { val: M1 * mult, diag: 'Su eklenince çözelti seyrelir — molarite artmaz, AZALIR ($M_2 = M_1 V_1 / V_2$)!' },
          { val: M1 - 1, diag: 'Oranlamak yerine çıkarma yaptın.' },
          { val: M1, diag: 'Hacim artarken molarite sabit kalmaz.' },
        ],
        'M',
        2,
      );
      return {
        tag: 'Çözelti Seyreltme (M₁V₁ = M₂V₂)',
        diagram: { type: 'molar-beaker', M1, V1, V2 },
        prompt: `$M_1 = ${M1}\\ \\text{M}$ derişimli $V_1 = ${V1}\\ \\text{mL}$ sulu çözeltiye saf su eklenerek toplam hacim $V_2 = ${V2}\\ \\text{mL}$’ye tamamlanıyor. Yeni molarite $M_2$ kaç $\\text{M}$ olur?`,
        hint: 'Seyreltmede çözünen molü sabit kalır: $M_1 V_1 = M_2 V_2$.',
        choices,
        answer,
        steps: [
          `$M_2 = \\dfrac{M_1 V_1}{V_2} = \\dfrac{${M1} \\cdot ${V1}}{${V2}} = ${fmt(M2, 2)}\\ \\text{M}$.`,
        ],
        mistakeNote: 'Hacim kaç katına çıkarsa molarite tam o kadar kat azalır.',
      };
    },
  },
  {
    id: 'sol-curve',
    unit: 'cozeltiler',
    unitTitle: 'Sıvı Çözeltiler ve Koligatif Özellikler',
    lessonId: 'cozeltiler/02-cozunurluk-ve-sicaklik',
    difficulty: 2,
    build: (rng) => {
      const sHot = rng.pick([60, 70, 80, 90]);
      const sCold = rng.pick([20, 30, 40]);
      const mult = rng.pick([2, 3, 4]); // 200g, 300g, 400g su
      const water = mult * 100;
      const precip = (sHot - sCold) * mult;
      const { choices, answer } = packChoices(
        rng,
        precip,
        [
          { val: sHot - sCold, diag: `$100\\ \\text{g}$ su için çökeni buldun; oysa kapta $${water}\\ \\text{g}$ su ($${mult}$ katı) var!` },
          { val: sHot * mult, diag: 'Soğukta hâlâ çözünmüş kalan tuzu ($s_{\\text{soğuk}}$) çıkarmayı unuttun!' },
          { val: sCold * mult, diag: 'Çöken miktarı değil, soğukta çözünmüş kalan miktarı buldun!' },
        ],
        'g',
        0,
      );
      return {
        tag: 'Çözünürlük ve Soğutma Çökeltisi',
        prompt: `$60^\\circ\\text{C}$’de çözünürlüğü $${sHot}\\ \\text{g}/100\\ \\text{g su}$, $20^\\circ\\text{C}$’de ise $${sCold}\\ \\text{g}/100\\ \\text{g su}$ olan bir tuzun $60^\\circ\\text{C}$’de $${water}\\ \\text{g}$ su ile hazırlanan doygun çözeltisi $20^\\circ\\text{C}$’ye soğutuluyor. Kaç gram tuz çöker?`,
        hint: `Önce $100\\ \\text{g}$ suda çökeni ($${sHot} - ${sCold}$) bul, sonra $${mult}$ ile çarp.`,
        choices,
        answer,
        steps: [
          `$100\\ \\text{g}$ suda çöken: $${sHot} - ${sCold} = ${sHot - sCold}\\ \\text{g}$.`,
          `$${water}\\ \\text{g}$ suda çöken: $${mult} \\times ${sHot - sCold} = ${precip}\\ \\text{g}$.`,
        ],
        mistakeNote: 'Çözünürlük daima $100\\ \\text{g}$ çözücü bazındadır; sorudaki su kütlesiyle oranlamayı unutma!',
      };
    },
  },
  {
    id: 'sol-collig',
    unit: 'cozeltiler',
    unitTitle: 'Sıvı Çözeltiler ve Koligatif Özellikler',
    lessonId: 'cozeltiler/03-koligatif-ozellikler',
    difficulty: 3,
    build: (rng) => {
      const cfg = rng.pick([
        { name: '\\text{NaCl}', i: 2 },
        { name: '\\text{CaCl}_2', i: 3 },
        { name: '\\text{AlCl}_3', i: 4 },
      ]);
      const m = rng.pick([1, 2]);
      const dTk = 0.52 * m * cfg.i;
      const { choices, answer } = packChoices(
        rng,
        dTk,
        [
          { val: 0.52 * m, diag: `İyon sayısı ($i = ${cfg.i}$) ile çarpmayı unuttun! $${cfg.name}$ suda $${cfg.i}$ iyon verir.` },
          { val: 1.86 * m * cfg.i, diag: 'Kaynama sabiti ($0{,}52$) yerine donma sabitini ($1{,}86$) kullandın!' },
          { val: dTk / 2, diag: 'Çarpım adımında $2$ kat eksik buldun.' },
        ],
        '°C',
        2,
      );
      return {
        tag: 'Koligatif Kaynama Yükselmesi',
        prompt: `$m = ${m}\\ \\text{mol/kg}$ derişimli sulu $${cfg.name}$ ($i = ${cfg.i}$) çözeltisinin kaynama noktası yükselmesi ($\\Delta T_k$) kaç $^\\circ\\text{C}$’dir? ($K_k = 0{,}52\\ ^\\circ\\text{C/m}$)`,
        hint: '$\\Delta T_k = K_k \\cdot m \\cdot i$.',
        choices,
        answer,
        steps: [
          `$\\Delta T_k = 0{,}52 \\cdot ${m} \\cdot ${cfg.i} = ${fmt(dTk, 2)}^\\circ\\text{C}$.`,
        ],
        mistakeNote: 'Elektrolit tuzlarda van ’t Hoff iyon sayısı ($i$) ile çarpmayı asla unutma!',
      };
    },
  },

  // ======================== 6. TERMOKİMYA ========================
  {
    id: 'thm-dh-prof',
    unit: 'termokimya',
    unitTitle: 'Kimyasal Enerji ve Termokimya',
    lessonId: 'termokimya/01-entalpi-ekzotermik-endotermik',
    difficulty: 1,
    build: (rng) => {
      const hg = rng.pick([40, 60, 80, 100]);
      const hu = rng.pick([20, 30, 50, 90, 110].filter((x) => x !== hg));
      const dH = hu - hg;
      const { choices, answer } = packChoices(
        rng,
        dH,
        [
          { val: hg - hu, diag: 'İşaret ters! $\\Delta H = H_{\\text{ürün}} - H_{\\text{giren}}$ (giren − ürün değil!).' },
          { val: hg + hu, diag: 'Enerjileri çıkarmak yerine topladın!' },
          { val: hu, diag: 'Fark yerine yalnızca ürün enerjisini seçtin.' },
        ],
        'kJ',
        0,
      );
      return {
        tag: 'Entalpi Değişimi (ΔH)',
        diagram: { type: 'enthalpy-prof', hg, hu },
        prompt: `Potansiyel enerji diyagramında girenlerin enerjisi $H_g = ${hg}\\ \\text{kJ}$ ve ürünlerin enerjisi $H_ü = ${hu}\\ \\text{kJ}$ veriliyor. Tepkimenin entalpi değişimi ($\\Delta H$) kaç $\\text{kJ}$’dir?`,
        hint: '$\\Delta H = H_{\\text{ürün}} - H_{\\text{giren}}$.',
        choices,
        answer,
        steps: [
          `$\\Delta H = ${hu} - ${hg} = ${dH > 0 ? '+' : ''}${dH}\\ \\text{kJ}$ (${dH < 0 ? 'ekzotermik' : 'endotermik'}).`,
        ],
        mistakeNote: 'Ürünler aşağıdaysa $\\Delta H < 0$ (ekzotermik), yukarıdaysa $\\Delta H > 0$ (endotermik).',
      };
    },
  },
  {
    id: 'thm-hess',
    unit: 'termokimya',
    unitTitle: 'Kimyasal Enerji ve Termokimya',
    lessonId: 'termokimya/02-hess-yasasi-ve-bag-enerjisi',
    difficulty: 2,
    build: (rng) => {
      const h1 = rng.pick([-120, -100, -80, 40]);
      const h2 = rng.pick([60, 90, 110, 150]);
      // A -> B (h1), C -> B (h2) => A -> C = h1 - h2
      const net = h1 - h2;
      const { choices, answer } = packChoices(
        rng,
        net,
        [
          { val: h1 + h2, diag: 'İkinci tepkimeyi ($\\text{C} \\to \\text{B}$) ters çevirmeden doğrudan topladın!' },
          { val: h2 - h1, diag: 'Birinci tepkimeyi yanlışlıkla ters çevirdin!' },
          { val: -net, diag: 'Sonucun işaretini ters yazdın.' },
        ],
        'kJ',
        0,
      );
      return {
        tag: 'Hess Yasası (Ters Çevir & Topla)',
        prompt: `$(1)\\ \\text{A} \\to \\text{B},\\ \\Delta H_1 = ${h1}\\ \\text{kJ}$ ve $(2)\\ \\text{C} \\to \\text{B},\\ \\Delta H_2 = +${h2}\\ \\text{kJ}$ olduğuna göre $\\text{A} \\to \\text{C}$ tepkimesinin $\\Delta H$ değeri kaç $\\text{kJ}$’dir?`,
        hint: '2. tepkimeyi ters çevir ($\\text{B} \\to \\text{C},\\ -\\Delta H_2$) ve 1. tepkimeyle topla!',
        choices,
        answer,
        steps: [
          `(2) ters çevrilir: $\\text{B} \\to \\text{C},\\ \\Delta H_2' = -${h2}\\ \\text{kJ}$.`,
          `Topla: $\\Delta H_{\\text{net}} = (${h1}) + (-${h2}) = ${net}\\ \\text{kJ}$.`,
        ],
        mistakeNote: 'Bir tepkime ters çevrildiğinde $\\Delta H$ işaret değiştirir!',
      };
    },
  },
  {
    id: 'thm-gibbs',
    unit: 'termokimya',
    unitTitle: 'Kimyasal Enerji ve Termokimya',
    lessonId: 'termokimya/03-gibbs-serbest-enerjisi',
    difficulty: 3,
    build: (rng) => {
      const dH = rng.pick([40, 60, 80, 100]);
      const dSJ = rng.pick([100, 200, 250]); // J/K -> 0.1, 0.2, 0.25 kJ/K
      const T = rng.pick([400, 500, 600]);
      const dG = dH - T * (dSJ / 1000);
      const { choices, answer } = packChoices(
        rng,
        dG,
        [
          { val: dH + T * (dSJ / 1000), diag: 'Formülde $\\Delta H + T\\Delta S$ değil, $\\Delta H - T\\Delta S$ (eksi) vardır!' },
          { val: dH - T * dSJ, diag: '$\\Delta S$’yi $\\text{J/K}$’den $1000$’e bölüp $\\text{kJ/K}$’ye çevirmeyi unuttun!' },
          { val: dH - dSJ, diag: 'Sıcaklık $T$ ile çarpmayı unuttun!' },
        ],
        'kJ/mol',
        1,
      );
      return {
        tag: 'Gibbs Serbest Enerjisi (ΔG)',
        prompt: `$\\Delta H = +${dH}\\ \\text{kJ/mol}$ ve $\\Delta S = +${dSJ}\\ \\text{J/(mol}\\cdot\\text{K)}$ olan bir tepkimenin $T = ${T}\\ \\text{K}$’deki Gibbs serbest enerjisi ($\\Delta G$) kaç $\\text{kJ/mol}$’dür?`,
        hint: 'Önce $\\Delta S$’yi $1000$’e böl ($\\text{kJ/K}$), sonra $\\Delta G = \\Delta H - T\\Delta S$.',
        choices,
        answer,
        steps: [
          `$\\Delta S = ${dSJ}/1000 = ${fmt(dSJ / 1000, 2)}\\ \\text{kJ/(mol}\\cdot\\text{K)}$.`,
          `$\\Delta G = ${dH} - (${T} \\cdot ${fmt(dSJ / 1000, 2)}) = ${fmt(dG, 1)}\\ \\text{kJ/mol}$.`,
        ],
        mistakeNote: '$\\Delta H$ ($\text{kJ}$) ile $\\Delta S$ ($\text{J/K}$) birimlerini mutlaka eşitle ($\\div 1000$)!',
      };
    },
  },

  // ======================== 7. TEPKİME HIZI ========================
  {
    id: 'kin-ea-dh',
    unit: 'tepkime-hizi',
    unitTitle: 'Kimyasal Tepkimelerde Hız',
    lessonId: 'tepkime-hizi/01-carpisma-teorisi-ve-aktivasyon',
    difficulty: 1,
    build: (rng) => {
      const eai = rng.pick([60, 75, 85, 95]);
      const eag = rng.pick([40, 50, 110, 125].filter((x) => x !== eai));
      const dH = eai - eag;
      const { choices, answer } = packChoices(
        rng,
        dH,
        [
          { val: eag - eai, diag: 'Formül $E_{ag} - E_{ai}$ değil, $\\Delta H = E_{ai} - E_{ag}$’dir!' },
          { val: eai + eag, diag: 'İleri ve geri aktifleşme enerjileri çıkarılır, toplanmaz!' },
          { val: eai, diag: '$\\Delta H$ yerine ileri aktifleşme enerjisini seçtin.' },
        ],
        'kJ',
        0,
      );
      return {
        tag: 'Aktifleşme Enerjisinden ΔH',
        diagram: { type: 'rate-ea', eai, eag },
        prompt: `Bir tepkimenin ileri aktifleşme enerjisi $E_{ai} = ${eai}\\ \\text{kJ}$, geri aktifleşme enerjisi $E_{ag} = ${eag}\\ \\text{kJ}$’dir. Tepkimenin $\\Delta H$ değeri kaç $\\text{kJ}$’dir?`,
        hint: '$\\Delta H = E_{a,\\text{ileri}} - E_{a,\\text{geri}}$.',
        choices,
        answer,
        steps: [
          `$\\Delta H = E_{ai} - E_{ag} = ${eai} - ${eag} = ${dH > 0 ? '+' : ''}${dH}\\ \\text{kJ}$.`,
        ],
        mistakeNote: 'Katalizör $E_{ai}$ ve $E_{ag}$’yi eşit düşürdüğü için $\\Delta H = E_{ai} - E_{ag}$ değişmez.',
      };
    },
  },
  {
    id: 'kin-rate-vol',
    unit: 'tepkime-hizi',
    unitTitle: 'Kimyasal Tepkimelerde Hız',
    lessonId: 'tepkime-hizi/02-hiz-denklemi-ve-derece',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { eq: 'k[X]^2[Y]', deg: 3, mult: 2, ans: 8 },
        { eq: 'k[X][Y]', deg: 2, mult: 3, ans: 9 },
        { eq: 'k[X]^2', deg: 2, mult: 2, ans: 4 },
        { eq: 'k[X]^2[Y]^2', deg: 4, mult: 2, ans: 16 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.ans,
        [
          { val: cfg.mult * cfg.deg, diag: 'Üs almak ($k^n$) yerine dereceyle çarptın ($k \\cdot n$)!' },
          { val: cfg.mult, diag: 'Tepkime derecesini ($n = ' + cfg.deg + '$) üs olarak almayı unuttun!' },
          { val: 1 / cfg.ans, diag: 'Hacim küçülünce derişim ve hız AZALMAZ, ARTAR!' },
        ],
        'kat',
        0,
      );
      return {
        tag: 'Hız Yasası ve Hacim Değişimi',
        prompt: `Gaz fazındaki bir tepkimenin hız denklemi $r = ${cfg.eq}$’dir. Sabit sıcaklıkta kabın hacmi **$${cfg.mult}$ kat küçültülürse** tepkime hızı kaç katına çıkar?`,
        hint: `Hacim $${cfg.mult}$ kat küçülürse tüm derişimler $${cfg.mult}$ katına çıkar: hız $${cfg.mult}^{\\text{derece}}$ kat artar.`,
        choices,
        answer,
        steps: [
          `Toplam derece $n = ${cfg.deg}$; tüm derişimler $${cfg.mult}$ katına çıkar.`,
          `Yeni hız: $${cfg.mult}^{${cfg.deg}} = ${cfg.ans}$ katına çıkar.`,
        ],
        mistakeNote: 'Hacim $k$ kat küçülünce gaz tepkime hızı $k^{\\text{toplam derece}}$ katına çıkar.',
      };
    },
  },
  {
    id: 'kin-temp-rule',
    unit: 'tepkime-hizi',
    unitTitle: 'Kimyasal Tepkimelerde Hız',
    lessonId: 'tepkime-hizi/03-arrhenius-ve-katalizor',
    difficulty: 3,
    build: (rng) => {
      const stepsN = rng.pick([2, 3, 4]);
      const t1 = 20;
      const t2 = t1 + stepsN * 10;
      const r0 = rng.pick([0.05, 0.1, 0.2]);
      const r = r0 * Math.pow(2, stepsN);
      const { choices, answer } = packChoices(
        rng,
        r,
        [
          { val: r0 * (2 * stepsN), diag: `Üstel artış ($2^{${stepsN}}$) yerine doğrusal ($2 \\times ${stepsN}$) çarptın!` },
          { val: r0 * Math.pow(2, stepsN - 1), diag: 'Sıcaklık adım sayısında 1 adım eksik saydın.' },
          { val: r0 / Math.pow(2, stepsN), diag: 'Sıcaklık artınca hız azalmaz, ARTAR!' },
        ],
        'M/s',
        2,
      );
      return {
        tag: 'Sıcaklık Artışıyla Üstel Hızlanma',
        prompt: `$${t1}^\\circ\\text{C}$’de hızı $r_0 = ${fmt(r0, 2)}\\ \\text{M/s}$ olan bir tepkimenin hızı her $10^\\circ\\text{C}$ artışta $2$ katına çıkıyor. Sıcaklık $${t2}^\\circ\\text{C}$’ye çıkarıldığında hız kaç $\\text{M/s}$ olur?`,
        hint: `$\\Delta T / 10 = ${stepsN}$ adım $\\implies r = r_0 \\cdot 2^{${stepsN}}$.`,
        choices,
        answer,
        steps: [
          `Adım sayısı: $(${t2} - ${t1})/10 = ${stepsN}$.`,
          `$r = ${fmt(r0, 2)} \\cdot 2^{${stepsN}} = ${fmt(r, 2)}\\ \\text{M/s}$.`,
        ],
        mistakeNote: 'Sıcaklık artışında hız doğrusal değil, Arrhenius yasası gereği ÜSTEL olarak artar!',
      };
    },
  },

  // ======================== 8. KİMYASAL DENGE ========================
  {
    id: 'eq-kc-calc',
    unit: 'kimyasal-denge',
    unitTitle: 'Kimyasal Denge ve Çözünürlük (K_çç)',
    lessonId: 'kimyasal-denge/01-denge-sabiti-kc-kp',
    difficulty: 1,
    build: (rng) => {
      const aEq = rng.pick([0.2, 0.4, 0.5, 1.0]);
      const bEq = rng.pick([1.0, 2.0, 3.0]);
      const kc = (bEq * bEq) / aEq;
      const { choices, answer } = packChoices(
        rng,
        kc,
        [
          { val: bEq / aEq, diag: '$2\\text{B}$’nin katsayısı olan $2$’yi üs olarak ($[\\text{B}]^2$) almayı unuttun!' },
          { val: aEq / (bEq * bEq), diag: 'Ürünler / Girenler yerine Girenler / Ürünler yazdın!' },
          { val: (2 * bEq) / aEq, diag: 'Karesini almak yerine $2$ ile çarptın!' },
        ],
        '',
        1,
      );
      return {
        tag: 'Denge Sabiti Hesabı (K_c)',
        diagram: { type: 'eq-shift', aEq, bEq },
        prompt: `$\\text{A}(g) \\rightleftharpoons 2\\text{B}(g)$ tepkimesi dengedeyken $[\\text{A}] = ${fmt(aEq, 1)}\\ \\text{M}$ ve $[\\text{B}] = ${fmt(bEq, 1)}\\ \\text{M}$ ölçülüyor. Denge sabiti $K_c$ kaçtır?`,
        hint: '$K_c = [\\text{B}]^2 / [\\text{A}]$.',
        choices,
        answer,
        steps: [
          `$K_c = \\dfrac{[\\text{B}]^2}{[\\text{A}]} = \\dfrac{(${fmt(bEq, 1)})^2}{${fmt(aEq, 1)}} = ${fmt(kc, 1)}$.`,
        ],
        mistakeNote: 'Denge ifadesinde katsayılar çarpım değil, ÜS olarak yazılır!',
      };
    },
  },
  {
    id: 'eq-kp-kc',
    unit: 'kimyasal-denge',
    unitTitle: 'Kimyasal Denge ve Çözünürlük (K_çç)',
    lessonId: 'kimyasal-denge/01-denge-sabiti-kc-kp',
    difficulty: 2,
    build: (rng) => {
      const kc = rng.pick([2, 3, 4, 5]);
      const T = 273; // RT = 22.4
      const kp = kc * 22.4;
      const { choices, answer } = packChoices(
        rng,
        kp,
        [
          { val: kc, diag: '$\\Delta n = 2 - 1 = +1 \\ne 0$ olduğundan $K_p = K_c$ olamaz!' },
          { val: kc / 22.4, diag: '$\\Delta n = +1$ iken $RT$ ile çarpmak yerine böldün!' },
          { val: kc * 273, diag: '$R$ sabitini ($22{,}4/273$) kullanmadan doğrudan $T = 273$ ile çarptın!' },
        ],
        '',
        1,
      );
      return {
        tag: 'K_p ve K_c İlişkisi (K_p = K_c(RT)^Δn)',
        prompt: `$\\text{N}_2\\text{O}_4(g) \\rightleftharpoons 2\\text{NO}_2(g)$ tepkimesi için $T = 273\\ \\text{K}$’de $K_c = ${kc}$ ise $K_p$ kaçtır? ($R = \\frac{22{,}4}{273}$)`,
        hint: '$\\Delta n = 2 - 1 = +1$ ve $RT = 22{,}4$; $K_p = K_c (RT)^1$.',
        choices,
        answer,
        steps: [
          `$\\Delta n = 2 - 1 = +1$, $RT = (22{,}4/273) \\cdot 273 = 22{,}4$.`,
          `$K_p = ${kc} \\cdot 22{,}4 = ${fmt(kp, 1)}$.`,
        ],
        mistakeNote: '$\\Delta n$ hesabında yalnızca **gaz** fazındaki ürün ve giren katsayıları alınır!',
      };
    },
  },
  {
    id: 'eq-ksp',
    unit: 'kimyasal-denge',
    unitTitle: 'Kimyasal Denge ve Çözünürlük (K_çç)',
    lessonId: 'kimyasal-denge/03-cozunurluk-dengesi-kcc',
    difficulty: 3,
    build: (rng) => {
      const s = rng.pick([2, 3, 4, 5, 6]); // ×10^-5 M -> Ksp = s^2 × 10^-10
      const kCoeff = s * s;
      const { choices, answer } = packChoices(
        rng,
        s,
        [
          { val: kCoeff / 2, diag: 'Karekök ($\\sqrt{K_{\\text{çç}}}$) almak yerine ikiye böldün!' },
          { val: kCoeff, diag: 'Karekökü almadan doğrudan $K_{\\text{çç}}$ katsayısını seçtin!' },
          { val: s * 2, diag: '$XY$ tipi tuzda $K_{\\text{çç}} = s^2$’dir; $2$ çarpanı gerekmez.' },
        ],
        '×10⁻⁵ M',
        0,
      );
      return {
        tag: 'Çözünürlük Çarpımı (K_çç = s²)',
        prompt: `Belirli sıcaklıkta $XY$ tipindeki bir tuzun çözünürlük çarpımı $K_{\\text{çç}} = ${kCoeff} \\times 10^{-10}$’dur. Bu tuzun saf sudaki molar çözünürlüğü ($s$) kaç $\\text{M}$’dir?`,
        hint: '$XY$ tuzunda $K_{\\text{çç}} = s^2 \\implies s = \\sqrt{K_{\\text{çç}}}$.',
        choices,
        answer,
        steps: [
          `$s^2 = ${kCoeff} \\times 10^{-10} \\implies s = \\sqrt{${kCoeff}} \\times 10^{-5} = ${s} \\times 10^{-5}\\ \\text{M}$.`,
        ],
        mistakeNote: '$XY$ tipinde $K_{\\text{çç}} = s^2$, $XY_2$ tipinde $K_{\\text{çç}} = 4s^3$ kullanılır.',
      };
    },
  },

  // ======================== 9. ASİTLER, BAZLAR VE pH ========================
  {
    id: 'ab-ph-strong',
    unit: 'asit-baz-ph',
    unitTitle: 'Asitler, Bazlar ve pH',
    lessonId: 'asit-baz-ph/01-ph-poh-ve-kuvvetli-asitler',
    difficulty: 1,
    build: (rng) => {
      const p = rng.pick([1, 2, 3, 4]);
      const isBase = rng.next() > 0.5;
      const ph = isBase ? 14 - p : p;
      const { choices, answer } = packChoices(
        rng,
        ph,
        [
          { val: isBase ? p : 14 - p, diag: isBase ? 'Bu bir BAZ ($\\text{NaOH}$)! Bulduğun değer $\\text{pOH} = ' + p + '$; $\\text{pH} = 14 - \\text{pOH}$ yapmalısın!' : 'pH yerine pOH değerini ($14 - ' + p + '$) seçtin!' },
          { val: 7, diag: 'Kuvvetli asit veya baz çözeltisi nötr ($\\text{pH} = 7$) değildir!' },
          { val: ph + 1, diag: 'Logaritma üssünde 1 birim kayma yaptın.' },
        ],
        '',
        0,
      );
      return {
        tag: isBase ? 'Kuvvetli Baz pH Hesabı (Tuzak!)' : 'Kuvvetli Asit pH Hesabı',
        prompt: `$25^\\circ\\text{C}$’de derişimi $10^{-${p}}\\ \\text{M}$ olan kuvvetli **${isBase ? '$\\text{NaOH}$ (baz)' : '$\\text{HCl}$ (asit)'}** sulu çözeltisinin **pH** değeri kaçtır?`,
        hint: isBase ? 'Önce $\\text{pOH} = -\\log[\\text{OH}^-]$, sonra $\\text{pH} = 14 - \\text{pOH}$.' : '$\\text{pH} = -\\log[\\text{H}^+]$.',
        choices,
        answer,
        steps: isBase
          ? [`$\\text{NaOH}$ kuvvetli baz: $[\\text{OH}^-] = 10^{-${p}}\\ \\text{M} \\implies \\text{pOH} = ${p}$.`, `$\\text{pH} = 14 - ${p} = ${ph}$.`]
          : [`$\\text{HCl}$ kuvvetli asit: $[\\text{H}^+] = 10^{-${p}}\\ \\text{M} \\implies \\text{pH} = -\\log(10^{-${p}}) = ${ph}$.`],
        mistakeNote: 'Baz sorusunda $-\\log[\\text{OH}^-]$ sana pH değil **pOH** verir; $14$’ten çıkarmayı asla unutma!',
      };
    },
  },
  {
    id: 'ab-titrat-eq',
    unit: 'asit-baz-ph',
    unitTitle: 'Asitler, Bazlar ve pH',
    lessonId: 'asit-baz-ph/03-titrasyon-egrileri',
    difficulty: 2,
    build: (rng) => {
      const ma = rng.pick([0.1, 0.2, 0.4]);
      const va = rng.pick([25, 40, 50]);
      const mb = rng.pick([0.1, 0.2]);
      const vb = (ma * va) / mb;
      const { choices, answer } = packChoices(
        rng,
        vb,
        [
          { val: (mb * va) / ma, diag: '$M_a V_a = M_b V_b$ denkleminde $M_a$ ve $M_b$’yi ters oranladın!' },
          { val: va, diag: 'Derişimler farklıyken hacimler eşit olmaz.' },
          { val: vb * 2, diag: 'HCl ve NaOH’ın ikisi de $1$ değerliklidir ($z_a = z_b = 1$).' },
        ],
        'mL',
        0,
      );
      return {
        tag: 'Titrasyon Eşdeğerlik Noktası',
        diagram: { type: 'ph-titrat', ma, va, mb },
        prompt: `$${fmt(ma, 1)}\\ \\text{M}$ derişimli $${va}\\ \\text{mL}$ $\\text{HCl}$ çözeltisini tam nötrleştirmek ($\\text{pH} = 7$) için $${fmt(mb, 1)}\\ \\text{M}$ $\\text{NaOH}$ çözeltisinden kaç $\\text{mL}$ eklenmelidir?`,
        hint: 'Tam nötrleşme: $M_a V_a z_a = M_b V_b z_b$.',
        choices,
        answer,
        steps: [
          `$${fmt(ma, 1)} \\cdot ${va} \\cdot 1 = ${fmt(mb, 1)} \\cdot V_b \\cdot 1 \\implies V_b = ${vb}\\ \\text{mL}$.`,
        ],
        mistakeNote: 'Çok değerli asit/bazlarda ($\text{H}_2\text{SO}_4 \to z_a = 2$) tesir değerliğiyle çarpmayı unutma!',
      };
    },
  },
  {
    id: 'ab-weak-ka',
    unit: 'asit-baz-ph',
    unitTitle: 'Asitler, Bazlar ve pH',
    lessonId: 'asit-baz-ph/02-zayif-asit-baz-ve-tampon',
    difficulty: 3,
    build: (rng) => {
      const cfg = rng.pick([
        { ca: 0.1, kaExp: 5, ph: 3 },
        { ca: 0.01, kaExp: 6, ph: 4 },
        { ca: 0.1, kaExp: 7, ph: 4 },
        { ca: 1, kaExp: 6, ph: 3 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.ph,
        [
          { val: cfg.kaExp, diag: '$\\sqrt{K_a \\cdot C_a}$ karekökünü almadan doğrudan $\\text{p}K_a$ değerini seçtin!' },
          { val: cfg.ph * 2, diag: 'Karekök ($\\sqrt{10^{-2n}} = 10^{-n}$) almayı unutup üssü ikiye bölmedin!' },
          { val: 14 - cfg.ph, diag: 'pH yerine pOH değerini seçtin.' },
        ],
        '',
        0,
      );
      return {
        tag: 'Zayıf Asit pH Hesabı ([H⁺] = √(K_a·C_a))',
        prompt: `İyonlaşma sabiti $K_a = 10^{-${cfg.kaExp}}$ olan zayıf bir $\\text{HA}$ asidinin $C_a = ${fmt(cfg.ca, 2)}\\ \\text{M}$ sulu çözeltisinin **pH** değeri yaklaşık kaçtır?`,
        hint: 'Zayıf asitte $[\\text{H}^+] \\approx \\sqrt{K_a \\cdot C_a}$.',
        choices,
        answer,
        steps: [
          `$[\\text{H}^+] = \\sqrt{10^{-${cfg.kaExp}} \\cdot ${fmt(cfg.ca, 2)}} = \\sqrt{10^{-${cfg.ph * 2}}} = 10^{-${cfg.ph}}\\ \\text{M}$.`,
          `$\\text{pH} = -\\log(10^{-${cfg.ph}}) = ${cfg.ph}$.`,
        ],
        mistakeNote: 'Zayıf asitler suda %100 iyonlaşmaz; $[\\text{H}^+] = C_a$ değil, $\\sqrt{K_a C_a}$ kullanılır!',
      };
    },
  },

  // ======================== 10. ELEKTROKİMYA VE PİLLER ========================
  {
    id: 'elc-cell-e0',
    unit: 'elektrokimya',
    unitTitle: 'Elektrokimya ve Piller',
    lessonId: 'elektrokimya/02-galvanik-pil-ve-nernst',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { an: 'Zn', ea: -0.76, cat: 'Cu', ec: 0.34, E: 1.10 },
        { an: 'Mg', ea: -2.37, cat: 'Cu', ec: 0.34, E: 2.71 },
        { an: 'Cu', ea: 0.34, cat: 'Ag', ec: 0.80, E: 0.46 },
        { an: 'Zn', ea: -0.76, cat: 'Ag', ec: 0.80, E: 1.56 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.E,
        [
          { val: Math.abs(cfg.ec + cfg.ea), diag: 'Formül $E^\\circ_{\\text{katot}} + E^\\circ_{\\text{anot}}$ değil, $E^\\circ_{\\text{katot}} - E^\\circ_{\\text{anot}}$ (eksi) olmalıdır!' },
          { val: -cfg.E, diag: 'Galvanik (istemli) pilin potansiyeli her zaman POZİTİF ($E^\\circ > 0$) çıkar!' },
          { val: cfg.ec, diag: 'Anot yarı hücresinin katkısını eklemeyi unuttun.' },
        ],
        'V',
        2,
      );
      return {
        tag: 'Standart Pil Potansiyeli (E°_pil)',
        diagram: { type: 'galvanic-cell', an: cfg.an, ea: cfg.ea, cat: cfg.cat, ec: cfg.ec },
        prompt: `Standart indirgenme potansiyelleri $E^\\circ(${cfg.an}) = ${fmt(cfg.ea, 2)}\\ \\text{V}$ ve $E^\\circ(${cfg.cat}) = +${fmt(cfg.ec, 2)}\\ \\text{V}$ olan iki yarı hücreden kurulan galvanik pilin standart potansiyeli ($E^\\circ_{\\text{pil}}$) kaç Volt’tur?`,
        hint: 'Küçük indirgenme potansiyelli elektrot ANOT olur: $E^\\circ_{\\text{pil}} = E^\\circ_{\\text{katot}} - E^\\circ_{\\text{anot}}$.',
        choices,
        answer,
        steps: [
          `Anot: ${cfg.an} ($${fmt(cfg.ea, 2)}\\ \\text{V}$), Katot: ${cfg.cat} ($+${fmt(cfg.ec, 2)}\\ \\text{V}$).`,
          `$E^\\circ_{\\text{pil}} = (${fmt(cfg.ec, 2)}) - (${fmt(cfg.ea, 2)}) = +${fmt(cfg.E, 2)}\\ \\text{V}$.`,
        ],
        mistakeNote: 'İki yarı tepkimeyi katsayıyla çarpsan bile $E^\\circ$ asla katsayıyla çarpılmaz!',
      };
    },
  },
  {
    id: 'elc-ox-num',
    unit: 'elektrokimya',
    unitTitle: 'Elektrokimya ve Piller',
    lessonId: 'elektrokimya/01-redoks-ve-yukseltgenme',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { comp: '\\text{KMnO}_4', el: '\\text{Mn}', val: 7, eq: '+1 + x + 4(-2) = 0' },
        { comp: '\\text{H}_2\\text{SO}_4', el: '\\text{S}', val: 6, eq: '2(+1) + x + 4(-2) = 0' },
        { comp: '\\text{K}_2\\text{Cr}_2\\text{O}_7', el: '\\text{Cr}', val: 6, eq: '2(+1) + 2x + 7(-2) = 0' },
        { comp: '\\text{HNO}_3', el: '\\text{N}', val: 5, eq: '+1 + x + 3(-2) = 0' },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.val,
        [
          { val: cfg.val - 2, diag: 'Oksijenin yükseltgenme basamağı ($-2$) çarpımında hata yaptın!' },
          { val: cfg.val + 1, diag: 'Hidrojen/Potasyum ($+1$) katkısını çıkarmayı unuttun!' },
          { val: -cfg.val, diag: 'İşaret ters! Merkez atom elektron kaybettiği için pozitif ($+$) değerliklidir.' },
        ],
        '',
        0,
      );
      return {
        tag: 'Yükseltgenme Basamağı Bulma',
        prompt: `$${cfg.comp}$ bileşiğindeki $${cfg.el}$ atomunun **yükseltgenme basamağı** kaçtır? ($\\text{H/K}: +1,\\ \\text{O}: -2$)`,
        hint: 'Nötr bileşikte tüm atomların yükseltgenme basamakları toplamı $0$’dır.',
        choices,
        answer,
        steps: [
          `Yük toplamı sıfır: $${cfg.eq} \\implies x = +${cfg.val}$.`,
        ],
        mistakeNote: 'Oksijen (peroksitler hariç) daima $-2$, 1A metalleri ve hidrojen (hidrür hariç) $+1$ alır.',
      };
    },
  },
  {
    id: 'elc-faraday',
    unit: 'elektrokimya',
    unitTitle: 'Elektrokimya ve Piller',
    lessonId: 'elektrokimya/03-elektroliz-ve-faraday',
    difficulty: 3,
    build: (rng) => {
      const F = rng.pick([0.2, 0.4, 0.5, 1.0]); // Faraday = mol e-
      const cfg = rng.pick([
        { metal: 'Cu', ma: 64, z: 2 },
        { metal: 'Ag', ma: 108, z: 1 },
        { metal: 'Al', ma: 27, z: 3 },
      ]);
      const m = (F / cfg.z) * cfg.ma;
      const { choices, answer } = packChoices(
        rng,
        m,
        [
          { val: F * cfg.ma, diag: `İyon yüküne ($z = ${cfg.z}$) bölmeyi unuttun! $1\\ \\text{mol}$ ${cfg.metal} için $${cfg.z}\\ \\text{mol}\\ e^-$ gerekir.` },
          { val: F * cfg.z * cfg.ma, diag: 'İyon yüküne bölmek yerine çarptın!' },
          { val: m / 2, diag: 'Mol oranında $2$ kat eksik buldun.' },
        ],
        'g',
        1,
      );
      return {
        tag: 'Faraday Elektroliz Yasası',
        prompt: `Erimiş ${cfg.metal} tuzundan ($\\text{${cfg.metal}}^{${cfg.z}+}$, $M_A = ${cfg.ma}\\ \\text{g/mol}$) devreden $${fmt(F, 1)}\\ \\text{Faraday}$ ($${fmt(F, 1)}\\ \\text{mol}\\ e^-$) elektrik yükü geçiriliyor. Katotta kaç gram **${cfg.metal}** birikir?`,
        hint: '$n_{\\text{metal}} = n_{e^-} / z$, sonra $m = n_{\\text{metal}} \\cdot M_A$.',
        choices,
        answer,
        steps: [
          `Katot tepkimesi: $\\text{${cfg.metal}}^{${cfg.z}+} + ${cfg.z}e^- \\to \\text{${cfg.metal}}$.`,
          `$m = \\dfrac{${fmt(F, 1)}}{${cfg.z}} \\cdot ${cfg.ma} = ${fmt(m, 1)}\\ \\text{g}$.`,
        ],
        mistakeNote: 'Faraday hesabında geçen elektron molünü daima iyon yüküne ($z$) böl!',
      };
    },
  },

  // ======================== 11. ORGANİK KİMYA TEMELLERİ ========================
  {
    id: 'org-sigma-pi',
    unit: 'organik-kimya',
    unitTitle: 'Organik Kimya Temelleri',
    lessonId: 'organik-kimya/01-hibritleme-ve-hidrokarbonlar',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { name: 'Etan', formula: 'C₂H₆', bonds: 1, sig: 7, pi: 0 },
        { name: 'Eten', formula: 'C₂H₄', bonds: 2, sig: 5, pi: 1 },
        { name: 'Etin (Asetilen)', formula: 'C₂H₂', bonds: 3, sig: 3, pi: 2 },
        { name: 'Propan', formula: 'C₃H₈', bonds: 1, sig: 10, pi: 0 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.sig,
        [
          { val: cfg.sig + cfg.pi, diag: '$\\pi$ bağlarını da $\\sigma$ gibi saydın! İki atom arasında daima YALNIZCA 1 adet $\\sigma$ bağı vardır.' },
          { val: cfg.sig + 1, diag: 'Düz zincirli molekülde toplam $\\sigma$ bağı $= \\text{atom sayısı} - 1$’dir!' },
          { val: cfg.sig - 1, diag: 'C–C veya C–H bağlarından birini eksik saydın.' },
        ],
        'σ bağı',
        0,
      );
      return {
        tag: 'Organik Molekülde Sigma (σ) Bağı',
        diagram: { type: 'organic-hyb', name: cfg.name, formula: cfg.formula, bonds: cfg.bonds },
        prompt: `Açık zincirli **${cfg.name} (${cfg.formula})** molekülünde toplam kaç adet **sigma ($\\sigma$) bağı** vardır?`,
        hint: 'Halkasız (açık zincirli) her molekülde toplam $\\sigma$ bağı $= \\text{Toplam Atom Sayısı} - 1$.',
        choices,
        answer,
        steps: [
          `Açık zincir kuralı: $\\sigma = \\text{Toplam atom} - 1 = ${cfg.sig + 1} - 1 = ${cfg.sig}$ sigma bağı ($\\pi = ${cfg.pi}$).`,
        ],
        mistakeNote: 'Tekli bağ = $1\\sigma$, ikili bağ = $1\\sigma + 1\\pi$, üçlü bağ = $1\\sigma + 2\\pi$.',
      };
    },
  },
  {
    id: 'org-alkane-h',
    unit: 'organik-kimya',
    unitTitle: 'Organik Kimya Temelleri',
    lessonId: 'organik-kimya/01-hibritleme-ve-hidrokarbonlar',
    difficulty: 2,
    build: (rng) => {
      const n = rng.pick([4, 5, 6, 7, 8]);
      const kind = rng.pick([
        { name: 'alkan', f: 'C_n H_{2n+2}', h: 2 * n + 2 },
        { name: 'alken (1 ikili bağ)', f: 'C_n H_{2n}', h: 2 * n },
        { name: 'alkin (1 üçlü bağ)', f: 'C_n H_{2n-2}', h: 2 * n - 2 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        kind.h,
        [
          { val: 2 * n + 2, diag: 'Alkan ($2n+2$) genel formülünü karıştırdın!' },
          { val: 2 * n, diag: 'Alken ($2n$) genel formülünü karıştırdın!' },
          { val: 2 * n - 2, diag: 'Alkin ($2n-2$) genel formülünü karıştırdın!' },
          { val: n, diag: 'Hidrojen sayısını karbon sayısına eşit aldın.' },
        ],
        'H atomu',
        0,
      );
      return {
        tag: 'Hidrokarbon Genel Formülü',
        prompt: `Karbon sayısı $n = ${n}$ olan düz zincirli bir **${kind.name}** molekülünde kaç tane **Hidrojen** atomu bulunur?`,
        hint: 'Alkan: $C_n H_{2n+2}$, Alken: $C_n H_{2n}$, Alkin: $C_n H_{2n-2}$.',
        choices,
        answer,
        steps: [
          `Genel formül $${kind.f}$: $n = ${n}$ için Hidrojen sayısı $= ${kind.h}$.`,
        ],
        mistakeNote: 'Her yeni $\\pi$ bağı (veya halka) molekülden tam $2$ hidrojen eksiltir!',
      };
    },
  },
  {
    id: 'org-polymer',
    unit: 'organik-kimya',
    unitTitle: 'Organik Kimya Temelleri',
    lessonId: 'organik-kimya/03-organik-tepkimeler-ve-polimerler',
    difficulty: 3,
    build: (rng) => {
      const n = rng.pick([100, 200, 500, 1000]);
      const ma = n * 28;
      const { choices, answer } = packChoices(
        rng,
        ma,
        [
          { val: n * 14, diag: 'Eten ($\\text{C}_2\\text{H}_4$) yerine yalnızca $\\text{CH}_2$ ($14$) kütlesini aldın!' },
          { val: n * 30, diag: 'Eten ($28$) yerine Etan ($30$) mol kütlesini kullandın!' },
          { val: ma / 2, diag: 'Çarpımda $2$ kat eksik buldun.' },
        ],
        'g/mol',
        0,
      );
      return {
        tag: 'Polietilen Zincir Mol Kütlesi',
        prompt: `Polimerleşme derecesi $n = ${n}$ olan bir **polietilen** $-(\\text{CH}_2-\\text{CH}_2)_n-$ zincirinin mol kütlesi kaç $\\text{g/mol}$’dür? ($\\text{C}=12,\\ \\text{H}=1$)`,
        hint: 'Tekrar birimi $\\text{C}_2\\text{H}_4$ için $M_A = 2(12) + 4(1) = 28\\ \\text{g/mol}$; $n$ ile çarp.',
        choices,
        answer,
        steps: [
          `Monomer kütlesi: $M_A(\\text{C}_2\\text{H}_4) = 28\\ \\text{g/mol}$.`,
          `Zincir kütlesi: $${n} \\times 28 = ${ma}\\ \\text{g/mol}$.`,
        ],
        mistakeNote: 'Katılma polimerleşmesinde küçük molekül (su vb.) ayrılmadığı için $M_{\\text{polimer}} = n \\cdot M_{\\text{monomer}}$.',
      };
    },
  },

  // ======================== 12. KUANTUM KİMYASI VE SPEKTROSKOPİ ========================
  {
    id: 'qch-bohr-de',
    unit: 'kuantum-kimyasi',
    unitTitle: 'Kuantum Kimyası ve Spektroskopi',
    lessonId: 'kuantum-kimyasi/01-atom-spektrumlari-ve-bohr',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { n2: 2, n1: 1, de: 10.2 },
        { n2: 3, n1: 2, de: 1.9 },
        { n2: 3, n1: 1, de: 12.1 },
        { n2: 4, n1: 2, de: 2.6 },
      ]);
      const e2 = -13.6 / (cfg.n2 * cfg.n2);
      const e1 = -13.6 / (cfg.n1 * cfg.n1);
      const { choices, answer } = packChoices(
        rng,
        cfg.de,
        [
          { val: Math.abs(e1), diag: 'İki seviye farkı yerine yalnızca alt seviyenin enerjisini seçtin!' },
          { val: Math.abs(e2), diag: 'İki seviye farkı yerine yalnızca üst seviyenin enerjisini seçtin!' },
          { val: 13.6, diag: '$13{,}6\\ \\text{eV}$ yalnızca $n = \\infty \\to 1$ iyonlaşma enerjisidir.' },
        ],
        'eV',
        1,
      );
      return {
        tag: 'Bohr Hidrojen Foton Enerjisi',
        prompt: `Hidrojen atomunda $E_n = -13{,}6/n^2\\ \\text{eV}$’dir. Elektron $n = ${cfg.n2}$’den $n = ${cfg.n1}$ enerji düzeyine inerken yayılan fotonun enerjisi kaç $\\text{eV}$’dir?`,
        hint: '$\\Delta E = E_{n_2} - E_{n_1} = 13{,}6\\,(1/n_1^2 - 1/n_2^2)$.',
        choices,
        answer,
        steps: [
          `$E_{${cfg.n2}} = ${fmt(e2, 2)}\\ \\text{eV}$, $E_{${cfg.n1}} = ${fmt(e1, 2)}\\ \\text{eV}$.`,
          `$\\Delta E = (${fmt(e2, 2)}) - (${fmt(e1, 2)}) \\approx ${fmt(cfg.de, 1)}\\ \\text{eV}$.`,
        ],
        mistakeNote: 'Üstten alta inerken foton **yayılır (emisyon)**; alttan üste çıkarken foton **soğurulur (absorpsiyon)**.',
      };
    },
  },
  {
    id: 'qch-mo-order',
    unit: 'kuantum-kimyasi',
    unitTitle: 'Kuantum Kimyası ve Spektroskopi',
    lessonId: 'kuantum-kimyasi/02-molekuler-orbital-teorisi',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { mol: '\\text{N}_2', nb: 10, na: 4, bd: 3 },
        { mol: '\\text{O}_2', nb: 10, na: 6, bd: 2 },
        { mol: '\\text{O}_2^+', nb: 10, na: 5, bd: 2.5 },
        { mol: '\\text{F}_2', nb: 10, na: 8, bd: 1 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.bd,
        [
          { val: cfg.nb - cfg.na, diag: 'Bağ derecesi formülündeki $2$’ye bölmeyi ($\\frac{N_b - N_a}{2}$) unuttun!' },
          { val: (cfg.nb + cfg.na) / 2, diag: 'Karşıt-bağlayıcı elektronları çıkarmak yerine topladın!' },
          { val: cfg.bd === 2 ? 3 : 2, diag: 'Bağlayıcı ve karşıt-bağlayıcı farkını tekrar kontrol et.' },
        ],
        '',
        1,
      );
      return {
        tag: 'Moleküler Orbital Bağ Derecesi',
        prompt: `$${cfg.mol}$ taneciğinin Moleküler Orbital (MO) diyagramında $N_b = ${cfg.nb}$ bağlayıcı ve $N_a = ${cfg.na}$ karşıt-bağlayıcı elektron bulunuyor. Bağ derecesi kaçtır?`,
        hint: '$\\text{Bağ Derecesi} = (N_b - N_a) / 2$.',
        choices,
        answer,
        steps: [
          `$\\text{BD} = \\dfrac{${cfg.nb} - ${cfg.na}}{2} = ${fmt(cfg.bd, 1)}$.`,
        ],
        mistakeNote: 'Bağ derecesi büyüdükçe bağ kısalır ve güçlenir; $\\text{BD} = 0$ ise molekül oluşmaz ($\text{He}_2$).',
      };
    },
  },
  {
    id: 'qch-beer',
    unit: 'kuantum-kimyasi',
    unitTitle: 'Kuantum Kimyası ve Spektroskopi',
    lessonId: 'kuantum-kimyasi/03-ir-ve-uv-vis-spektroskopi',
    difficulty: 3,
    build: (rng) => {
      const eps = rng.pick([100, 200, 500]);
      const b = rng.pick([1, 2]);
      const c = rng.pick([0.001, 0.002, 0.004]);
      const A = eps * b * c;
      const { choices, answer } = packChoices(
        rng,
        A,
        [
          { val: eps * c, diag: b === 2 ? 'Küvet yolu $b = 2\\ \\text{cm}$ ile çarpmayı unuttun!' : 'Çarpım adımında katsayı hatası yaptın.' },
          { val: A * 10, diag: 'Ondalık basamakta bir sıfır fazla kaydırdın!' },
          { val: A / 2, diag: 'Oranlamada yarısını aldın.' },
        ],
        '',
        2,
      );
      return {
        tag: 'Beer–Lambert Yasası (A = εbc)',
        diagram: { type: 'beer-uv', eps, b, c },
        prompt: `Molar soğurma katsayısı $\\varepsilon = ${eps}\\ \\text{L/(mol}\\cdot\\text{cm)}$ olan renkli bir çözeltinin $c = ${fmt(c, 3)}\\ \\text{M}$ derişimi, $b = ${b}\\ \\text{cm}$’lik küvette ölçülüyor. Absorbans ($A$) kaçtır?`,
        hint: 'Beer–Lambert Yasası: $A = \\varepsilon \\cdot b \\cdot c$.',
        choices,
        answer,
        steps: [
          `$A = \\varepsilon b c = ${eps} \\cdot ${b} \\cdot ${fmt(c, 3)} = ${fmt(A, 2)}$.`,
        ],
        mistakeNote: 'Absorbans birimsizdir ve seyreltik çözeltilerde derişimle ($c$) tam doğrusal artar.',
      };
    },
  },

  // ── 13. KATI HAL VE KRİSTAL YAPILAR ──────────────────────────────────────
  {
    id: 'solid-unitcell',
    unit: 'kati-hal-kristaller',
    unitTitle: 'Katı Hal ve Kristal Yapılar',
    lessonId: 'kati-hal-kristaller/01-kristal-orguler-ve-birim-hucre',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { cell: 'SC' as const, name: 'Basit Kübik (SC)', z: 1, wrong1: 2, wrong2: 4, wrong3: 8, r: 150 },
        { cell: 'BCC' as const, name: 'Hacim Merkezli Kübik (BCC)', z: 2, wrong1: 1, wrong2: 4, wrong3: 9, r: 140 },
        { cell: 'FCC' as const, name: 'Yüzey Merkezli Kübik (FCC)', z: 4, wrong1: 2, wrong2: 6, wrong3: 14, r: 128 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.z,
        [
          { val: cfg.wrong1, diag: 'Birim hücre tipinin köşe/yüz/merkez katkılarını karıştırdın!' },
          { val: cfg.wrong2, diag: 'Köşe atomları $1/8$, yüz atomları $1/2$, merkez atom $1$ katkı verir.' },
          { val: cfg.wrong3, diag: 'Paylaşılan köşe ve yüz atomlarını tam ($1$) atom olarak saydın!' },
        ],
        'atom',
        0,
      );
      return {
        tag: 'Kristal Birim Hücre Atom Sayısı (Z)',
        diagram: { type: 'crystal-cell', cell: cfg.cell, r: cfg.r },
        prompt: `**${cfg.name}** bir kristal birim hücresinde net toplam kaç atom ($Z$) bulunur?`,
        hint: 'Köşe = $1/8$, yüz merkezi = $1/2$, gövde merkezi = $1$.',
        choices,
        answer,
        steps: [
          `Köşe katkısı: $8 \\times 1/8 = 1$ atom.`,
          `${cfg.cell === 'SC' ? 'İçeride/yüzde başka atom yok → $Z = 1$' : cfg.cell === 'BCC' ? 'Gövde merkezinde $1$ atom → $Z = 1 + 1 = 2$' : '6 yüz merkezinde $6 \\times 1/2 = 3$ atom → $Z = 1 + 3 = 4$'}.`,
        ],
        mistakeNote: 'SC = 1, BCC = 2, FCC = 4 net atom içerir.',
      };
    },
  },
  {
    id: 'solid-edge',
    unit: 'kati-hal-kristaller',
    unitTitle: 'Katı Hal ve Kristal Yapılar',
    lessonId: 'kati-hal-kristaller/01-kristal-orguler-ve-birim-hucre',
    difficulty: 2,
    build: (rng) => {
      const r = rng.pick([100, 125, 150, 200]);
      const a = 2 * r;
      const { choices, answer } = packChoices(
        rng,
        a,
        [
          { val: r, diag: 'Kenar uzunluğu yarıçapa ($r$) değil, çapa ($2r$) eşittir!' },
          { val: 4 * r, diag: '$4r$ köşegen uzunluğudur; basit kübikte kenar $a = 2r$’dir.' },
          { val: Math.round(2.83 * r), diag: '$2\\sqrt{2}r$ FCC formülüdür; basit kübikte $a = 2r$ alınır.' },
        ],
        'pm',
        0,
      );
      return {
        tag: 'Basit Kübik (SC) Kenar Uzunluğu',
        diagram: { type: 'crystal-cell', cell: 'SC', r },
        prompt: `Atom yarıçapı $r = ${r}\\ \\text{pm}$ olan bir element **Basit Kübik (SC)** örgüde kristalleşiyor. Birim hücre kenar uzunluğu ($a$) kaç pm’dir?`,
        hint: 'SC hücrede iki komşu köşe atomu kenar boyunca birbirine değer: $a = 2r$.',
        choices,
        answer,
        steps: [
          `SC kenar–yarıçap ilişkisi: $a = 2r = 2 \\times ${r} = ${a}\\ \\text{pm}$.`,
        ],
        mistakeNote: 'SC: $a=2r$, BCC: $a=4r/\\sqrt{3}$, FCC: $a=2\\sqrt{2}r$.',
      };
    },
  },
  {
    id: 'solid-band',
    unit: 'kati-hal-kristaller',
    unitTitle: 'Katı Hal ve Kristal Yapılar',
    lessonId: 'kati-hal-kristaller/03-bant-kurami-ve-yari-iletkenler',
    difficulty: 3,
    build: (rng) => {
      const cfg = rng.pick([
        { dopant: 'Fosfor (P, 5A)', type: 'n-tipi (negatif elektron taşıyıcılı)', why: '5A grubu fosfor silisyumdan $1$ fazla değerlik elektronu sağlar.', w1: 'p-tipi (pozitif boşluk taşıyıcılı)', w2: 'Tam yalıtkan', w3: 'Süperiletken' },
        { dopant: 'Bor (B, 3A)', type: 'p-tipi (pozitif boşluk taşıyıcılı)', why: '3A grubu bor silisyumdan $1$ eksik elektron içerdiği için pozitif boşluk (hole) oluşturur.', w1: 'n-tipi (negatif elektron taşıyıcılı)', w2: 'İyonik katı', w3: 'Asal gaz kristali' },
      ]);
      const { choices, answer } = packTextChoices(rng, cfg.type, [
        { text: cfg.w1, diag: '5A (P/As) → n-tipi (fazla $e^-$), 3A (B/Ga) → p-tipi (boşluk) oluşturur!' },
        { text: cfg.w2, diag: 'Katkılama (doping) yarı iletkenin iletkenliğini milyonlarca kat artırır, yalıtkan yapmaz.' },
        { text: cfg.w3, diag: 'Oda sıcaklığında katkılı silisyum süperiletken değil, yarı iletkendir.' },
      ]);
      return {
        tag: 'Yarı İletken Katkılama (n/p Tipi)',
        prompt: `Saf silisyum ($\\text{Si}$, 4A) kristaline eser miktarda **${cfg.dopant}** atomu katkılanırsa hangi tür yarı iletken elde edilir?`,
        hint: '4A silisyuma 5A eklenirse fazla elektron ($n$), 3A eklenirse elektron boşluğu ($p$) oluşur.',
        choices,
        answer,
        steps: [cfg.why, `Sonuç: **${cfg.type}**.`],
        mistakeNote: 'n-tipi = negatif elektron fazlası (5A); p-tipi = pozitif boşluk (3A).',
      };
    },
  },

  // ── 14. NÜKLEER KİMYA ───────────────────────────────────────────────────
  {
    id: 'nuc-decay',
    unit: 'nukleer-kimya',
    unitTitle: 'Nükleer Kimya ve Radyoaktivite',
    lessonId: 'nukleer-kimya/01-radyoaktif-bozunma-ve-denklemler',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { sym: 'U', Z: 92, A: 238, mode: 'α' as const, nZ: 90, nA: 234 },
        { sym: 'Ra', Z: 88, A: 226, mode: 'α' as const, nZ: 86, nA: 222 },
        { sym: 'C', Z: 6, A: 14, mode: 'β⁻' as const, nZ: 7, nA: 14 },
        { sym: 'I', Z: 53, A: 131, mode: 'β⁻' as const, nZ: 54, nA: 131 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.nZ,
        [
          { val: cfg.Z, diag: 'Bozunma sırasında atom numarası ($Z$) değişmeden kalmadı!' },
          { val: cfg.mode === 'α' ? cfg.Z - 4 : cfg.Z - 1, diag: cfg.mode === 'α' ? '4 azalan kütle numarası $A$’dır; proton sayısı $Z$ yalnızca $2$ azalır!' : '$\\beta^-$ bozunmasında nötron protona döner; $Z$ azalmaz, $1$ artar!' },
          { val: cfg.Z + 2, diag: 'Yük korunumunu (alt indisler toplamı) tekrar kontrol et.' },
        ],
        '',
        0,
      );
      return {
        tag: 'Radyoaktif Bozunma & Z Korunumu',
        diagram: { type: 'nuclear-decay', sym: cfg.sym, Z: cfg.Z, A: cfg.A, mode: cfg.mode },
        prompt: `$^{${cfg.A}}_{${cfg.Z}}\\text{${cfg.sym}}$ çekirdeği **1 adet ${cfg.mode === 'α' ? 'alfa ($^4_2\\text{He}$)' : 'beta eksi ($^0_{-1}e$)'}** bozunması geçirdiğinde oluşan yeni çekirdeğin **atom numarası ($Z$)** kaç olur?`,
        hint: cfg.mode === 'α' ? 'Alfa ($^4_2\\text{He}$) yayılınca $Z$ 2 azalır, $A$ 4 azalır.' : 'Beta eksi ($^0_{-1}e$) yayılınca $Z$ 1 artar, $A$ sabit kalır.',
        choices,
        answer,
        steps: [
          `Alt indis (yük) korunumu: $${cfg.Z} = Z_{\\text{yeni}} + (${cfg.mode === 'α' ? '2' : '-1'}) \\Rightarrow Z_{\\text{yeni}} = ${cfg.nZ}$.`,
        ],
        mistakeNote: 'Nükleer denklemlerde üst indislerin ($A$) ve alt indislerin ($Z$) toplamı iki tarafta eşit olmalıdır.',
      };
    },
  },
  {
    id: 'nuc-halflife',
    unit: 'nukleer-kimya',
    unitTitle: 'Nükleer Kimya ve Radyoaktivite',
    lessonId: 'nukleer-kimya/02-yari-omur-ve-karbon-tarihleme',
    difficulty: 2,
    build: (rng) => {
      const m0 = rng.pick([64, 80, 128, 160]);
      const n = rng.pick([2, 3, 4]);
      const tHalf = rng.pick([5, 8, 10]);
      const rem = m0 / Math.pow(2, n);
      const { choices, answer } = packChoices(
        rng,
        rem,
        [
          { val: m0 / (2 * n), diag: 'Üstel $(1/2)^n$ yerine doğrusal $1/(2n)$ ile böldün!' },
          { val: m0 - rem, diag: 'Kalan madde yerine bozunan (kaybolan) madde kütlesini hesapladın!' },
          { val: rem * 2, diag: 'Geçen yarı ömür sayısını $1$ eksik ($n - 1$) saydın.' },
        ],
        'g',
        0,
      );
      return {
        tag: 'Radyoaktif Yarı Ömür Hesabı',
        prompt: `Yarı ömrü $t_{1/2} = ${tHalf}\\ \\text{gün}$ olan bir radyoizotopun başlangıç kütlesi $m_0 = ${m0}\\ \\text{g}$’dır. $t = ${n * tHalf}\\ \\text{gün}$ sonunda bozunmadan **kalan** kütle kaç gramdır?`,
        hint: 'Önce yarı ömür sayısını bul: $n = t / t_{1/2}$, sonra $m = m_0 / 2^n$.',
        choices,
        answer,
        steps: [
          `Yarı ömür sayısı: $n = \\dfrac{${n * tHalf}}{${tHalf}} = ${n}$.`,
          `Kalan kütle: $m = \\dfrac{${m0}}{2^{${n}}} = \\dfrac{${m0}}{${Math.pow(2, n)}} = ${rem}\\ \\text{g}$.`,
        ],
        mistakeNote: 'Her yarı ömürde kalan miktarın tam yarısı bozunur: $m_0 \\to m_0/2 \\to m_0/4 \\to m_0/8$.',
      };
    },
  },
  {
    id: 'nuc-binding',
    unit: 'nukleer-kimya',
    unitTitle: 'Nükleer Kimya ve Radyoaktivite',
    lessonId: 'nukleer-kimya/03-kutle-defekti-fisyon-ve-fuzyon',
    difficulty: 3,
    build: (rng) => {
      const dm = rng.pick([0.02, 0.04, 0.05, 0.1]);
      const E = Number((dm * 931.5).toFixed(2));
      const { choices, answer } = packChoices(
        rng,
        E,
        [
          { val: Number((dm * 93.15).toFixed(2)), diag: '1 akb = $931{,}5\\ \\text{MeV}$ çarpanında ondalık basamağı 10 kat küçük aldın!' },
          { val: Number((931.5 / dm).toFixed(1)), diag: 'Kütle defekti ile çarpmak yerine böldün!' },
          { val: Number((dm * 1000).toFixed(1)), diag: 'Yaklaşık $1000$ yerine tam $931{,}5\\ \\text{MeV/akb}$ kullanmalısın.' },
        ],
        'MeV',
        2,
      );
      return {
        tag: 'Kütle Defekti ve Bağlanma Enerjisi',
        prompt: `Bir çekirdeğin oluşumu sırasında kütle defekti $\\Delta m = ${fmt(dm, 2)}\\ \\text{akb}$ ölçülüyor. ($1\\ \\text{akb} = 931{,}5\\ \\text{MeV}$) Bu çekirdeğin toplam bağlanma enerjisi kaç **MeV**’dir?`,
        hint: '$\\Delta E = \\Delta m \\times 931{,}5\\ \\text{MeV}$.',
        choices,
        answer,
        steps: [
          `Einstein kütle–enerji eşdeğerliği: $\\Delta E = ${fmt(dm, 2)} \\times 931{,}5 = ${fmt(E, 2)}\\ \\text{MeV}$.`,
        ],
        mistakeNote: 'Çekirdek kütlesi her zaman onu oluşturan serbest proton ve nötronların toplam kütlesinden küçüktür.',
      };
    },
  },

  // ── 15. HİDROKARBONLAR VE STEREOKİMYA ───────────────────────────────────
  {
    id: 'stereo-markovnikov',
    unit: 'hidrokarbonlar-stereokimya',
    unitTitle: 'Hidrokarbonlar ve Stereokimya',
    lessonId: 'hidrokarbonlar-stereokimya/01-alkan-alken-alkin-tepkimeleri',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { alkene: 'Propen ($\\text{CH}_3\\text{CH}=\\text{CH}_2$)', reag: '$\\text{HBr}$', major: '2-bromopropan', w1: '1-bromopropan', w2: '1,2-dibromopropan', w3: 'Propan' },
        { alkene: '1-büten ($\\text{CH}_3\\text{CH}_2\\text{CH}=\\text{CH}_2$)', reag: '$\\text{HCl}$', major: '2-klorobütan', w1: '1-klorobütan', w2: '1,2-diklorobütan', w3: 'Bütan' },
      ]);
      const { choices, answer } = packTextChoices(rng, cfg.major, [
        { text: cfg.w1, diag: 'Anti-Markovnikov ürünü seçtin! Peroksit yokken $\\text{H}^+$ daha çok hidrojenli uç karbona katılır.' },
        { text: cfg.w2, diag: '$\\text{HX}$ katılmasında yalnızca 1 halojen eklenir; dihalojenür $\\text{X}_2$ ile oluşur.' },
        { text: cfg.w3, diag: 'Alkan oluşması için $\\text{H}_2$ (katalitik hidrojenlenme) gerekir.' },
      ]);
      return {
        tag: 'Markovnikov Katılma Kuralı',
        prompt: `${cfg.alkene} molekülüne ${cfg.reag} katıldığında (peroksit yok) **Markovnikov kuralına** göre ana ürün hangisidir?`,
        hint: 'Hidrojen, ikili bağın daha çok hidrojen taşıyan karbonuna gider; halojen daha kararlı $2^\\circ$ karbokatyon merkezine bağlanır.',
        choices,
        answer,
        steps: [
          `İkili bağın uç karbonu ($=\\text{CH}_2$) $2$ hidrojene sahip olduğundan $\\text{H}^+$ oraya katılır.`,
          `Daha kararlı $2^\\circ$ karbokatyon oluşur ve halojen iç karbona bağlanır → **${cfg.major}**.`,
        ],
        mistakeNote: 'Markovnikov kuralı daima en kararlı karbokatyon ($3^\\circ > 2^\\circ > 1^\\circ$) ara ürününü izler.',
      };
    },
  },
  {
    id: 'stereo-isomers',
    unit: 'hidrokarbonlar-stereokimya',
    unitTitle: 'Hidrokarbonlar ve Stereokimya',
    lessonId: 'hidrokarbonlar-stereokimya/02-kiralite-ve-enantiyomerler',
    difficulty: 2,
    build: (rng) => {
      const n = rng.pick([2, 3, 4, 5]);
      const maxIso = Math.pow(2, n);
      const { choices, answer } = packChoices(
        rng,
        maxIso,
        [
          { val: 2 * n, diag: '$2^n$ yerine $2 \\cdot n$ hesapladın!' },
          { val: n * n, diag: '$2^n$ yerine $n^2$ hesapladın!' },
          { val: Math.pow(2, n - 1), diag: 'Kiral merkez sayısını $1$ eksik aldın.' },
        ],
        'izomer',
        0,
      );
      return {
        tag: 'Maksimum Stereoizomer Sayısı (2ⁿ)',
        diagram: { type: 'stereo-chiral', centers: n, label: 'Kiral Molekül' },
        prompt: `İç simetri düzlemi (mezo bileşik) içermeyen organik bir molekülde **$n = ${n}$ adet kiral karbon merkezi** bulunmaktadır. Bu molekülün en fazla kaç stereoizomeri olabilir?`,
        hint: 'Her kiral merkez $(R)$ veya $(S)$ olabileceğinden maksimum sayı $2^n$’dir.',
        choices,
        answer,
        steps: [
          `Maksimum stereoizomer sayısı: $N_{\\text{maks}} = 2^n = 2^{${n}} = ${maxIso}$.`,
        ],
        mistakeNote: 'Mezo bileşiklerde iç simetri düzlemi olduğu için gerçek sayı $2^n$’den küçük olabilir.',
      };
    },
  },
  {
    id: 'stereo-chair',
    unit: 'hidrokarbonlar-stereokimya',
    unitTitle: 'Hidrokarbonlar ve Stereokimya',
    lessonId: 'hidrokarbonlar-stereokimya/03-konformasyon-ve-sikloalkanlar',
    difficulty: 3,
    build: (rng) => {
      const { choices, answer } = packTextChoices(
        rng,
        'Ekvatoryal konum (1,3-diaksiyel sterik itme yok)',
        [
          { text: 'Aksiyel konum (halka eksenine paralel)', diag: 'Aksiyel konumda büyük grup, aynı yüzdeki 2 aksiyel hidrojenle sert 1,3-diaksiyel çarpışma yaşar!' },
          { text: 'Kayık (boat) konformasyonu', diag: 'Kayık konformasyonunda hem bayrak direği çarpışması hem çakışık bağ gerilimi vardır.' },
          { text: 'Aksiyel ve ekvatoryal eşit enerjilidir', diag: 'Sübstitüent büyüdükçe (ör. tert-bütil) ekvatoryal tercih %99,99’un üzerine çıkar!' },
        ],
      );
      return {
        tag: 'Siklohekzan Sandalye Kararlılığı',
        prompt: `Metilsiklohekzan veya tert-bütilsiklohekzanın sandalye konformasyonunda büyük sübstitüent hangi konumda termodinamik olarak **en kararlıdır**?`,
        hint: 'Halkanın dışına doğru uzanan konum, komşu hidrojenlerle sterik çarpışmayı sıfırlar.',
        choices,
        answer,
        steps: [
          'Aksiyel konumdaki büyük grup, halkanın aynı yüzündeki 1,3-aksiyel hidrojenlerle itişir.',
          'Bu nedenle halka çevrilerek grubu **ekvatoryal** konuma taşır.',
        ],
        mistakeNote: 'Hacimli gruplar daima ekvatoryal konumu tercih eder.',
      };
    },
  },

  // ── 16. ORGANİK TEPKİME MEKANİZMALARI ───────────────────────────────────
  {
    id: 'mech-sn-rate',
    unit: 'organik-mekanizmalar',
    unitTitle: 'Organik Tepkime Mekanizmaları',
    lessonId: 'organik-mekanizmalar/01-nukleofil-elektrofil-ve-sn2-sn1',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { mech: 'SN2' as const, humps: 1, subMul: 2, nuMul: 3, ans: 6, w1: 2, w2: 5, w3: 3 },
        { mech: 'SN1' as const, humps: 2, subMul: 3, nuMul: 4, ans: 3, w1: 12, w2: 4, w3: 7 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.ans,
        [
          { val: cfg.w1, diag: cfg.mech === 'SN2' ? '$\\text{S}_\\text{N}2$ hızı hem substrata hem nükleofile bağlıdır ($r=k[\\text{RX}][\\text{Nu}]$)!' : '$\\text{S}_\\text{N}1$ hızı nükleofil derişiminden BAĞIMSIZDIR ($r=k[\\text{RX}]$)!' },
          { val: cfg.w2, diag: 'Çarpanları toplamak yerine hız denkleminde yerine koymalısın.' },
          { val: cfg.w3, diag: 'Yalnızca nükleofil çarpanını aldın; hız yasasını kontrol et.' },
        ],
        'kat',
        0,
      );
      return {
        tag: `${cfg.mech} Hız Denklemi`,
        diagram: { type: 'sn-profile', mech: cfg.mech, humps: cfg.humps },
        prompt: `Bir **${cfg.mech}** tepkimesinde alkil halojenür derişimi $${cfg.subMul}$ katına, nükleofil derişimi $${cfg.nuMul}$ katına çıkarılırsa tepkime hızı kaç **katına** çıkar?`,
        hint: cfg.mech === 'SN2' ? '$r = k[\\text{RX}][\\text{Nu}^-]$' : '$r = k[\\text{RX}]$ (nükleofil yavaş basamakta yer almaz!)',
        choices,
        answer,
        steps: [
          cfg.mech === 'SN2'
            ? `$r = k[${cfg.subMul}\\,\\text{RX}][${cfg.nuMul}\\,\\text{Nu}^-] = ${cfg.ans}\\,r_0$.`
            : `$r = k[${cfg.subMul}\\,\\text{RX}] = ${cfg.ans}\\,r_0$ (nükleofil hızı etkilemez!).`,
        ],
        mistakeNote: 'S_N2 iki moleküllü ($r=k[\\text{RX}][\\text{Nu}]$), S_N1 tek moleküllüdür ($r=k[\\text{RX}]$).',
      };
    },
  },
  {
    id: 'mech-zaitsev',
    unit: 'organik-mekanizmalar',
    unitTitle: 'Organik Tepkime Mekanizmaları',
    lessonId: 'organik-mekanizmalar/02-eliminasyon-e1-e2-ve-zaitsev',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { base: 'küçük kuvvetli baz ($\\text{C}_2\\text{H}_5\\text{O}^-$)', prod: '2-büten (Zaitsev — daha çok sübstitüe)', w1: '1-büten (Hofmann — daha az sübstitüe)', w2: 'Bütan', w3: '2-bütanol' },
        { base: 'hacimli sterik engelli baz ($t\\text{-BuO}^-$)', prod: '1-büten (Hofmann — uçtaki daha erişilebilir H)', w1: '2-büten (Zaitsev — iç alken)', w2: 'Bütan', w3: '1-bütanol' },
      ]);
      const { choices, answer } = packTextChoices(rng, cfg.prod, [
        { text: cfg.w1, diag: 'Küçük baz Zaitsev (en kararlı iç alken), hacimli $t\\text{-BuO}^-$ ise sterik engel nedeniyle Hofmann (uç alken) verir!' },
        { text: cfg.w2, diag: 'Eliminasyon (E2) alken oluşturur, alkan değil.' },
        { text: cfg.w3, diag: 'Alkol oluşumu yer değiştirme (S_N) ürünüdür.' },
      ]);
      return {
        tag: 'E2 Eliminasyon: Zaitsev vs. Hofmann',
        prompt: `2-bromobütan, ısıtılarak **${cfg.base}** ile $\\text{E}2$ ayrılma tepkimesine sokulduğunda ana alken ürünü hangisidir?`,
        hint: 'Küçük baz en kararlı iç alkeni (Zaitsev), hacimli baz en kolay ulaşılan uç protonu (Hofmann) koparır.',
        choices,
        answer,
        steps: [
          `Kullanılan baz: ${cfg.base}.`,
          `Ana ürün: **${cfg.prod}**.`,
        ],
        mistakeNote: 'Bazın sterik hacmi E2 tepkimesinin bölgesel seçiciliğini (Zaitsev vs. Hofmann) belirler.',
      };
    },
  },
  {
    id: 'mech-alcox',
    unit: 'organik-mekanizmalar',
    unitTitle: 'Organik Tepkime Mekanizmaları',
    lessonId: 'organik-mekanizmalar/03-alkoller-eterler-ve-yukseltgenme',
    difficulty: 3,
    build: (rng) => {
      const cfg = rng.pick([
        { alc: '1° alkol (Etanol)', ox: 'susuz ortamda PCC', prod: 'Aldehit (Etanal)', w1: 'Karboksilik asit (Etanoik asit)', w2: 'Keton', w3: 'Yükseltgenmez' },
        { alc: '1° alkol (Etanol)', ox: 'sulu asidik K₂Cr₂O₇', prod: 'Karboksilik asit (Etanoik asit)', w1: 'Yalnızca aldehit', w2: 'Keton', w3: 'Yükseltgenmez' },
        { alc: '2° alkol (2-propanol)', ox: 'sulu asidik K₂Cr₂O₇', prod: 'Keton (Aseton)', w1: 'Aldehit', w2: 'Karboksilik asit', w3: 'Yükseltgenmez' },
        { alc: '3° alkol (tert-bütanol)', ox: 'sulu asidik K₂Cr₂O₇', prod: 'Yükseltgenmez (tepkime yok)', w1: 'Keton', w2: 'Aldehit', w3: 'Karboksilik asit' },
      ]);
      const { choices, answer } = packTextChoices(rng, cfg.prod, [
        { text: cfg.w1, diag: 'PCC 1° alkolü aldehitte durdurur; sulu K₂Cr₂O₇ karboksilik aside kadar götürür; 2° → keton; 3° yükseltgenmez!' },
        { text: cfg.w2, diag: 'Alkolün derecesine (1°, 2°, 3°) bağlı α-hidrojen sayısını kontrol et.' },
        { text: cfg.w3, diag: 'Yükseltgenme ürünü alkol derecesi ve yükseltgenin gücüne göre belirlenir.' },
      ]);
      return {
        tag: 'Alkollerin Seçici Yükseltgenmesi',
        prompt: `**${cfg.alc}**, **${cfg.ox}** ile tepkimeye sokulduğunda hangi ana ürün elde edilir?`,
        hint: '1° + PCC → Aldehit; 1° + K₂Cr₂O₇ → Karboksilik asit; 2° → Keton; 3° → Tepkime yok.',
        choices,
        answer,
        steps: [
          `Alkol türü: ${cfg.alc}, yükseltgen: ${cfg.ox}.`,
          `Sonuç: **${cfg.prod}**.`,
        ],
        mistakeNote: '3° alkollerde C–OH karbonunda hidrojen olmadığı için yükseltgenme gerçekleşmez.',
      };
    },
  },

  // ── 17. KARBONİLLER VE AROMATİK KİMYA ───────────────────────────────────
  {
    id: 'arom-tollens',
    unit: 'karbonil-aromatik',
    unitTitle: 'Karboniller ve Aromatik Kimya',
    lessonId: 'karbonil-aromatik/01-aldehit-ve-ketonlar',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { comp: 'Etanal (Asetaldehit)', res: 'Gümüş aynası oluşturur (Pozitif Tollens)', w1: 'Tepkime vermez (Negatif Tollens)', w2: 'Bromlu suyu anında renksizleştirir', w3: 'Kırmızı bakır çökeleği vermez' },
        { comp: 'Propanon (Aseton)', res: 'Tepkime vermez (Negatif Tollens)', w1: 'Gümüş aynası oluşturur (Pozitif Tollens)', w2: 'Karboksilik aside yükseltgenir', w3: 'Fehling ile tuğla kırmızısı çökelek verir' },
      ]);
      const { choices, answer } = packTextChoices(rng, cfg.res, [
        { text: cfg.w1, diag: 'Tollens ayıracı ($[\\text{Ag(NH}_3)_2]^+$) yalnızca aldehitlerle gümüş aynası verir; ketonlar yükseltgenmez!' },
        { text: cfg.w2, diag: 'Aldehit ve keton ayrımı için kullanılan klasik ayıraç Tollens/Fehling’dir.' },
        { text: cfg.w3, diag: 'Ketonlar zayıf yükseltgenlerle (Tollens ve Fehling) tepkime vermez.' },
      ]);
      return {
        tag: 'Aldehit vs. Keton: Tollens Ayıracı',
        prompt: `**${cfg.comp}** örneğine amonyaklı gümüş nitrat (Tollens ayıracı) eklenip hafifçe ısıtıldığında ne gözlenir?`,
        hint: 'Aldehitlerin karbonil karbonundaki C–H bağı yükseltgenebilir; ketonlarda bu hidrojen yoktur.',
        choices,
        answer,
        steps: [
          `${cfg.comp} → **${cfg.res}**.`,
        ],
        mistakeNote: 'Tollens (gümüş aynası) ve Fehling (kırmızı $\\text{Cu}_2\\text{O}$) aldehitleri ketonlardan ayırır.',
      };
    },
  },
  {
    id: 'arom-huckel',
    unit: 'karbonil-aromatik',
    unitTitle: 'Karboniller ve Aromatik Kimya',
    lessonId: 'karbonil-aromatik/03-benzen-aromatiklik-ve-eas',
    difficulty: 2,
    build: (rng) => {
      const n = rng.pick([1, 2, 3]);
      const pi = 4 * n + 2;
      const { choices, answer } = packChoices(
        rng,
        pi,
        [
          { val: 4 * n, diag: '$4n$ sayısı aromatik değil, anti-aromatik sistemleri verir!' },
          { val: 2 * n + 2, diag: 'Hückel formülü $2n+2$ değil, $4n+2$’dir!' },
          { val: 4 * n + 4, diag: '$4n+4$ yine $4k$ formundadır (anti-aromatik).' },
        ],
        'π e⁻',
        0,
      );
      return {
        tag: 'Hückel Aromatiklik Kuralı (4n + 2)',
        diagram: { type: 'aromatic-eas', group: '-H', dir: 'Simetrik Benzen' },
        prompt: `Hückel kuralına göre düzlemsel, tam konjuge ve halkalı bir bileşiğin $n = ${n}$ için **aromatik** olabilmesi amacıyla kaç adet delokalize **$\\pi$ elektronuna** sahip olması gerekir?`,
        hint: 'Hückel formülü: $N_{\\pi} = 4n + 2$.',
        choices,
        answer,
        steps: [
          `Hückel kuralı: $N_{\\pi} = 4(${n}) + 2 = ${pi}\\ \\pi\\ e^-$.`,
        ],
        mistakeNote: 'Aromatik sayılar: $2, 6, 10, 14, 18\\ \\pi\\ e^-$; anti-aromatik sayılar: $4, 8, 12\\ \\pi\\ e^-$.',
      };
    },
  },
  {
    id: 'arom-eas',
    unit: 'karbonil-aromatik',
    unitTitle: 'Karboniller ve Aromatik Kimya',
    lessonId: 'karbonil-aromatik/03-benzen-aromatiklik-ve-eas',
    difficulty: 3,
    build: (rng) => {
      const cfg = rng.pick([
        { group: '-OH (Fenol)', dir: 'Orto / Para yönlendirici (Kuvvetli Aktive Edici)', w1: 'Meta yönlendirici (Deaktive Edici)', w2: 'Tepkimeyi tamamen durdurur', w3: 'Yalnızca meta konumuna yönlendirir' },
        { group: '-NO₂ (Nitrobenzen)', dir: 'Meta yönlendirici (Kuvvetli Deaktive Edici)', w1: 'Orto / Para yönlendirici (Aktive Edici)', w2: 'Halkayı benzenden 1000 kat hızlandırır', w3: 'Yalnızca para konumuna yönlendirir' },
        { group: '-Cl (Klorobenzen)', dir: 'Orto / Para yönlendirici (Zayıf Deaktive Edici istisna)', w1: 'Meta yönlendirici (Aktive Edici)', w2: 'Halkayı aşırı hızlandırır', w3: 'Yalnızca meta konumuna yönlendirir' },
      ]);
      const { choices, answer } = packTextChoices(rng, cfg.dir, [
        { text: cfg.w1, diag: 'Elektron verenler ($-\\text{OH}, -\\text{CH}_3$) aktive + o/p; elektron çekenler ($-\\text{NO}_2$) deaktive + meta; halojenler ($-\\text{Cl}$) deaktive ama o/p istisnasıdır!' },
        { text: cfg.w2, diag: 'Grubun halka elektron yoğunluğuna (rezonans vs. indüktif) etkisini kontrol et.' },
        { text: cfg.w3, diag: 'Yönlendirici etki her zaman o/p çifti veya meta şeklindedir.' },
      ]);
      return {
        tag: 'EAS Yönlendirici Gruplar (o/p vs. Meta)',
        diagram: { type: 'aromatic-eas', group: cfg.group.split(' ')[0], dir: '?' },
        prompt: `Benzen halkasına bağlı **${cfg.group}** grubu, yeni bir elektrofilik aromatik sübstitüsyon (EAS) tepkimesinde halkayı nasıl etkiler?`,
        hint: '$-\\text{OH}/-\\text{NH}_2/-\\text{CH}_3$: aktive + o/p; $-\\text{NO}_2/-\\text{COOH}$: deaktive + meta; $-\\text{Cl}/-\\text{Br}$: deaktive + o/p!',
        choices,
        answer,
        steps: [
          `**${cfg.group}** grubunun etkisi: **${cfg.dir}**.`,
        ],
        mistakeNote: 'Halojenler ($-\\text{F}, -\\text{Cl}, -\\text{Br}, -\\text{I}$) indüktif olarak deaktive edici, rezonansla orto/para yönlendirici tek istisnadır!',
      };
    },
  },

  // ── 18. ANORGANİK VE KOORDİNASYON KİMYASI ───────────────────────────────
  {
    id: 'coord-ox',
    unit: 'koordinasyon-kimyasi',
    unitTitle: 'Anorganik ve Koordinasyon Kimyası',
    lessonId: 'koordinasyon-kimyasi/01-gecis-metalleri-ve-kompleks-iyonlar',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { form: '[Fe(CN)₆]³⁻', met: 'Fe', ox: 3, lig: 'CN⁻ (−1)', w1: 2, w2: 6, w3: -3 },
        { form: '[Fe(CN)₆]⁴⁻', met: 'Fe', ox: 2, lig: 'CN⁻ (−1)', w1: 3, w2: 4, w3: -4 },
        { form: '[Co(NH₃)₅Cl]²⁺', met: 'Co', ox: 3, lig: '5 NH₃ (0) + Cl⁻ (−1)', w1: 2, w2: 1, w3: 5 },
        { form: '[Cr(H₂O)₄Cl₂]⁺', met: 'Cr', ox: 3, lig: '4 H₂O (0) + 2 Cl⁻ (−1)', w1: 1, w2: 2, w3: 4 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.ox,
        [
          { val: cfg.w1, diag: 'Ligand yüklerini kompleksin toplam yüküyle toplarken işaret hatası yaptın!' },
          { val: cfg.w2, diag: 'Koordinasyon sayısını (ligand adedini) yükseltgenme basamağıyla karıştırdın!' },
          { val: cfg.w3, diag: 'Geçiş metalleri komplekslerde pozitif yükseltgenme basamağına sahiptir.' },
        ],
        '',
        0,
      );
      return {
        tag: 'Kompleks İyonda Yükseltgenme Basamağı',
        diagram: { type: 'cft-split', formula: cfg.form, ligand: cfg.lig },
        prompt: `$${cfg.form}$ kompleks iyonunda merkez geçiş metali **${cfg.met}** atomunun yükseltgenme basamağı kaçtır?`,
        hint: 'Merkez metal yükü ($x$) + tüm ligand yükleri = kompleksin toplam yükü.',
        choices,
        answer,
        steps: [
          `Ligandlar: ${cfg.lig}.`,
          `Yük denkliği çözüldüğünde **${cfg.met}** yükseltgenme basamağı $= +${cfg.ox}$.`,
        ],
        mistakeNote: '$\text{NH}_3$ ve $\text{H}_2\text{O}$ nötr ($0$), $\text{CN}^-$ ve $\text{Cl}^-$ ise $-1$ yüklü ligandlardır.',
      };
    },
  },
  {
    id: 'coord-color',
    unit: 'koordinasyon-kimyasi',
    unitTitle: 'Anorganik ve Koordinasyon Kimyası',
    lessonId: 'koordinasyon-kimyasi/02-kristal-alan-kurami-ve-renkler',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { abs: 'Kırmızı (~650 nm)', obs: 'Yeşil', w1: 'Kırmızı', w2: 'Mavi', w3: 'Mor' },
        { abs: 'Turuncu (~600 nm)', obs: 'Mavi', w1: 'Turuncu', w2: 'Yeşil', w3: 'Sarı' },
        { abs: 'Sarı (~580 nm)', obs: 'Mor', w1: 'Sarı', w2: 'Kırmızı', w3: 'Turuncu' },
      ]);
      const { choices, answer } = packTextChoices(rng, cfg.obs, [
        { text: cfg.w1, diag: 'Soğurulan rengi değil, renk çarkında onun tam karşısındaki TAMAMLAYICI rengi görürüz!' },
        { text: cfg.w2, diag: 'Tamamlayıcı çiftler: Kırmızı↔Yeşil, Turuncu↔Mavi, Sarı↔Mor!' },
        { text: cfg.w3, diag: 'Renk çarkı karşıtlarını tekrar kontrol et.' },
      ]);
      return {
        tag: 'Kristal Alan Kuramı & Tamamlayıcı Renk',
        prompt: `Bir geçiş metali kompleksi $d \\to d$ geçişi sırasında görünür ışıktan **${cfg.abs}** rengini soğuruyorsa çözelti gözümüze hangi renkte görünür?`,
        hint: 'Renk çarkında karşıt renkler: Kırmızı↔Yeşil, Turuncu↔Mavi, Sarı↔Mor.',
        choices,
        answer,
        steps: [
          `Soğurulan renk: ${cfg.abs}.`,
          `Gözlenen tamamlayıcı renk: **${cfg.obs}**.`,
        ],
        mistakeNote: 'Bir madde hangi rengi soğurursa, o rengin tam karşısındaki tamamlayıcı rengi yansıtır.',
      };
    },
  },
  {
    id: 'coord-chelate',
    unit: 'koordinasyon-kimyasi',
    unitTitle: 'Anorganik ve Koordinasyon Kimyası',
    lessonId: 'koordinasyon-kimyasi/03-selat-etkisi-ve-biyoinorganik-kimya',
    difficulty: 3,
    build: (rng) => {
      const cfg = rng.pick([
        { rxn: '$[\\text{Ni(H}_2\\text{O)}_6]^{2+} + \\text{EDTA}^{4-} \\rightleftharpoons [\\text{Ni(EDTA)}]^{2-} + 6\\text{H}_2\\text{O}$', dn: 5, w1: 0, w2: 6, w3: -5 },
        { rxn: '$[\\text{Ni(H}_2\\text{O)}_6]^{2+} + 3\\text{en} \\rightleftharpoons [\\text{Ni(en)}_3]^{2+} + 6\\text{H}_2\\text{O}$', dn: 3, w1: 0, w2: 6, w3: 1 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.dn,
        [
          { val: cfg.w1, diag: 'Giren ve ürünlerdeki toplam çözünmüş tanecik (molekül/iyon) sayıları eşit değildir!' },
          { val: cfg.w2, diag: '6 su molekülü açığa çıktı ama girenlerdeki kompleks ve ligand sayısını çıkarmayı unuttun!' },
          { val: cfg.w3, diag: 'Şelat etkisinde ürünlerde daha fazla serbest tanecik oluşur ($\\Delta n > 0$).' },
        ],
        'mol',
        0,
      );
      return {
        tag: 'Şelat Etkisi & Entropi Kazancı (Δn)',
        prompt: `${cfg.rxn} şelat tepkimesinde çözeltideki toplam serbest tanecik sayısındaki net artış ($\\Delta n = n_{\\text{ürün}} - n_{\\text{giren}}$) kaç moldür?`,
        hint: 'Ürünlerdeki toplam katsayıdan girenlerdeki toplam katsayıyı çıkar.',
        choices,
        answer,
        steps: [
          `Ürünler $= 1 + 6 = 7$ tanecik; girenler $= ${7 - cfg.dn}$ tanecik → $\\Delta n = +${cfg.dn}\\ \\text{mol}$ (büyük entropi artışı $\\Delta S \\gg 0$!).`,
        ],
        mistakeNote: 'Şelat komplekslerinin olağanüstü kararlılığı temel olarak entropi artışından ($\\Delta n > 0 \\Rightarrow \\Delta S > 0$) kaynaklanır.',
      };
    },
  },

  // ── 19. ANALİTİK VE ENSTRÜMANTAL KİMYA ──────────────────────────────────
  {
    id: 'anal-tlc',
    unit: 'analitik-enstrumantal',
    unitTitle: 'Analitik ve Enstrümantal Kimya',
    lessonId: 'analitik-enstrumantal/03-kromatografi-ve-kalibrasyon-analizi',
    difficulty: 1,
    build: (rng) => {
      const dSol = rng.pick([8, 10, 12]);
      const dSub = rng.pick([2, 3, 4, 6]);
      const rf = Number((dSub / dSol).toFixed(2));
      const { choices, answer } = packChoices(
        rng,
        rf,
        [
          { val: Number((dSol / dSub).toFixed(2)), diag: 'Formülü ters çevirdin! $R_f$ asla $1$’den büyük olamaz.' },
          { val: Number(((dSol - dSub) / dSol).toFixed(2)), diag: 'Maddenin yürüdüğü mesafe yerine kalan mesafeyi böldün!' },
          { val: Number((rf / 2).toFixed(2)), diag: 'Oranlama adımında yarıya böldün.' },
        ],
        '',
        2,
      );
      return {
        tag: 'TLC Kromatografi R_f Hesabı',
        diagram: { type: 'tlc-plate', dSol, dSub },
        prompt: `İnce tabaka kromatografisinde (TLC) çözücü cephesi $d_{\\text{çözücü}} = ${dSol}\\ \\text{cm}$, analiz edilen boya lekesi $d_{\\text{madde}} = ${dSub}\\ \\text{cm}$ yürümüştür. Bu maddenin **$R_f$** değeri kaçtır?`,
        hint: '$R_f = d_{\\text{madde}} / d_{\\text{çözücü}}$.',
        choices,
        answer,
        steps: [
          `$R_f = \\dfrac{${dSub}}{${dSol}} = ${fmt(rf, 2)}$.`,
        ],
        mistakeNote: '$R_f$ değeri her zaman $0$ ile $1$ arasında birimsiz bir sayıdır.',
      };
    },
  },
  {
    id: 'anal-ir',
    unit: 'analitik-enstrumantal',
    unitTitle: 'Analitik ve Enstrümantal Kimya',
    lessonId: 'analitik-enstrumantal/01-ir-spektroskopisi-ve-fonksiyonel-gruplar',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { peak: '3300 cm⁻¹ civarında çok GENİŞ ve yuvarlak bant', grp: 'Alkol hidroksil (–OH, hidrojen bağlı)', w1: 'Karbonil (C=O)', w2: 'Alkin (C≡C)', w3: 'Alkan (C–C)' },
        { peak: '1715 cm⁻¹ civarında çok KESKİN ve şiddetli pik', grp: 'Karbonil grubu (C=O)', w1: 'Alkol (–OH)', w2: 'Uç alkin (≡C–H)', w3: 'C–H eğilme' },
        { peak: '2150 cm⁻¹ civarında belirgin pik', grp: 'Alkin üçlü bağı (C≡C)', w1: 'Karbonil (C=O)', w2: 'Alkol (–OH)', w3: 'Eter (C–O)' },
      ]);
      const { choices, answer } = packTextChoices(rng, cfg.grp, [
        { text: cfg.w1, diag: 'Ana IR bölgeleri: –OH (geniş ~3300), C≡C (~2150), C=O (keskin ~1715 cm⁻¹)!' },
        { text: cfg.w2, diag: 'Dalga sayısı aralığını tekrar kontrol et.' },
        { text: cfg.w3, diag: '1500 cm⁻¹ altı parmak izi bölgesidir; fonksiyonel gruplar 1500–4000 cm⁻¹ arasındadır.' },
      ]);
      return {
        tag: 'IR Spektroskopisi Karakteristik Pikler',
        prompt: `Bilinmeyen bir organik bileşiğin IR spektrumunda **${cfg.peak}** gözleniyor. Bu sinyal hangi fonksiyonel grubun varlığına işaret eder?`,
        hint: '–OH: geniş ~3300; C≡C: ~2150; C=O: keskin ~1715 cm⁻¹.',
        choices,
        answer,
        steps: [
          `Gözlenen bant: ${cfg.peak} → **${cfg.grp}**.`,
        ],
        mistakeNote: 'Hidrojen bağı –OH bağının gerilme enerjisini yayarak piki genişletir; C=O ise bıçak gibi keskindir.',
      };
    },
  },
  {
    id: 'anal-nmr',
    unit: 'analitik-enstrumantal',
    unitTitle: 'Analitik ve Enstrümantal Kimya',
    lessonId: 'analitik-enstrumantal/02-nmr-ve-kutle-spektrometrisi',
    difficulty: 3,
    build: (rng) => {
      const n = rng.pick([1, 2, 3, 6]);
      const mult = n + 1;
      const { choices, answer } = packChoices(
        rng,
        mult,
        [
          { val: n, diag: 'Yarılma sayısı komşu proton sayısı $n$ değil, $n + 1$’dir!' },
          { val: n + 2, diag: 'Formül $n+2$ değil, $n+1$ kuralıdır.' },
          { val: 2 * n, diag: 'Eşdeğer komşu protonlar için $n + 1$ kullanılır.' },
        ],
        'pik',
        0,
      );
      return {
        tag: '¹H NMR (n + 1) Yarılma Kuralı',
        prompt: `$^1\\text{H}$ NMR spektrumunda bir proton grubunun hemen komşu karbonunda **$n = ${n}$ adet eşdeğer hidrojen** bulunmaktadır. $(n + 1)$ kuralına göre bu sinyal kaç alt pike yarılır?`,
        hint: 'Komşu eşdeğer proton sayısı $n$ ise yarılma $= n + 1$.',
        choices,
        answer,
        steps: [
          `$(n + 1)$ kuralı: $${n} + 1 = ${mult}$ alt pik.`,
        ],
        mistakeNote: 'Örneğin etanolde $-\\text{CH}_3$ komşusundaki $2$ H yüzünden üçlü (3), $-\\text{CH}_2-$ komşusundaki $3$ H yüzünden dörtlü (4) yarılır.',
      };
    },
  },

  // ── 20. BİYOKİMYA ───────────────────────────────────────────────────────
  {
    id: 'bio-chargaff',
    unit: 'biyokimya',
    unitTitle: 'Biyokimya ve Yaşam Molekülleri',
    lessonId: 'biyokimya/03-karbonhidratlar-lipitler-ve-dna',
    difficulty: 1,
    build: (rng) => {
      const a = rng.pick([18, 22, 26, 32]);
      const g = 50 - a;
      const { choices, answer } = packChoices(
        rng,
        g,
        [
          { val: a, diag: 'Guanin ($\\text{G}$) oranı Adenine ($\\text{A}$) değil, $50 - \\%\\text{A}$ değerine eşittir!' },
          { val: 100 - 2 * a, diag: 'Hem $\\text{G}$ hem $\\text{C}$ toplamını buldun; sadece Guanin için ikiye bölmelisin!' },
          { val: 100 - a, diag: '$\\text{T}$ oranını ($= \\text{A}$) çıkarmayı unuttun!' },
        ],
        '%',
        0,
      );
      return {
        tag: 'DNA Chargaff Baz Eşleşmesi',
        prompt: `Çift sarmallı bir DNA molekülünde **Adenin ($\\text{A}$) oranı $\\%${a}$** ise **Guanin ($\\text{G}$) oranı** yüzde kaçtır?`,
        hint: '$\\text{A} = \\text{T}$ ve $\\text{G} = \\text{C}$ olduğundan $\\text{A} + \\text{G} = 50\\%$.',
        choices,
        answer,
        steps: [
          `$\\text{A} = \\text{T} = ${a}\\% \\Rightarrow \\text{A} + \\text{T} = ${2 * a}\\%$.`,
          `$\\text{G} + \\text{C} = 100 - ${2 * a} = ${100 - 2 * a}\\% \\Rightarrow \\text{G} = ${g}\\%$.`,
        ],
        mistakeNote: 'Çift sarmallı DNA’da daima $\\text{A} + \\text{G} = \\text{T} + \\text{C} = 50\\%$.',
      };
    },
  },
  {
    id: 'bio-pi',
    unit: 'biyokimya',
    unitTitle: 'Biyokimya ve Yaşam Molekülleri',
    lessonId: 'biyokimya/01-amino-asitler-ve-protein-yapisi',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { name: 'Glisin', pk1: 2.3, pk2: 9.7, pi: 6.0 },
        { name: 'Alanin', pk1: 2.4, pk2: 9.8, pi: 6.1 },
        { name: 'Valin', pk1: 2.3, pk2: 9.6, pi: 5.95 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.pi,
        [
          { val: Number((cfg.pk1 + cfg.pk2).toFixed(1)), diag: 'İki $\\text{p}K_a$ değerini topladıktan sonra $2$’ye bölmeyi unuttun!' },
          { val: Number((cfg.pk2 - cfg.pk1).toFixed(1)), diag: 'Ortalamasını almak yerine farkını aldın!' },
          { val: 7.0, diag: 'İzoelektrik nokta her zaman $7{,}0$ değildir; $(\\text{p}K_{a1} + \\text{p}K_{a2})/2$ ile hesaplanır.' },
        ],
        '',
        2,
      );
      return {
        tag: 'Amino Asit İzoelektrik Noktası (pI)',
        prompt: `Yan zinciri iyonlaşmayan **${cfg.name}** amino asidinin $\\text{p}K_{a1} = ${fmt(cfg.pk1, 1)}$ ve $\\text{p}K_{a2} = ${fmt(cfg.pk2, 1)}$’dir. Net yükün sıfır olduğu **izoelektrik nokta ($\\text{pI}$)** kaçtır?`,
        hint: '$\\text{pI} = (\\text{p}K_{a1} + \\text{p}K_{a2}) / 2$.',
        choices,
        answer,
        steps: [
          `$\\text{pI} = \\dfrac{${fmt(cfg.pk1, 1)} + ${fmt(cfg.pk2, 1)}}{2} = ${fmt(cfg.pi, 2)}$.`,
        ],
        mistakeNote: '$\\text{pH} = \\text{pI}$ noktasında amino asit zwitteriyon hâlindedir ve net yükü sıfırdır.',
      };
    },
  },
  {
    id: 'bio-mm',
    unit: 'biyokimya',
    unitTitle: 'Biyokimya ve Yaşam Molekülleri',
    lessonId: 'biyokimya/02-enzim-kinetigi-ve-michaelis-menten',
    difficulty: 3,
    build: (rng) => {
      const vmax = rng.pick([80, 100, 120]);
      const km = rng.pick([4, 5, 10]);
      const s = rng.pick([km, km * 3]);
      const v = (vmax * s) / (km + s);
      const { choices, answer } = packChoices(
        rng,
        v,
        [
          { val: vmax, diag: 'Enzim ancak $[S] \\gg K_m$ iken $V_{\\max}$’a ulaşır!' },
          { val: vmax * (km / (km + s)), diag: 'Payda $[S]$ yerine $K_m$ yazdın!' },
          { val: vmax / 4, diag: 'Michaelis–Menten kesrini tekrar hesapla.' },
        ],
        'μM/s',
        0,
      );
      return {
        tag: 'Michaelis–Menten Enzim Hızı',
        diagram: { type: 'mm-enzyme', vmax, km, s },
        prompt: `Bir enzimin $V_{\\max} = ${vmax}\\ \\mu\\text{M/s}$ ve $K_m = ${km}\\ \\text{mM}$’dır. Substrat derişimi $[S] = ${s}\\ \\text{mM}$ olduğunda başlangıç tepkime hızı ($v$) kaç $\\mu\\text{M/s}$ olur?`,
        hint: '$v = \\dfrac{V_{\\max}[S]}{K_m + [S]}$.',
        choices,
        answer,
        steps: [
          `$v = \\dfrac{${vmax} \\times ${s}}{${km} + ${s}} = ${v}\\ \\mu\\text{M/s}$.`,
        ],
        mistakeNote: '$[S] = K_m$ iken $v = V_{\\max}/2$; $[S] = 3K_m$ iken $v = 0{,}75\\,V_{\\max}$.',
      };
    },
  },

  // ── 21. YÜZEY KİMYASI, KOLLOİDLER VE KATALİZ ────────────────────────────
  {
    id: 'surf-langmuir',
    unit: 'yuzey-kimyasi-kataliz',
    unitTitle: 'Yüzey Kimyası, Kolloidler ve Kataliz',
    lessonId: 'yuzey-kimyasi-kataliz/01-adsorpsiyon-ve-langmuir-izotermi',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { K: 0.5, P: 2, th: 0.5 },
        { K: 1, P: 3, th: 0.75 },
        { K: 2, P: 2, th: 0.8 },
        { K: 0.5, P: 6, th: 0.75 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.th,
        [
          { val: Number((cfg.K * cfg.P).toFixed(2)), diag: 'Paydadaki $(1 + KP)$ terimini unuttun; yüzey kaplama oranı $\\theta$ asla $1$’i geçemez!' },
          { val: Number((1 / (1 + cfg.K * cfg.P)).toFixed(2)), diag: 'Kaplanan yüzey ($\\theta$) yerine boş kalan yüzey ($1 - \\theta$) oranını buldun!' },
          { val: Number((cfg.th / 2).toFixed(2)), diag: 'Kesir hesabını tekrar kontrol et.' },
        ],
        '',
        2,
      );
      return {
        tag: 'Langmuir Adsorpsiyon İzotermi (θ)',
        diagram: { type: 'langmuir-surf', K: cfg.K, P: cfg.P },
        prompt: `Langmuir adsorpsiyon sabiti $K = ${fmt(cfg.K, 1)}\\ \\text{atm}^{-1}$ olan bir katalizör yüzeyinde gaz basıncı $P = ${cfg.P}\\ \\text{atm}$’dir. Yüzey kaplama oranı ($\\theta$) kaçtır?`,
        hint: '$\\theta = \\dfrac{KP}{1 + KP}$.',
        choices,
        answer,
        steps: [
          `$KP = ${fmt(cfg.K, 1)} \\times ${cfg.P} = ${fmt(cfg.K * cfg.P, 1)}$.`,
          `$\\theta = \\dfrac{${fmt(cfg.K * cfg.P, 1)}}{1 + ${fmt(cfg.K * cfg.P, 1)}} = ${fmt(cfg.th, 2)}$.`,
        ],
        mistakeNote: 'Langmuir izotermi tek tabakalı (monolayer) homojen yüzey adsorpsiyonunu modeller ($0 \\le \\theta \\le 1$).',
      };
    },
  },
  {
    id: 'surf-colloid',
    unit: 'yuzey-kimyasi-kataliz',
    unitTitle: 'Yüzey Kimyası, Kolloidler ve Kataliz',
    lessonId: 'yuzey-kimyasi-kataliz/03-kolloidler-miseller-ve-yuzey-gerilimi',
    difficulty: 2,
    build: (rng) => {
      const { choices, answer } = packTextChoices(
        rng,
        'Kolloid (1–1000 nm tanecikler Tyndall saçılması yapar)',
        [
          { text: 'Gerçek çözelti (< 1 nm iyon/molekül)', diag: 'Gerçek çözeltilerde (tuzlu su, şekerli su) tanecikler çok küçük olduğu için ışığı saçmaz (Tyndall gözlenmez)!' },
          { text: 'Saf su', diag: 'Saf su ışığı saçmaz; lazer demeti yan profilden görünmez.' },
          { text: 'Kaba süspansiyon (> 1000 nm, hızla dibe çöker)', diag: 'Süspansiyonlar homojen görünmez ve bekletilince hızla çöker.' },
        ],
      );
      return {
        tag: 'Kolloidler ve Tyndall Saçılması',
        prompt: `Bekletildiğinde dibe çökmeyen, çıplak gözle homojen görünen ancak içinden lazer ışını geçirildiğinde ışık yolunu net biçimde gösteren (Tyndall etkisi) karışım türü hangisidir?`,
        hint: '1–1000 nm aralığındaki süt, sis ve sabunlu su bu sınıftadır.',
        choices,
        answer,
        steps: [
          'Dibe çökmeme + Tyndall ışık saçılması = **Kolloid** ($1$–$1000\\ \\text{nm}$).',
        ],
        mistakeNote: 'Tyndall etkisi gerçek çözeltilerle kolloidleri ayırt etmenin en hızlı deneysel yoludur.',
      };
    },
  },
  {
    id: 'surf-catalyst',
    unit: 'yuzey-kimyasi-kataliz',
    unitTitle: 'Yüzey Kimyası, Kolloidler ve Kataliz',
    lessonId: 'yuzey-kimyasi-kataliz/02-heterojen-kataliz-ve-yuzey-tepkimeleri',
    difficulty: 3,
    build: (rng) => {
      const { choices, answer } = packTextChoices(
        rng,
        'Aktif merkezlere geri dönüşümsüz bağlanıp yüzeyi tıkaması (katalizör zehirlenmesi)',
        [
          { text: 'Tepkimenin ΔH değerini pozitife çevirmesi', diag: 'Hiçbir katalizör veya zehir tepkimenin termodinamik $\\Delta H$ değerini değiştiremez!' },
          { text: 'Platinin erime noktasını 25 °C’ye düşürmesi', diag: 'Sorun fiziksel erime değil, aktif yüzey merkezlerinin bloke olmasıdır.' },
          { text: 'Egzoz gazını tamamen dondurması', diag: 'Katalitik konvertör yüksek sıcaklıkta çalışır; sorun yüzey tıkanmasıdır.' },
        ],
      );
      return {
        tag: 'Heterojen Katalizör Zehirlenmesi',
        prompt: `Otomobil katalitik konvertörlerinde eser miktarda kurşun ($\\text{Pb}$) veya kükürt ($\\text{S}$) bulunmasının platin ($\\text{Pt}$) katalizörünü hızla işlevsiz bırakmasının temel mekanizması nedir?`,
        hint: 'Zehirleyici atomlar giren gazlara yer bırakmaz.',
        choices,
        answer,
        steps: [
          'Pb ve S atomları platin yüzeyindeki aktif merkezlere çok kuvvetli (geri dönüşümsüz) kemisorpsiyonla bağlanır.',
          'Bu yüzden CO ve NOₓ molekülleri yüzeye tutunamaz (**katalizör zehirlenmesi**).',
        ],
        mistakeNote: 'Sabatier ilkesi: İdeal katalizör ne çok zayıf ne de zehirleyici kadar kuvvetli bağlanmalıdır.',
      };
    },
  },

  // ── 22. ÇEVRE VE YEŞİL KİMYA ────────────────────────────────────────────
  {
    id: 'green-ae',
    unit: 'cevre-yesil-kimya',
    unitTitle: 'Çevre ve Yeşil Kimya',
    lessonId: 'cevre-yesil-kimya/03-yesil-kimya-ve-atom-ekonomisi',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { mProd: 60, mTot: 100, ae: 60 },
        { mProd: 80, mTot: 200, ae: 40 },
        { mProd: 150, mTot: 200, ae: 75 },
        { mProd: 90, mTot: 120, ae: 75 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.ae,
        [
          { val: 100 - cfg.ae, diag: 'Hedef ürün yüzdesi yerine atık (yan ürün) yüzdesini hesapladın!' },
          { val: Math.round((cfg.mTot / cfg.mProd) * 100), diag: 'Pay ve paydayı ters yazdın; Atom Ekonomisi %100’ü geçemez!' },
          { val: 100, diag: 'Yan ürün oluştuğu için Atom Ekonomisi %100 olamaz.' },
        ],
        '%',
        0,
      );
      return {
        tag: 'Yeşil Kimya: Atom Ekonomisi (%AE)',
        diagram: { type: 'atom-econ', mProd: cfg.mProd, mTot: cfg.mTot },
        prompt: `Bir kimyasal sentezde girenlerin toplam mol kütlesi $${cfg.mTot}\\ \\text{g/mol}$, elde edilmek istenen hedef ürünün mol kütlesi $${cfg.mProd}\\ \\text{g/mol}$’dür. Bu tepkimenin **Atom Ekonomisi ($\\%\\text{AE}$)** yüzde kaçtır?`,
        hint: '$\\%\\text{AE} = (M_{\\text{hedef ürün}} / \\sum M_{\\text{girenler}}) \\times 100$.',
        choices,
        answer,
        steps: [
          `$\\%\\text{AE} = \\dfrac{${cfg.mProd}}{${cfg.mTot}} \\times 100 = \\%${cfg.ae}$.`,
        ],
        mistakeNote: 'Yüksek atom ekonomisi, atığı sonradan temizlemek yerine en baştan üretmemeyi hedefler.',
      };
    },
  },
  {
    id: 'green-ghg',
    unit: 'cevre-yesil-kimya',
    unitTitle: 'Çevre ve Yeşil Kimya',
    lessonId: 'cevre-yesil-kimya/02-sera-etkisi-ve-su-kimyasi',
    difficulty: 2,
    build: (rng) => {
      const { choices, answer } = packTextChoices(
        rng,
        'CO₂, CH₄ ve H₂O (titreşirken elektrik dipol momentleri değiştiği için IR soğururlar)',
        [
          { text: 'N₂ ve O₂ (atmosferin %99’unu oluşturdukları için)', diag: 'N₂ ve O₂ eş çekirdekli iki atomludur; titreşirken dipolleri değişmez ($\\Delta\\mu = 0$), bu yüzden IR soğurmazlar!' },
          { text: 'Argon (Ar) ve Helyum (He)', diag: 'Tek atomlu soygazların titreşim modu bile yoktur; sera gazı olamazlar.' },
          { text: 'Yalnızca N₂', diag: 'Azot ($\\text{N}_2$) simetrik olduğu için kızılötesi (IR) ışığa tamamen saydamdır.' },
        ],
      );
      return {
        tag: 'Sera Gazları ve Kızılötesi (IR) Soğurma',
        prompt: `Dünya’dan yayılan kızılötesi (IR) ısı ışınlarını soğurarak **sera etkisine** yol açan temel atmosfer gazları hangileridir ve bunun moleküler nedeni nedir?`,
        hint: 'Bir gazın IR soğurabilmesi için titreşim sırasında dipol momentinin değişmesi ($\\Delta\\mu \\neq 0$) gerekir.',
        choices,
        answer,
        steps: [
          '$\\text{N}_2$ ve $\\text{O}_2$ simetrik iki atomlu oldukları için $\\Delta\\mu = 0$ (IR-inaktif).',
          '$\\text{CO}_2$, $\\text{CH}_4$ ve $\\text{H}_2\\text{O}$ eğilme ve asimetrik gerilme modlarında $\\Delta\\mu \\neq 0$ olduğu için IR ışınlarını soğurur.',
        ],
        mistakeNote: 'Sera gazı olmanın fiziksel şartı IR titreşiminde dipol momenti değişimidir ($\\Delta\\mu \\neq 0$).',
      };
    },
  },
  {
    id: 'green-efactor',
    unit: 'cevre-yesil-kimya',
    unitTitle: 'Çevre ve Yeşil Kimya',
    lessonId: 'cevre-yesil-kimya/03-yesil-kimya-ve-atom-ekonomisi',
    difficulty: 3,
    build: (rng) => {
      const prod = rng.pick([5, 10, 20]);
      const waste = rng.pick([20, 40, 60, 100]);
      const ef = Number((waste / prod).toFixed(1));
      const { choices, answer } = packChoices(
        rng,
        ef,
        [
          { val: Number((prod / waste).toFixed(2)), diag: 'Ürün/atık oranını buldun; Sheldon E-faktörü Atık / Ürün olarak tanımlanır!' },
          { val: waste - prod, diag: 'Oranlamak yerine çıkarma yaptın!' },
          { val: Number(((waste + prod) / prod).toFixed(1)), diag: 'E-faktöründe pay yalnızca ATIK kütlesidir (hedef ürün dahil edilmez).' },
        ],
        '',
        1,
      );
      return {
        tag: 'Sheldon E-Faktörü Hesabı',
        prompt: `Bir ilaç fabrikasında $${prod}\\ \\text{kg}$ saf etken madde üretilirken toplam $${waste}\\ \\text{kg}$ çözücü ve yan ürün atığı oluşuyor. Bu sürecin **Sheldon E-Faktörü** kaçtır?`,
        hint: '$E = \\text{Toplam Atık Kütlesi} / \\text{Hedef Ürün Kütlesi}$.',
        choices,
        answer,
        steps: [
          `$E = \\dfrac{${waste}\\ \\text{kg atık}}{${prod}\\ \\text{kg ürün}} = ${fmt(ef, 1)}$.`,
        ],
        mistakeNote: 'E-faktörü ne kadar küçükse ($E \\to 0$), endüstriyel süreç o kadar temiz ve yeşildir.',
      };
    },
  },

  // ── 23. İSTATİSTİKSEL TERMODİNAMİK VE KİMYASAL POTANSİYEL ───────────────
  {
    id: 'stat-boltz',
    unit: 'istatistiksel-termodinamik',
    unitTitle: 'İstatistiksel Termodinamik ve Kimyasal Potansiyel',
    lessonId: 'istatistiksel-termodinamik/01-boltzmann-dagilimi-ve-bolusum-fonksiyonu',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { ratio: 'e⁻¹ ≈ 0,37', dE: 2.5, T: 300, ans: 0.37, w1: 1.0, w2: 0.14, w3: 2.72 },
        { ratio: 'e⁻² ≈ 0,14', dE: 5.0, T: 300, ans: 0.14, w1: 0.37, w2: 0.5, w3: 7.39 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.ans,
        [
          { val: cfg.w1, diag: 'Üstel $e^{-\\Delta E / RT}$ değerini kontrol et ($RT \\approx 2{,}5\\ \\text{kJ/mol}$).' },
          { val: cfg.w2, diag: 'Eksi işaretini veya üssün büyüklüğünü karıştırdın!' },
          { val: cfg.w3, diag: 'Eksi işaretini unutarak $e^{+x}$ hesapladın; üst düzey nüfusu tabandan büyük olamaz!' },
        ],
        '',
        2,
      );
      return {
        tag: 'Boltzmann Nüfus Oranı (N₁/N₀)',
        diagram: { type: 'boltz-levels', dE: cfg.dE, T: cfg.T },
        prompt: `$T = ${cfg.T}\\ \\text{K}$’de ($RT \\approx 2{,}5\\ \\text{kJ/mol}$) aralarında $\\Delta E = ${fmt(cfg.dE, 1)}\\ \\text{kJ/mol}$ enerji farkı bulunan eşit dejenere ($g_1 = g_0$) iki düzeyin Boltzmann nüfus oranı $N_1 / N_0$ yaklaşık kaçtır? ($e^{-1} \\approx 0{,}37,\\ e^{-2} \\approx 0{,}14$)`,
        hint: '$N_1 / N_0 = e^{-\\Delta E / RT}$.',
        choices,
        answer,
        steps: [
          `$\\Delta E / RT = ${fmt(cfg.dE, 1)} / 2{,}5 = ${cfg.dE / 2.5}$.`,
          `$N_1 / N_0 = ${cfg.ratio}$.`,
        ],
        mistakeNote: 'Termal dengede üst enerji düzeyi her zaman taban düzeyden daha az kalabalıktır ($N_1 < N_0$).',
      };
    },
  },
  {
    id: 'stat-entropy',
    unit: 'istatistiksel-termodinamik',
    unitTitle: 'İstatistiksel Termodinamik ve Kimyasal Potansiyel',
    lessonId: 'istatistiksel-termodinamik/02-mikrodurumlar-ve-istatistiksel-entropi',
    difficulty: 2,
    build: (rng) => {
      const N = rng.pick([4, 6, 8]);
      const W = Math.pow(2, N);
      const { choices, answer } = packChoices(
        rng,
        W,
        [
          { val: 2 * N, diag: 'Toplam mikrodurum sayısı $2 \\cdot N$ değil, $2^N$’dir!' },
          { val: N * N, diag: '$2^N$ yerine $N^2$ hesapladın!' },
          { val: Math.pow(2, N - 1), diag: 'Her bir molekülün 2 seçimi vardır: $2^N$.' },
        ],
        'mikrodurum',
        0,
      );
      return {
        tag: 'Boltzmann Mikrodurum Sayısı (W = 2^N)',
        prompt: `İki eşit bölmeli bir kapta her biri sol veya sağ bölmede bulunabilen **$N = ${N}$ adet ayırt edilebilir gaz molekülü** serbestçe dağıldığında toplam kaç farklı mikrodurum ($W$) oluşabilir?`,
        hint: 'Her molekül için $2$ bağımsız konum seçeneği vardır: $W = 2^N$.',
        choices,
        answer,
        steps: [
          `Toplam mikrodurum sayısı: $W = 2^N = 2^{${N}} = ${W}$.`,
        ],
        mistakeNote: '$W$ üstel büyüdüğü için Boltzmann entropisi $S = k_B \\ln W$ logaritmik tanımlanarak toplamsal kılınmıştır.',
      };
    },
  },
  {
    id: 'stat-chempot',
    unit: 'istatistiksel-termodinamik',
    unitTitle: 'İstatistiksel Termodinamik ve Kimyasal Potansiyel',
    lessonId: 'istatistiksel-termodinamik/03-kimyasal-potansiyel-ve-faz-dengesi',
    difficulty: 3,
    build: (rng) => {
      const { choices, answer } = packTextChoices(
        rng,
        'En düşük kimyasal potansiyele (μ) sahip faz kararlıdır; gaz eğimi (−S_m) en diktir',
        [
          { text: 'En yüksek kimyasal potansiyele (μ) sahip faz kararlıdır', diag: 'Madde daima yüksek $\\mu$’dan DÜŞÜK $\\mu$’ya akar; en düşük $\\mu$ fazı kararlıdır!' },
          { text: 'Katı fazın μ(T) eğimi gazdan daha diktir', diag: '$(\\partial \\mu / \\partial T)_P = -S_m$; gazın entropisi en büyük olduğu için gaz doğrusu en dik aşağı iner!' },
          { text: 'Faz geçişinde iki fazın kimyasal potansiyelleri farklıdır', diag: 'Erime ve kaynama noktalarında dengedeki iki fazın kimyasal potansiyelleri EŞİTTİR ($\\mu_1 = \\mu_2$).' },
        ],
      );
      return {
        tag: 'Kimyasal Potansiyel (μ) ve Faz Dengesi',
        prompt: `Sabit basınçta bir saf maddenin katı, sıvı ve gaz fazları için $\\mu(T)$ (kimyasal potansiyel–sıcaklık) grafiği incelendiğinde hangisi doğrudur?`,
        hint: 'Molar Gibbs enerjisi $\\mu = G_m$ en küçük olan faz kazanır ve eğim $-S_m$’dir.',
        choices,
        answer,
        steps: [
          'Denge şartı: $\\mu$ en düşük olan faz termodinamik olarak kararlıdır.',
          '$S_m(\\text{gaz}) \\gg S_m(\\text{sıvı}) > S_m(\\text{katı})$ olduğundan gazın $-S_m$ eğimi en diktir.',
        ],
        mistakeNote: 'Yüksek sıcaklıkta gaz fazının kazanmasının sebebi $-S_m T$ teriminin $\\mu_{\\text{gaz}}$’ı hızla aşağı çekmesidir.',
      };
    },
  },

  // ── 24. POLİMER VE NANOMALZEME KİMYASI ──────────────────────────────────
  {
    id: 'nano-sv',
    unit: 'polimer-nanomalzeme',
    unitTitle: 'Polimer ve Nanomalzeme Kimyası',
    lessonId: 'polimer-nanomalzeme/02-nanokimya-ve-kuantum-noktalari',
    difficulty: 1,
    build: (rng) => {
      const d = rng.pick([2, 3, 6]);
      const sv = 6 / d;
      const { choices, answer } = packChoices(
        rng,
        sv,
        [
          { val: d / 6, diag: 'Kesri ters çevirdin! Yüzey/hacim oranı $S/V = 6/d$’dir.' },
          { val: 6 * d, diag: 'Çapla bölmek yerine çarptın; parçacık küçüldükçe $S/V$ büyür!' },
          { val: 3 / d, diag: 'Küre/küp için $S/V = 6/d$ (yarıçap $r$ cinsinden $3/r$).' },
        ],
        'nm⁻¹',
        1,
      );
      return {
        tag: 'Nanoparçacık Yüzey/Hacim Oranı (S/V)',
        diagram: { type: 'qdot-size', d1: d, d2: d * 3 },
        prompt: `Çapı $d = ${d}\\ \\text{nm}$ olan küresel bir altın nanoparçacığın **yüzey alanı / hacim ($S/V$)** oranı kaç $\\text{nm}^{-1}$’dir?`,
        hint: 'Küre için $S/V = (4\\pi r^2) / (\\frac{4}{3}\\pi r^3) = 3/r = 6/d$.',
        choices,
        answer,
        steps: [
          `$S/V = \\dfrac{6}{d} = \\dfrac{6}{${d}} = ${fmt(sv, 1)}\\ \\text{nm}^{-1}$.`,
        ],
        mistakeNote: 'Çap $10$ kat küçüldüğünde yüzey/hacim oranı $10$ kat büyür; nanokatalizörlerin yüksek etkinliği bundandır.',
      };
    },
  },
  {
    id: 'nano-dp',
    unit: 'polimer-nanomalzeme',
    unitTitle: 'Polimer ve Nanomalzeme Kimyası',
    lessonId: 'polimer-nanomalzeme/01-polimer-mimarisi-ve-camsi-gecis',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { name: 'Polietilen (M₀ = 28 g/mol)', m0: 28, dp: 1000, mn: 28000 },
        { name: 'Polistiren (M₀ = 104 g/mol)', m0: 104, dp: 500, mn: 52000 },
        { name: 'PVC (M₀ = 62,5 g/mol)', m0: 62.5, dp: 400, mn: 25000 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.dp,
        [
          { val: cfg.dp * 2, diag: 'Bölme adımında 2 kat hata yaptın.' },
          { val: cfg.dp / 2, diag: 'Monomer mol kütlesini iki kat aldın.' },
          { val: cfg.mn / 100, diag: '$M_n$’yi $100$’e değil monomer kütlesi $M_0$’a bölmelisin!' },
        ],
        'monomer',
        0,
      );
      return {
        tag: 'Polimerizasyon Derecesi (DP = M_n / M₀)',
        prompt: `Sayıca ortalama mol kütlesi $M_n = ${cfg.mn}\\ \\text{g/mol}$ olan **${cfg.name}** zincirinin ortalama polimerizasyon derecesi ($DP$) kaçtır?`,
        hint: '$DP = M_n / M_0$.',
        choices,
        answer,
        steps: [
          `$DP = \\dfrac{M_n}{M_0} = \\dfrac{${cfg.mn}}{${fmt(cfg.m0, 1)}} = ${cfg.dp}$ tekrar birimi.`,
        ],
        mistakeNote: 'Polimerizasyon derecesi ($DP$), tek bir zincirde ortalama kaç monomerin uç uca eklendiğini gösterir.',
      };
    },
  },
  {
    id: 'nano-qdot',
    unit: 'polimer-nanomalzeme',
    unitTitle: 'Polimer ve Nanomalzeme Kimyası',
    lessonId: 'polimer-nanomalzeme/02-nanokimya-ve-kuantum-noktalari',
    difficulty: 3,
    build: (rng) => {
      const { choices, answer } = packTextChoices(
        rng,
        'Bant aralığı (E_g) büyür ve yayılan floresans ışığı maviye (kısa λ) kayar',
        [
          { text: 'Bant aralığı küçülür ve ışık kırmızıya (uzun λ) kayar', diag: 'Kuantum sınırlandırma ($\\propto 1/R^2$) çap küçüldükçe $E_g$’yi BÜYÜTÜR ve ışımayı maviye kaydırır!' },
          { text: 'Kimyasal bileşim aynı olduğu için renk kesinlikle değişmez', diag: 'Nanoboyutta (2–8 nm) aynı CdSe kimyasıyla sırf çapı değiştirerek tüm gökkuşağı renkleri elde edilir!' },
          { text: 'Malzeme tamamen süperiletken olur', diag: 'Kuantum noktaları ayarlanabilir bant aralıklı yarı iletken nanokristallerdir.' },
        ],
      );
      return {
        tag: 'Kuantum Sınırlandırma (QLED Renk Kayması)',
        diagram: { type: 'qdot-size', d1: 2.2, d2: 6.5 },
        prompt: `2023 Nobel Kimya Ödülü’ne konu olan **CdSe kuantum noktalarının** çapı $6{,}5\\ \\text{nm}$’den $2{,}2\\ \\text{nm}$’ye küçültüldüğünde optik özelliklerinde ne gerçekleşir?`,
        hint: 'Kutudaki parçacık modeli: $E_g(R) = E_{g,\\text{bulk}} + h^2/(8\\mu R^2)$.',
        choices,
        answer,
        steps: [
          'Yarıçap $R$ küçüldükçe $1/R^2$ kuantum sınırlandırma terimi büyür.',
          'Bant aralığı $E_g$ genişler → daha yüksek enerjili, kısa dalga boylu **mavi** ışık yayılır.',
        ],
        mistakeNote: 'Küçük kuantum noktası = mavi (yüksek $E_g$); büyük kuantum noktası = kırmızı (düşük $E_g$).',
      };
    },
  },

  // ── 25. ORGANOMETALİK VE İLAÇ (MEDİSİNAL) KİMYA ─────────────────────────
  {
    id: 'orgmet-18e',
    unit: 'organometalik-ilac-kimyasi',
    unitTitle: 'Organometalik ve İlaç (Medisinal) Kimya',
    lessonId: 'organometalik-ilac-kimyasi/01-organometalik-kimya-ve-18-elektron-kurali',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { form: 'Cr(CO)₆', met: 'Cr (6)', lig: '6 CO (6×2 = 12)', tot: 18, w1: 12, w2: 16, w3: 14 },
        { form: 'Ni(CO)₄', met: 'Ni (10)', lig: '4 CO (4×2 = 8)', tot: 18, w1: 14, w2: 16, w3: 12 },
        { form: 'Fe(η⁵-C₅H₅)₂ (Ferrosen)', met: 'Fe (8)', lig: '2 Cp (2×5 = 10)', tot: 18, w1: 16, w2: 14, w3: 20 },
        { form: 'RhCl(PPh₃)₃ (Wilkinson)', met: 'Rh (9)', lig: 'Cl (1) + 3 PPh₃ (6)', tot: 16, w1: 18, w2: 14, w3: 12 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.tot,
        [
          { val: cfg.w1, diag: 'Metal grup numarasındaki değerlik elektronlarıyla ligand katkılarını tekrar topla!' },
          { val: cfg.w2, diag: 'Her CO ve PPh₃ 2e⁻, nötr η⁵-Cp 5e⁻, Cl 1e⁻ katkı verir.' },
          { val: cfg.w3, diag: 'Nötr ligand sayım kuralını tekrar kontrol et.' },
        ],
        'e⁻',
        0,
      );
      return {
        tag: 'Organometalik 18-Elektron Sayımı',
        diagram: { type: 'e18-complex', formula: cfg.form, metal: cfg.met.split(' ')[0], ligs: cfg.lig },
        prompt: `**$${cfg.form}$** organometalik kompleksinde nötr ligand yöntemine göre toplam değerlik elektron sayısı kaçtır? (${cfg.met}; ${cfg.lig})`,
        hint: 'Metal grup elektronları + tüm ligandların elektron katkısı.',
        choices,
        answer,
        steps: [
          `Metal: ${cfg.met}, Ligandlar: ${cfg.lig} → Toplam $= ${cfg.tot}\\ e^-$.`,
        ],
        mistakeNote: '18e⁻ kompleksler termodinamik olarak çok kararlıdır; 16e⁻ kare düzlem kompleksler ise yüksek katalitik aktivite gösterir.',
      };
    },
  },
  {
    id: 'orgmet-oxadd',
    unit: 'organometalik-ilac-kimyasi',
    unitTitle: 'Organometalik ve İlaç (Medisinal) Kimya',
    lessonId: 'organometalik-ilac-kimyasi/02-katalitik-donguler-ve-nobel-tepkimeleri',
    difficulty: 2,
    build: (rng) => {
      const { choices, answer } = packTextChoices(
        rng,
        'Yükseltgenme basamağı +2 artar (Pd(0) → Pd(II)) ve elektron sayısı +2 artar',
        [
          { text: 'Yükseltgenme basamağı −2 azalır (Pd(II) → Pd(0))', diag: 'Bu **indirgeyici ayrılma** (reductive elimination) adımıdır; oksidatif katılma bunun tam tersidir!' },
          { text: 'Yükseltgenme basamağı değişmez, sadece ligand değişir', diag: 'Yükseltgenme basamağının değişmediği adım transmetalasyon veya ligand değişimidir.' },
          { text: 'Metal atomu katalitik döngüde harcanır', diag: 'Katalizör döngü sonunda Pd(0) hâline geri dönerek tekrar çalışır.' },
        ],
      );
      return {
        tag: 'Katalitik Döngü: Oksidatif Katılma',
        prompt: `Suzuki–Miyaura çapraz eşleşme döngüsünün ilk basamağı olan **oksidatif katılma** ($\\text{Pd}^0\\text{L}_2 + \\text{Ar}-\\text{Br} \\to \\text{Ar}-\\text{Pd}^{\\text{II}}(\\text{Br})\\text{L}_2$) adımında merkez paladyum metalinde ne değişir?`,
        hint: 'Adı üstünde: metal yükseltgenir (oksidatif) ve iki yeni bağ eklenir (katılma).',
        choices,
        answer,
        steps: [
          'Ar–Br bağı kırılarak metal merkezine iki yeni bağ oluşur.',
          'Paladyumun yükseltgenme basamağı $0 \\to +2$, değerlik elektron sayısı $14e^- \\to 16e^-$ olur.',
        ],
        mistakeNote: 'Oksidatif katılma (+2 yük, +2e⁻) ve İndirgeyici ayrılma (−2 yük, −2e⁻) katalitik döngünün zıt ikizleridir.',
      };
    },
  },
  {
    id: 'orgmet-lipinski',
    unit: 'organometalik-ilac-kimyasi',
    unitTitle: 'Organometalik ve İlaç (Medisinal) Kimya',
    lessonId: 'organometalik-ilac-kimyasi/03-ilac-tasarimi-ve-lipinski-kurali',
    difficulty: 3,
    build: (rng) => {
      const cfg = rng.pick([
        { name: 'Aday X (M_A = 180 Da, log P = 1,2, HBD = 1, HBA = 4)', ans: '0 ihlal — Lipinski Ro5 uyumlu (iyi oral aday)', w1: '2 ihlal — Oral emilimi zayıf', w2: '4 ihlal — Tüm kuralları ihlal eder', w3: '1 ihlal — M_A çok yüksek' },
        { name: 'Aday Y (M_A = 1449 Da, log P = -3,1, HBD = 19, HBA = 24)', ans: '3 ihlal (M_A, HBD, HBA) — Ağızdan emilimi çok zayıf (damar içi gerekir)', w1: '0 ihlal — İdeal oral tablet', w2: '1 ihlal — Yalnızca log P', w3: 'Lipinski kuralı sadece metaller içindir' },
      ]);
      const { choices, answer } = packTextChoices(rng, cfg.ans, [
        { text: cfg.w1, diag: 'Lipinski sınırlarını kontrol et: $M_A \\le 500$, $\\log P \\le 5$, $\\text{HBD} \\le 5$, $\\text{HBA} \\le 10$!' },
        { text: cfg.w2, diag: 'Dört parametrenin her birini eşik değeriyle ayrı ayrı karşılaştır.' },
        { text: cfg.w3, diag: 'Lipinski Ro5 küçük organik ilaç adaylarının oral biyoyararlanımını öngörür.' },
      ]);
      return {
        tag: 'Medisinal Kimya: Lipinski 5 Kuralı (Ro5)',
        prompt: `İlaç tasarımında **${cfg.name}** molekülü için Lipinski’nin 5 Kuralı ($M_A \\le 500,\\ \\log P \\le 5,\\ \\text{HBD} \\le 5,\\ \\text{HBA} \\le 10$) değerlendirmesi hangisidir?`,
        hint: 'Her 4 sınırı tek tek kontrol et; 2 veya daha fazla ihlal zayıf oral emilime işaret eder.',
        choices,
        answer,
        steps: [
          `Değerlendirme sonucu: **${cfg.ans}**.`,
        ],
        mistakeNote: 'Lipinski’nin 5 Kuralı’ndaki tüm sınırlar 5’in katıdır (500, 5, 5, 10) ve bağırsaktan pasif difüzyonu öngörür.',
      };
    },
  },
];

export function updateTheta(theta: number, diff: Difficulty, correct: boolean): number {
  const expected = 1 / (1 + Math.exp(-(theta - diff) * 1.4));
  const next = theta + 0.55 * ((correct ? 1 : 0) - expected);
  return Math.max(0.8, Math.min(3.2, Number(next.toFixed(2))));
}

export function computeSatScore(records: { difficulty: Difficulty; correct: boolean; usedHint: boolean }[]) {
  if (!records.length) return { sat: 200, pct: 0, rank: '🧪 Kimya Çırağı' };
  let earned = 0, maxPts = 0;
  for (const r of records) {
    const w = r.difficulty === 1 ? 1.0 : r.difficulty === 2 ? 1.35 : 1.75;
    maxPts += w;
    if (r.correct) earned += r.usedHint ? w * 0.85 : w;
  }
  const sat = Math.round((200 + (earned / maxPts) * 600) / 10) * 10;
  const pct = Math.round((records.filter((r) => r.correct).length / records.length) * 100);
  const rank =
    sat >= 740 ? '🏆 Nobel Kimya Adayı'
      : sat >= 640 ? '🧬 Araştırmacı Kimyager'
      : sat >= 520 ? '⚗️ Laboratuvar Uzmanı'
      : sat >= 380 ? '🔬 Gözlemci'
      : '🧪 Kimya Çırağı';
  return { sat, pct, rank };
}

export function generateNextQuestion(
  rng: Rng,
  allowedUnits: string[],
  theta: number,
  adaptive: boolean,
  usedIds: Set<string>,
): GeneratedQuestion {
  const pool = GENERATORS.filter((g) => allowedUnits.length === 0 || allowedUnits.includes(g.unit));
  const fresh = pool.filter((g) => !usedIds.has(g.id));
  const candidates = fresh.length > 0 ? fresh : pool;
  const targetDiff: Difficulty = adaptive ? (theta < 1.55 ? 1 : theta > 2.35 ? 3 : 2) : (rng.int(1, 3) as Difficulty);
  const exact = candidates.filter((g) => g.difficulty === targetDiff);
  const near = candidates.filter((g) => Math.abs(g.difficulty - targetDiff) <= 1);
  const chosen = exact.length > 0 ? rng.pick(exact) : near.length > 0 ? rng.pick(near) : rng.pick(candidates);
  usedIds.add(chosen.id);
  const body = chosen.build(rng);
  return { id: chosen.id, unit: chosen.unit, unitTitle: chosen.unitTitle, lessonId: chosen.lessonId, difficulty: chosen.difficulty, ...body };
}

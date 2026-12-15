// Açık Kimya — Prosedürel Sınav Motoru için Dinamik SVG Diyagram Üreticisi

export type DiagramSpec =
  | { type: 'atom-ion'; sym: string; Z: number; A: number; q: number }
  | { type: 'vsepr-mol'; formula: string; ax: string; angle: string }
  | { type: 'mole-rxn'; h2: number; o2: number }
  | { type: 'gas-piston'; n: number; T: number; V: number }
  | { type: 'molar-beaker'; M1: number; V1: number; V2: number }
  | { type: 'enthalpy-prof'; hg: number; hu: number }
  | { type: 'rate-ea'; eai: number; eag: number }
  | { type: 'eq-shift'; aEq: number; bEq: number }
  | { type: 'ph-titrat'; ma: number; va: number; mb: number }
  | { type: 'galvanic-cell'; an: string; ea: number; cat: string; ec: number }
  | { type: 'organic-hyb'; name: string; formula: string; bonds: number }
  | { type: 'beer-uv'; eps: number; b: number; c: number }
  | { type: 'crystal-cell'; cell: 'SC' | 'BCC' | 'FCC'; r: number }
  | { type: 'nuclear-decay'; sym: string; Z: number; A: number; mode: 'α' | 'β⁻' }
  | { type: 'stereo-chiral'; centers: number; label: string }
  | { type: 'sn-profile'; mech: 'SN2' | 'SN1'; humps: number }
  | { type: 'aromatic-eas'; group: string; dir: string }
  | { type: 'cft-split'; formula: string; ligand: string }
  | { type: 'tlc-plate'; dSol: number; dSub: number }
  | { type: 'mm-enzyme'; vmax: number; km: number; s: number }
  | { type: 'langmuir-surf'; K: number; P: number }
  | { type: 'atom-econ'; mProd: number; mTot: number }
  | { type: 'boltz-levels'; dE: number; T: number }
  | { type: 'qdot-size'; d1: number; d2: number }
  | { type: 'e18-complex'; formula: string; metal: string; ligs: string };

const svgWrap = (inner: string, w = 420, h = 185, label = 'Kimya soru diyagramı') =>
  `<svg class="q-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="af-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
      </marker>
    </defs>
    ${inner}
  </svg>`;

const f = (n: number) => String(Number(n.toFixed(2))).replace('.', ',');

export function renderDiagram(spec?: DiagramSpec): string {
  if (!spec) return '';

  switch (spec.type) {
    case 'atom-ion': {
      const { sym, Z, A, q } = spec;
      const qStr = q === 0 ? '0' : q > 0 ? `+${q}` : String(q);
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="148" y="34" width="124" height="114" rx="14" fill="var(--surface)" stroke="var(--primary)" stroke-width="3" />
        <text x="210" y="106" text-anchor="middle" font-size="44" font-weight="900" font-family="system-ui" fill="var(--text)">${sym}</text>
        <text x="162" y="60" font-size="15" font-weight="800" font-family="system-ui" fill="var(--accent)">${A}</text>
        <text x="162" y="136" font-size="15" font-weight="800" font-family="system-ui" fill="var(--primary)">${Z}</text>
        <text x="258" y="60" text-anchor="end" font-size="16" font-weight="800" font-family="system-ui" fill="var(--danger)">${qStr}</text>
        <g font-size="11.5" font-weight="700" font-family="system-ui" fill="var(--text-muted)">
          <text x="136" y="56" text-anchor="end">Kütle No (A) →</text>
          <text x="136" y="134" text-anchor="end">Proton (Z) →</text>
          <text x="284" y="56">← İyon Yükü</text>
          <text x="210" y="170" text-anchor="middle">Elektron Sayısı e⁻ = ?   ·   Nötron N = A − Z</text>
        </g>
      `, 420, 185, 'Atom ve iyon sembolü diyagramı');
    }

    case 'vsepr-mol': {
      const { formula, ax, angle } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="210" y1="84" x2="146" y2="128" stroke="var(--text)" stroke-width="3.5" />
        <line x1="210" y1="84" x2="274" y2="128" stroke="var(--text)" stroke-width="3.5" />
        <ellipse cx="188" cy="48" rx="18" ry="11" transform="rotate(-35 188 48)" fill="#f08c00" opacity="0.28" stroke="#f08c00" stroke-width="1.6" />
        <ellipse cx="232" cy="48" rx="18" ry="11" transform="rotate(35 232 48)" fill="#f08c00" opacity="0.28" stroke="#f08c00" stroke-width="1.6" />
        <circle cx="210" cy="84" r="22" fill="var(--primary)" />
        <circle cx="146" cy="128" r="15" fill="#1971c2" />
        <circle cx="274" cy="128" r="15" fill="#1971c2" />
        <g font-size="13" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="210" y="89" fill="#fff">A</text>
          <text x="146" y="133" fill="#fff">X</text>
          <text x="274" y="133" fill="#fff">X</text>
          <text x="210" y="168" fill="var(--text-muted)">${formula} · VSEPR: ${ax} · Açı: ${angle}</text>
        </g>
      `, 420, 185, 'VSEPR molekül geometrisi diyagramı');
    }

    case 'mole-rxn': {
      const { h2, o2 } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="26" y="42" width="110" height="82" rx="10" fill="#1971c2" opacity="0.16" stroke="#1971c2" stroke-width="2.2" />
        <rect x="154" y="42" width="110" height="82" rx="10" fill="#e8590c" opacity="0.16" stroke="#e8590c" stroke-width="2.2" />
        <rect x="296" y="42" width="102" height="82" rx="10" fill="#0ca678" opacity="0.18" stroke="#0ca678" stroke-width="2.4" />
        <g font-size="13" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="81" y="76" fill="#1971c2">${h2} mol H₂</text>
          <text x="81" y="98" fill="var(--text-muted)" font-size="11">(katsayı: 2)</text>
          <text x="145" y="88" fill="var(--text)" font-size="18">+</text>
          <text x="209" y="76" fill="#e8590c">${o2} mol O₂</text>
          <text x="209" y="98" fill="var(--text-muted)" font-size="11">(katsayı: 1)</text>
          <text x="280" y="88" fill="var(--text)" font-size="18">→</text>
          <text x="347" y="86" fill="#0ca678">? mol H₂O</text>
          <text x="210" y="158" fill="var(--text-muted)">2 H₂ + O₂ → 2 H₂O · Sınırlayıcı Bileşen Analizi</text>
        </g>
      `, 420, 185, 'Sınırlayıcı bileşen stokiyometri diyagramı');
    }

    case 'gas-piston': {
      const { n, T, V } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="64" y="38" width="230" height="98" rx="6" fill="var(--surface)" stroke="var(--text)" stroke-width="2.4" />
        <rect x="294" y="38" width="16" height="98" fill="var(--primary)" />
        <line x1="310" y1="87" x2="366" y2="87" stroke="var(--text-muted)" stroke-width="5" />
        ${[[110, 72], [156, 108], [202, 64], [244, 104], [134, 96], [228, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="var(--accent)" />`).join('')}
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="179" y="28" fill="var(--primary)">n = ${f(n)} mol · T = ${T} K · V = ${f(V)} L</text>
          <text x="210" y="164" fill="var(--text-muted)">İdeal Gaz Yasası: P = nRT / V = ? atm</text>
        </g>
      `, 420, 185, 'İdeal gaz pistonu diyagramı');
    }

    case 'molar-beaker': {
      const { M1, V1, V2 } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="52" y="64" width="94" height="76" rx="6" fill="#1971c2" opacity="0.45" stroke="var(--text)" stroke-width="2.2" />
        <rect x="262" y="42" width="110" height="98" rx="6" fill="#1971c2" opacity="0.2" stroke="var(--text)" stroke-width="2.2" />
        <g color="var(--primary)" stroke="currentColor" stroke-width="2.5">
          <line x1="162" y1="102" x2="244" y2="102" marker-end="url(#af-arr)" />
        </g>
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="99" y="100" fill="#fff">${f(M1)} M</text>
          <text x="99" y="120" fill="#fff">${V1} mL</text>
          <text x="203" y="92" fill="var(--primary)">+ Saf Su</text>
          <text x="317" y="88" fill="var(--text)">M₂ = ?</text>
          <text x="317" y="110" fill="var(--text-muted)">V₂ = ${V2} mL</text>
          <text x="210" y="168" fill="var(--text-muted)">Seyreltme: M₁V₁ = M₂V₂</text>
        </g>
      `, 420, 185, 'Molarite seyreltme beher diyagramı');
    }

    case 'enthalpy-prof': {
      const { hg, hu } = spec;
      const yG = 136 - (hg / 130) * 95;
      const yU = 136 - (hu / 130) * 95;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="48" y1="22" x2="48" y2="148" stroke="var(--text-muted)" stroke-width="1.6" />
        <line x1="48" y1="148" x2="386" y2="148" stroke="var(--text-muted)" stroke-width="1.6" />
        <path d="M 62 ${yG} L 136 ${yG} C 165 24, 245 24, 276 ${yU} L 368 ${yU}" fill="none" stroke="${hu < hg ? '#e8590c' : '#1971c2'}" stroke-width="3.2" />
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="99" y="${yG - 8}" fill="var(--text)">H_g = ${hg} kJ</text>
          <text x="322" y="${yU - 8}" fill="var(--text)">H_ü = ${hu} kJ</text>
          <text x="210" y="170" fill="var(--primary)">ΔH = H_ürün − H_giren = ? kJ</text>
        </g>
      `, 420, 185, 'Entalpi potansiyel enerji profili');
    }

    case 'rate-ea': {
      const { eai, eag } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="46" y1="20" x2="46" y2="148" stroke="var(--text-muted)" stroke-width="1.6" />
        <line x1="46" y1="148" x2="388" y2="148" stroke="var(--text-muted)" stroke-width="1.6" />
        <path d="M 58 98 L 128 98 C 168 22, 244 22, 286 122 L 372 122" fill="none" stroke="var(--primary)" stroke-width="3.2" />
        <line x1="128" y1="98" x2="210" y2="98" stroke="var(--border)" stroke-dasharray="4 3" />
        <line x1="210" y1="42" x2="210" y2="98" stroke="#e03131" stroke-width="2" />
        <line x1="226" y1="42" x2="226" y2="122" stroke="#1971c2" stroke-width="2" />
        <g font-size="11.5" font-weight="700" font-family="system-ui">
          <text x="202" y="74" text-anchor="end" fill="#e03131">E_ai = ${eai}</text>
          <text x="234" y="86" fill="#1971c2">E_ag = ${eag}</text>
          <text x="210" y="170" text-anchor="middle" fill="var(--text-muted)">ΔH = E_ai − E_ag = ? kJ</text>
        </g>
      `, 420, 185, 'Aktifleşme enerjisi diyagramı');
    }

    case 'eq-shift': {
      const { aEq, bEq } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="64" y="48" width="110" height="84" rx="10" fill="#1971c2" opacity="0.18" stroke="#1971c2" stroke-width="2.2" />
        <rect x="246" y="48" width="110" height="84" rx="10" fill="#0ca678" opacity="0.18" stroke="#0ca678" stroke-width="2.2" />
        <text x="210" y="96" text-anchor="middle" font-size="24" font-weight="800" fill="var(--text)">⇌</text>
        <g font-size="13" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="119" y="84" fill="#1971c2">A(g)</text>
          <text x="119" y="106" fill="var(--text)">[A] = ${f(aEq)} M</text>
          <text x="301" y="84" fill="#0ca678">2 B(g)</text>
          <text x="301" y="106" fill="var(--text)">[B] = ${f(bEq)} M</text>
          <text x="210" y="164" fill="var(--text-muted)">Denge Sabiti K_c = [B]² / [A] = ?</text>
        </g>
      `, 420, 185, 'Kimyasal denge A ⇌ 2B diyagramı');
    }

    case 'ph-titrat': {
      const { ma, va, mb } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="48" y1="20" x2="48" y2="146" stroke="var(--text-muted)" stroke-width="1.6" />
        <line x1="48" y1="146" x2="386" y2="146" stroke="var(--text-muted)" stroke-width="1.6" />
        <path d="M 52 132 C 165 130, 198 124, 210 83 C 222 42, 255 34, 376 32" fill="none" stroke="var(--primary)" stroke-width="3.2" />
        <circle cx="210" cy="83" r="5.5" fill="#f08c00" />
        <line x1="210" y1="83" x2="210" y2="146" stroke="var(--border)" stroke-dasharray="4 3" />
        <g font-size="11.5" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="128" y="114" fill="#e03131">${f(ma)} M · ${va} mL HCl</text>
          <text x="304" y="54" fill="#1971c2">${f(mb)} M NaOH</text>
          <text x="210" y="168" fill="var(--text-muted)">Eşdeğerlik Noktası (pH = 7): V_b = ? mL</text>
        </g>
      `, 420, 185, 'Asit-baz titrasyon eğrisi diyagramı');
    }

    case 'galvanic-cell': {
      const { an, ea, cat, ec } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="46" y="76" width="118" height="72" rx="6" fill="#1971c2" opacity="0.16" stroke="var(--text)" stroke-width="2" />
        <rect x="256" y="76" width="118" height="72" rx="6" fill="#0ca678" opacity="0.18" stroke="var(--text)" stroke-width="2" />
        <rect x="96" y="60" width="18" height="68" fill="#495057" />
        <rect x="306" y="60" width="18" height="68" fill="#d9480f" />
        <polyline points="105,60 105,28 315,28 315,60" fill="none" stroke="var(--primary)" stroke-width="2.6" />
        <circle cx="210" cy="28" r="18" fill="var(--surface)" stroke="var(--primary)" stroke-width="2.2" />
        <g font-size="11.5" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="210" y="32" fill="var(--primary)">E°=?</text>
          <text x="105" y="168" fill="var(--text)">Anot: ${an} (${f(ea)} V)</text>
          <text x="315" y="168" fill="var(--text)">Katot: ${cat} (+${f(ec)} V)</text>
        </g>
      `, 420, 185, 'Galvanik pil voltmetre diyagramı');
    }

    case 'organic-hyb': {
      const { name, formula, bonds } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="154" y1="88" x2="266" y2="88" stroke="var(--text)" stroke-width="3.6" />
        ${bonds >= 2 ? '<line x1="154" y1="78" x2="266" y2="78" stroke="#f08c00" stroke-width="2.6" />' : ''}
        ${bonds === 3 ? '<line x1="154" y1="98" x2="266" y2="98" stroke="#e03131" stroke-width="2.6" />' : ''}
        <circle cx="154" cy="88" r="22" fill="var(--primary)" />
        <circle cx="266" cy="88" r="22" fill="var(--primary)" />
        <g font-size="16" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="154" y="94" fill="#fff">C</text>
          <text x="266" y="94" fill="#fff">C</text>
          <text x="210" y="156" font-size="12.5" fill="var(--text-muted)">${name} (${formula}) · Toplam σ ve π bağı</text>
        </g>
      `, 420, 185, 'Karbon-karbon bağ ve hibritleşme diyagramı');
    }

    case 'beer-uv': {
      const { eps, b, c } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="34" y="76" width="122" height="16" fill="#1971c2" opacity="0.85" />
        <rect x="156" y="42" width="108" height="84" rx="6" fill="#7048e8" opacity="0.28" stroke="var(--text)" stroke-width="2.2" />
        <rect x="264" y="76" width="112" height="16" fill="#1971c2" opacity="0.32" />
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="94" y="66" fill="#1971c2">I₀ (Gelen)</text>
          <text x="210" y="90" fill="var(--text)">b = ${f(b)} cm</text>
          <text x="210" y="108" fill="var(--text-muted)">c = ${f(c)} M</text>
          <text x="320" y="66" fill="var(--text-muted)">I (Çıkan)</text>
          <text x="210" y="162" fill="var(--primary)">ε = ${eps} L/(mol·cm) · Absorbans A = εbc = ?</text>
        </g>
      `, 420, 185, 'UV-Vis küvet Beer-Lambert diyagramı');
    }

    case 'crystal-cell': {
      const { cell, r } = spec;
      const isBcc = cell === 'BCC', isFcc = cell === 'FCC';
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="148" y="34" width="96" height="96" fill="none" stroke="var(--text-muted)" stroke-width="2" />
        <rect x="176" y="18" width="96" height="96" fill="none" stroke="var(--text)" stroke-width="2.2" />
        <line x1="148" y1="34" x2="176" y2="18" stroke="var(--text-muted)" stroke-width="1.6" />
        <line x1="244" y1="34" x2="272" y2="18" stroke="var(--text-muted)" stroke-width="1.6" />
        <line x1="148" y1="130" x2="176" y2="114" stroke="var(--text-muted)" stroke-width="1.6" />
        <line x1="244" y1="130" x2="272" y2="114" stroke="var(--text-muted)" stroke-width="1.6" />
        ${[[148,34],[244,34],[148,130],[244,130],[176,18],[272,18],[176,114],[272,114]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="8" fill="var(--primary)" />`).join('')}
        ${isBcc ? '<circle cx="210" cy="74" r="10" fill="#e8590c" />' : ''}
        ${isFcc ? [[196,82],[224,66],[210,26],[210,122],[162,74],[258,74]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#1971c2" />`).join('') : ''}
        <g font-size="12" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="210" y="162" fill="var(--text-muted)">Kübik Birim Hücre: ${cell} · Atom Yarıçapı r = ${f(r)} pm</text>
        </g>
      `, 420, 185, 'Kübik kristal birim hücre diyagramı');
    }

    case 'nuclear-decay': {
      const { sym, Z, A, mode } = spec;
      const col = mode === 'α' ? '#e8590c' : '#1971c2';
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <circle cx="96" cy="86" r="36" fill="var(--primary)" opacity="0.2" stroke="var(--primary)" stroke-width="2.5" />
        <g color="var(--text)" stroke="currentColor" stroke-width="2.6">
          <line x1="144" y1="86" x2="220" y2="86" marker-end="url(#af-arr)" />
        </g>
        <circle cx="268" cy="86" r="32" fill="var(--surface)" stroke="var(--text)" stroke-width="2.2" />
        <circle cx="352" cy="86" r="20" fill="${col}" opacity="0.25" stroke="${col}" stroke-width="2.2" />
        <g font-size="14" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="96" y="92" fill="var(--text)">${sym}</text>
          <text x="72" y="72" font-size="11" fill="var(--accent)">${A}</text>
          <text x="72" y="106" font-size="11" fill="var(--primary)">${Z}</text>
          <text x="268" y="92" fill="var(--text)">Y = ?</text>
          <text x="315" y="91" fill="var(--text)">+</text>
          <text x="352" y="91" fill="${col}">${mode}</text>
          <text x="210" y="160" font-size="12" fill="var(--text-muted)">${mode === 'α' ? 'Alfa Bozunması (⁴₂He)' : 'Beta Eksi Bozunması (⁰₋₁e)'} · Yeni Z ve A = ?</text>
        </g>
      `, 420, 185, 'Radyoaktif çekirdek bozunma diyagramı');
    }

    case 'stereo-chiral': {
      const { centers, label } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="210" y1="24" x2="210" y2="140" stroke="var(--primary)" stroke-width="2" stroke-dasharray="5 4" />
        <circle cx="132" cy="84" r="18" fill="var(--primary)" />
        <circle cx="288" cy="84" r="18" fill="#1971c2" />
        <line x1="132" y1="66" x2="132" y2="38" stroke="var(--text)" stroke-width="2.4" />
        <line x1="116" y1="94" x2="92" y2="114" stroke="var(--text)" stroke-width="2.4" />
        <line x1="148" y1="94" x2="172" y2="114" stroke="var(--text)" stroke-width="2.4" />
        <line x1="288" y1="66" x2="288" y2="38" stroke="var(--text)" stroke-width="2.4" />
        <line x1="272" y1="94" x2="248" y2="114" stroke="var(--text)" stroke-width="2.4" />
        <line x1="304" y1="94" x2="328" y2="114" stroke="var(--text)" stroke-width="2.4" />
        <g font-size="12.5" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="132" y="89" fill="#fff">C*</text>
          <text x="288" y="89" fill="#fff">C*</text>
          <text x="210" y="162" fill="var(--text-muted)">${label} · Kiral Merkez: n = ${centers} · Maks. Stereoizomer = 2ⁿ</text>
        </g>
      `, 420, 185, 'Kiral karbon ve ayna görüntüsü diyagramı');
    }

    case 'sn-profile': {
      const { mech, humps } = spec;
      const path = humps === 1
        ? 'M 60 116 C 145 116, 175 34, 210 34 C 245 34, 275 130, 360 130'
        : 'M 60 116 C 110 116, 130 34, 158 34 C 185 34, 195 86, 216 86 C 238 86, 254 50, 276 50 C 304 50, 318 130, 360 130';
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="48" y1="142" x2="384" y2="142" stroke="var(--text-muted)" stroke-width="2" />
        <line x1="48" y1="24" x2="48" y2="142" stroke="var(--text-muted)" stroke-width="2" />
        <path d="${path}" fill="none" stroke="var(--primary)" stroke-width="3.2" />
        ${humps === 2 ? '<circle cx="216" cy="86" r="5.5" fill="#e8590c" /><text x="216" y="106" text-anchor="middle" font-size="11" font-weight="700" font-family="system-ui" fill="#e8590c">Karbokatyon (C⁺)</text>' : ''}
        <g font-size="12" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="216" y="166" fill="var(--text-muted)">${mech} Enerji Profili · ${humps === 1 ? 'Tek Basamaklı (Walden Tersinmesi)' : 'İki Basamaklı (Ara Ürün + Rasemik)'}</text>
        </g>
      `, 420, 185, 'SN1 ve SN2 tepkime enerji profili diyagramı');
    }

    case 'aromatic-eas': {
      const { group, dir } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <polygon points="210,44 252,68 252,116 210,140 168,116 168,68" fill="var(--primary)" opacity="0.14" stroke="var(--primary)" stroke-width="2.8" />
        <circle cx="210" cy="92" r="24" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-dasharray="4 3" />
        <line x1="210" y1="44" x2="210" y2="24" stroke="var(--text)" stroke-width="2.6" />
        <g font-size="13" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="210" y="20" fill="#e8590c">${group}</text>
          <text x="210" y="96" fill="var(--primary)">6 π e⁻</text>
          <text x="210" y="168" font-size="12" fill="var(--text-muted)">Benzen Halkası (EAS) · Grup: ${group} · Yönlendirme: ${dir}</text>
        </g>
      `, 420, 185, 'Benzen elektrofilik aromatik sübstitüsyon diyagramı');
    }

    case 'cft-split': {
      const { formula, ligand } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="150" y1="54" x2="200" y2="54" stroke="#e8590c" stroke-width="3.2" />
        <line x1="220" y1="54" x2="270" y2="54" stroke="#e8590c" stroke-width="3.2" />
        <line x1="120" y1="118" x2="165" y2="118" stroke="var(--primary)" stroke-width="3.2" />
        <line x1="188" y1="118" x2="233" y2="118" stroke="var(--primary)" stroke-width="3.2" />
        <line x1="256" y1="118" x2="301" y2="118" stroke="var(--primary)" stroke-width="3.2" />
        <line x1="330" y1="54" x2="330" y2="118" stroke="var(--text)" stroke-width="2" stroke-dasharray="3 3" />
        <g font-size="12" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="210" y="42" fill="#e8590c">e_g (+0,6 Δ_o)</text>
          <text x="210" y="138" fill="var(--primary)">t₂g (−0,4 Δ_o)</text>
          <text x="356" y="90" fill="var(--text)">Δ_o</text>
          <text x="210" y="168" fill="var(--text-muted)">${formula} · Ligand: ${ligand}</text>
        </g>
      `, 420, 185, 'Oktahedral kristal alan d-orbital yarılması diyagramı');
    }

    case 'tlc-plate': {
      const { dSol, dSub } = spec;
      const yBase = 136, yTop = 30;
      const ySpot = yBase - (dSub / dSol) * (yBase - yTop);
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="160" y="20" width="100" height="132" rx="6" fill="var(--surface)" stroke="var(--text)" stroke-width="2" />
        <line x1="160" y1="${yTop}" x2="260" y2="${yTop}" stroke="#1971c2" stroke-width="2" stroke-dasharray="4 3" />
        <line x1="160" y1="${yBase}" x2="260" y2="${yBase}" stroke="var(--text-muted)" stroke-width="1.8" />
        <circle cx="210" cy="${ySpot}" r="8" fill="#e8590c" />
        <g font-size="11.5" font-weight="800" font-family="system-ui">
          <text x="272" y="${yTop + 4}" fill="#1971c2">Çözücü cephesi (${f(dSol)} cm)</text>
          <text x="272" y="${ySpot + 4}" fill="#e8590c">Madde lekesi (${f(dSub)} cm)</text>
          <text x="272" y="${yBase + 4}" fill="var(--text-muted)">Başlangıç çizgisi (0 cm)</text>
          <text x="210" y="172" text-anchor="middle" fill="var(--primary)">TLC Plakası · R_f = d_madde / d_çözücü = ?</text>
        </g>
      `, 420, 185, 'TLC kromatografi plakası Rf diyagramı');
    }

    case 'mm-enzyme': {
      const { vmax, km, s } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="56" y1="138" x2="380" y2="138" stroke="var(--text-muted)" stroke-width="2" />
        <line x1="56" y1="24" x2="56" y2="138" stroke="var(--text-muted)" stroke-width="2" />
        <line x1="56" y1="36" x2="372" y2="36" stroke="#e8590c" stroke-width="1.6" stroke-dasharray="5 4" />
        <path d="M 56 138 Q 110 48, 372 42" fill="none" stroke="var(--primary)" stroke-width="3" />
        <g font-size="11.5" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="330" y="30" fill="#e8590c">V_max = ${vmax}</text>
          <text x="216" y="164" fill="var(--text-muted)">Michaelis–Menten: K_m = ${km} mM · [S] = ${s} mM · v = ?</text>
        </g>
      `, 420, 185, 'Michaelis-Menten enzim kinetiği eğrisi');
    }

    case 'langmuir-surf': {
      const { K, P } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="64" y="102" width="292" height="32" rx="6" fill="var(--surface)" stroke="var(--text)" stroke-width="2.2" />
        ${[92, 136, 180, 224, 268, 312].map((x, i) => `<circle cx="${x}" cy="92" r="9" fill="${i < 4 ? 'var(--primary)' : 'none'}" stroke="var(--primary)" stroke-width="2" />`).join('')}
        <g font-size="12" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="210" y="123" fill="var(--text)">Katı Katalizör Yüzeyi (Tek Tabaka)</text>
          <text x="210" y="52" fill="#1971c2">K = ${f(K)} atm⁻¹ · Basınç P = ${f(P)} atm</text>
          <text x="210" y="164" fill="var(--text-muted)">Langmuir İzotermi: θ = KP / (1 + KP) = ?</text>
        </g>
      `, 420, 185, 'Langmuir adsorpsiyon yüzey diyagramı');
    }

    case 'atom-econ': {
      const { mProd, mTot } = spec;
      const pct = Math.round((mProd / mTot) * 100);
      const pw = Math.round((mProd / mTot) * 300);
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="60" y="54" width="${pw}" height="44" rx="6" fill="#0ca678" />
        <rect x="${60 + pw}" y="54" width="${300 - pw}" height="44" rx="6" fill="#e03131" opacity="0.72" />
        <g font-size="12" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="${60 + pw / 2}" y="81" fill="#fff">Ürün: ${mProd} g</text>
          <text x="${60 + pw + (300 - pw) / 2}" y="81" fill="#fff">Atık: ${mTot - mProd} g</text>
          <text x="210" y="38" fill="var(--text)">Toplam Giren Mol Kütlesi = ${mTot} g/mol</text>
          <text x="210" y="148" fill="var(--primary)">Yeşil Kimya: Atom Ekonomisi (%AE) = ? (≈ %${pct} görseli)</text>
        </g>
      `, 420, 185, 'Yeşil kimya atom ekonomisi çubuk diyagramı');
    }

    case 'boltz-levels': {
      const { dE, T } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="70" y1="132" x2="210" y2="132" stroke="var(--primary)" stroke-width="3.2" />
        <line x1="70" y1="68" x2="210" y2="68" stroke="#e8590c" stroke-width="3.2" />
        <rect x="230" y="120" width="130" height="22" rx="4" fill="var(--primary)" opacity="0.85" />
        <rect x="230" y="56" width="52" height="22" rx="4" fill="#e8590c" opacity="0.85" />
        <line x1="140" y1="68" x2="140" y2="132" stroke="var(--text-muted)" stroke-width="1.8" stroke-dasharray="3 3" />
        <g font-size="11.5" font-weight="800" font-family="system-ui">
          <text x="64" y="136" text-anchor="end" fill="var(--primary)">E₀</text>
          <text x="64" y="72" text-anchor="end" fill="#e8590c">E₁</text>
          <text x="150" y="104" fill="var(--text)">ΔE = ${f(dE)} kJ/mol</text>
          <text x="296" y="135" text-anchor="middle" fill="#fff">N₀</text>
          <text x="256" y="71" text-anchor="middle" fill="#fff">N₁</text>
          <text x="210" y="168" text-anchor="middle" fill="var(--text-muted)">Boltzmann Dağılımı · T = ${T} K · N₁/N₀ = e^(−ΔE/RT)</text>
        </g>
      `, 420, 185, 'Boltzmann enerji düzeyleri diyagramı');
    }

    case 'qdot-size': {
      const { d1, d2 } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <circle cx="130" cy="84" r="24" fill="#228be6" opacity="0.25" stroke="#228be6" stroke-width="3" />
        <circle cx="290" cy="84" r="44" fill="#e03131" opacity="0.22" stroke="#e03131" stroke-width="3" />
        <g font-size="12" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="130" y="88" fill="#228be6">d = ${f(d1)} nm</text>
          <text x="290" y="88" fill="#e03131">d = ${f(d2)} nm</text>
          <text x="130" y="136" fill="var(--text)">Büyük E_g (Mavi)</text>
          <text x="290" y="144" fill="var(--text)">Küçük E_g (Kırmızı)</text>
          <text x="210" y="170" fill="var(--text-muted)">Kuantum Sınırlandırma · Yüzey/Hacim Oranı S/V = 6/d</text>
        </g>
      `, 420, 185, 'Kuantum noktası boyut ve renk diyagramı');
    }

    case 'e18-complex': {
      const { formula, metal, ligs } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <circle cx="210" cy="84" r="28" fill="var(--primary)" />
        <circle cx="110" cy="84" r="18" fill="var(--surface)" stroke="#1971c2" stroke-width="2.4" />
        <circle cx="310" cy="84" r="18" fill="var(--surface)" stroke="#1971c2" stroke-width="2.4" />
        <line x1="128" y1="84" x2="182" y2="84" stroke="var(--text)" stroke-width="2.8" />
        <line x1="238" y1="84" x2="292" y2="84" stroke="var(--text)" stroke-width="2.8" />
        <g font-size="12.5" font-weight="800" font-family="system-ui" text-anchor="middle">
          <text x="210" y="89" fill="#fff">${metal}</text>
          <text x="110" y="89" fill="#1971c2">L</text>
          <text x="310" y="89" fill="#1971c2">L</text>
          <text x="210" y="34" fill="var(--text)">${formula}</text>
          <text x="210" y="160" fill="var(--text-muted)">Ligandlar: ${ligs} · Toplam Değerlik e⁻ = ?</text>
        </g>
      `, 420, 185, 'Organometalik kompleks 18-elektron kuralı diyagramı');
    }
  }
}

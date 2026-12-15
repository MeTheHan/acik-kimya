// Açık Kimya — Ünite rozetleri ve ünite sonu 3 soruluk karma testler
export interface UnitQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
}

export const unitBadges: Record<string, { title: string; icon: string }> = {
  'atom-ve-periyodik-sistem': { title: 'Atom Mimarı', icon: '⚛️' },
  'kimyasal-baglar': { title: 'Molekül Ustası', icon: '🧲' },
  'mol-ve-stokiyometri': { title: 'Stokiyometri Kâşifi', icon: '⚖️' },
  'gazlar-ve-haller': { title: 'Gaz & Faz Uzmanı', icon: '🎈' },
  cozeltiler: { title: 'Çözelti Ustası', icon: '🧪' },
  termokimya: { title: 'Entalpi Mühendisi', icon: '🔥' },
  'tepkime-hizi': { title: 'Kinetik Hız Uzmanı', icon: '⏱️' },
  'kimyasal-denge': { title: 'Le Chatelier Varisi', icon: '🔄' },
  'asit-baz-ph': { title: 'pH & Titrasyon Ustası', icon: '🧫' },
  elektrokimya: { title: 'Faraday’ın Kimyageri', icon: '🔋' },
  'organik-kimya': { title: 'Karbon Mimarı', icon: '🌿' },
  'kuantum-kimyasi': { title: 'Spektroskopi Kâşifi', icon: '🌈' },
  'kati-hal-kristaller': { title: 'Kristal Mimarı', icon: '💎' },
  'nukleer-kimya': { title: 'Çekirdek Kâşifi', icon: '☢️' },
  'hidrokarbonlar-stereokimya': { title: 'Stereokimya Ustası', icon: '🧬' },
  'organik-mekanizmalar': { title: 'Mekanizma Stratejisti', icon: '⚙️' },
  'karbonil-aromatik': { title: 'Aromatik Sentezci', icon: '⬡' },
  'koordinasyon-kimyasi': { title: 'Kompleks Mimarı', icon: '👑' },
  'analitik-enstrumantal': { title: 'Spektrum Dedektifi', icon: '📡' },
  biyokimya: { title: 'Yaşam Kimyageri', icon: '🧬' },
  'yuzey-kimyasi-kataliz': { title: 'Kataliz Mühendisi', icon: '🫧' },
  'cevre-yesil-kimya': { title: 'Yeşil Kimya Elçisi', icon: '🌍' },
  'istatistiksel-termodinamik': { title: 'Boltzmann Varisi', icon: '📊' },
  'polimer-nanomalzeme': { title: 'Nano Malzeme Mimarı', icon: '🔬' },
  'organometalik-ilac-kimyasi': { title: 'Nobel Sentez Ustası', icon: '💊' },
};

export const unitQuizzes: Record<string, UnitQuestion[]> = {
  'atom-ve-periyodik-sistem': [
    { q: 'Bir elementin kimliğini belirleyen ve izotoplarda aynı kalan temel sayı hangisidir?', options: ['Nötron sayısı ($N$)', 'Proton sayısı ($Z$)', 'Kütle numarası ($A$)', 'Elektron sayısı'], answer: 1, explanation: 'Proton sayısı ($Z$) elementin kimliğini belirler; izotopların $Z$’si aynı, $N$’si farklıdır.' },
    { q: 'Aynı periyotta soldan sağa gidildikçe 1. iyonlaşma enerjisinin Azot (5A)’ta Oksijen (6A)’den büyük olmasının nedeni nedir?', options: ['Azotun yarı dolu ($2p^3$) küresel simetri kararlılığı', 'Oksijenin soygaz olması', 'Azotun daha büyük yarıçaplı olması', 'Oksijenin metal olması'], answer: 0, explanation: '5A grubundaki $p^3$ yarı dolu dizilim ekstra kararlılık sağladığı için elektron koparmak daha zordur.' },
    { q: 'Nötr bir atom $2$ elektron verirse neye dönüşür?', options: ['$-2$ yüklü anyon', '$+2$ yüklü katyon', 'İzotop', 'Soygaz'], answer: 1, explanation: 'Eksi yüklü elektron veren atom artı yüklenir: $+2$ yüklü katyon.' },
  ],
  'kimyasal-baglar': [
    { q: 'VSEPR kuramına göre su ($\\text{H}_2\\text{O}$) molekülünün geometrisi ve bağ açısı nedir?', options: ['Doğrusal ($180^\\circ$)', 'Üçgen düzlem ($120^\\circ$)', 'Kırık doğru ($104{,}5^\\circ$)', 'Düzgün dörtyüzlü ($109{,}5^\\circ$)'], answer: 2, explanation: 'Oksijen üzerindeki $2$ ortaklanmamış elektron çifti ($AX_2E_2$) bağları $104{,}5^\\circ$’ye sıkıştırır.' },
    { q: 'Polar bağlar içermesine rağmen molekülün tamamı **apolar** olan örnek hangisidir?', options: ['$\\text{H}_2\\text{O}$', '$\\text{NH}_3$', '$\\text{CO}_2$', '$\\text{HCl}$'], answer: 2, explanation: '$\\text{CO}_2$ ($180^\\circ$ doğrusal) tamamen simetrik olduğu için bağ dipolleri birbirini sıfırlar.' },
    { q: '$\\text{H}_2\\text{O}$’nun kaynama noktasının $\\text{CH}_4$’ten $261^\\circ\\text{C}$ yüksek olmasının temel nedeni nedir?', options: ['Güçlü hidrojen bağları', 'Suyun daha ağır olması', 'İyonik bağ içermesi', 'London kuvvetlerinin olmaması'], answer: 0, explanation: 'Her su molekülü komşularıyla $4$’e kadar güçlü hidrojen bağı kurar.' },
  ],
  'mol-ve-stokiyometri': [
    { q: 'NŞA’da $1\\ \\text{mol}$ ideal gazın hacmi kaç litredir?', options: ['11,2 L', '22,4 L', '24,5 L', '18,0 L'], answer: 1, explanation: 'Normal şartlarda ($0^\\circ\\text{C}, 1\\ \\text{atm}$) $1\\ \\text{mol}$ her ideal gaz $22{,}4\\ \\text{L}$ kaplar.' },
    { q: '$2\\text{H}_2 + \\text{O}_2 \\to 2\\text{H}_2\\text{O}$ tepkimesinde $6\\ \\text{mol}\\ \\text{H}_2$ ile $5\\ \\text{mol}\\ \\text{O}_2$ tepkimeye girerse sınırlayıcı bileşen hangisidir?', options: ['$\\text{O}_2$', '$\\text{H}_2$', '$\\text{H}_2\\text{O}$', 'İkisi de aynı anda biter'], answer: 1, explanation: '$6/2 = 3 < 5/1 = 5$ olduğundan önce $\\text{H}_2$ biter ($2\\ \\text{mol}\\ \\text{O}_2$ artar).' },
    { q: 'Kapalı bir kapta gerçekleşen kimyasal tepkimede aşağıdakilerden hangisi kesinlikle korunur?', options: ['Toplam kütle ve atom sayısı', 'Toplam molekül sayısı', 'Gaz hacmi', 'Sıcaklık'], answer: 0, explanation: 'Lavoisier yasasına göre toplam kütle ve her elementin atom sayısı her zaman korunur.' },
  ],
  'gazlar-ve-haller': [
    { q: 'Sabit hacimli kapta gazın sıcaklığı $27^\\circ\\text{C}$’den $327^\\circ\\text{C}$’ye çıkarılırsa basıncı nasıl değişir?', options: ['12 katına çıkar', '2 katına çıkar', 'Yarıya iner', 'Değişmez'], answer: 1, explanation: '$300\\ \\text{K} \\to 600\\ \\text{K}$ (Kelvin 2 katına çıktığı için basınç 2 katına çıkar).' },
    { q: 'Aynı sıcaklıkta $\\text{He}$ ($M=4$) gazının difüzyon hızı $\\text{SO}_2$ ($M=64$) gazının kaç katıdır?', options: ['2 katı', '4 katı', '8 katı', '16 katı'], answer: 1, explanation: 'Graham yasası: $\\sqrt{64/4} = \\sqrt{16} = 4$ katı.' },
    { q: 'Bir maddenin katı, sıvı ve gaz hâllerinin aynı anda dengede bulunduğu noktaya ne ad verilir?', options: ['Kritik nokta', 'Üçlü nokta', 'Kaynama noktası', 'Oktet noktası'], answer: 1, explanation: 'Üçlü nokta (triple point), üç faz sınır eğrisinin kesiştiği tek $(T, P)$ noktasıdır.' },
  ],
  cozeltiler: [
    { q: 'Bir çözeltiye sabit sıcaklıkta saf su eklenerek hacmi $2$ katına çıkarılırsa molaritesi nasıl değişir?', options: ['2 katına çıkar', 'Yarıya iner', 'Değişmez', '4 katına çıkar'], answer: 1, explanation: '$M_1 V_1 = M_2 V_2$ gereği çözünen molü sabit kalırken hacim $2$ katına çıkınca molarite yarıya iner.' },
    { q: 'Sıcaklık artırıldığında tüm gazların sudaki çözünürlüğü nasıl değişir?', options: ['Artar', 'Azalır', 'Değişmez', 'Önce artar sonra azalır'], answer: 1, explanation: 'Gazların suda çözünmesi ekzotermiktir; sıcaklık arttıkça çözünürlükleri azalır.' },
    { q: 'Aynı $1\\ \\text{m}$ molalitede hangisi suyun donma noktasını en çok düşürür?', options: ['Şeker ($i=1$)', '$\\text{NaCl}$ ($i=2$)', '$\\text{CaCl}_2$ ($i=3$)', 'Saf su'], answer: 2, explanation: '$\\Delta T_d = K_d m i$; en fazla iyon ($i = 3$) veren $\\text{CaCl}_2$ donma noktasını en çok alçaltır.' },
  ],
  termokimya: [
    { q: 'Ürünlerin toplam enerjisi girenlerden küçükse tepkime için hangisi doğrudur?', options: ['Endotermik ($\\Delta H > 0$)', 'Ekzotermik ($\\Delta H < 0$)', 'Isı almaz/vermez', 'Kendiliğinden olmaz'], answer: 1, explanation: '$\\Delta H = H_{\\text{ürün}} - H_{\\text{giren}} < 0$; tepkime ekzotermiktir ve dışarı ısı verir.' },
    { q: 'Bir tepkime denklemi ters çevrilirse $\\Delta H$ nasıl değişir?', options: ['İşareti ters döner ($-\\Delta H$)', 'Aynı kalır', 'Sıfırlanır', 'Yarıya iner'], answer: 0, explanation: 'Hess yasasına göre tepkime ters çevrilince $\\Delta H$ işaret değiştirir.' },
    { q: 'Bir tepkimenin sabit $T$ ve $P$’de kendiliğinden (istemli) olması için Gibbs serbest enerjisi ne olmalıdır?', options: ['$\\Delta G > 0$', '$\\Delta G = 0$', '$\\Delta G < 0$', '$\\Delta G = \\Delta H$'], answer: 2, explanation: '$\\Delta G = \\Delta H - T\\Delta S < 0$ tepkimenin kendiliğinden (istemli) olduğunu gösterir.' },
  ],
  'tepkime-hizi': [
    { q: 'Katalizör eklenmesi bir tepkimede hangisini DEĞİŞTİRMEZ?', options: ['Aktifleşme enerjisini ($E_a$)', 'Hız sabitini ($k$)', 'Tepkime entalpisini ($\\Delta H$)', 'Tepkime hızını ($r$)'], answer: 2, explanation: 'Katalizör $E_a$’yı düşürüp $k$ ve hızı artırır, ancak $\\Delta H$’yi asla değiştirmez.' },
    { q: 'Hız denklemi $r = k[A]^2[B]$ olan tepkimenin toplam derecesi kaçtır?', options: ['1', '2', '3', '4'], answer: 2, explanation: 'Toplam derece üslerin toplamıdır: $2 + 1 = 3$.' },
    { q: 'Sıcaklık artırıldığında hem endotermik hem ekzotermik tepkimelerin hız sabiti ($k$) nasıl değişir?', options: ['İkisi de artar', 'Ekzotermik azalır', 'İkisi de değişmez', 'Yalnızca endotermik artar'], answer: 0, explanation: 'Sıcaklık artışı $E_a$’yı aşan molekül sayısını artırarak istisnasız tüm tepkimelerin hız sabitini büyütür.' },
  ],
  'kimyasal-denge': [
    { q: 'Kimyasal denge sabiti $K_c$’nin sayısal değerini değiştirebilen TEK faktör nedir?', options: ['Basınç', 'Derişim', 'Katalizör', 'Sıcaklık'], answer: 3, explanation: '$K_c$ yalnızca sıcaklığa bağlıdır; diğer etkiler dengeyi kaydırsa bile $K_c$’yi değiştirmez.' },
    { q: '$\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$ dengesinde basınç artırılırsa denge hangi yöne kayar?', options: ['Ürünlere ($4 \\to 2\\ \\text{mol}$)', 'Girenlere', 'Kaymaz', 'Durur'], answer: 0, explanation: 'Le Chatelier ilkesine göre basınç artışı gaz mol sayısının daha az olduğu ürünlere ($\\to$) kaydırır.' },
    { q: 'Az çözünen bir tuz çözeltisine ortak iyon eklenirse tuzun çözünürlüğü nasıl değişir?', options: ['Artar', 'Azalır', 'Değişmez', 'İkiye katlanır'], answer: 1, explanation: 'Ortak iyon dengeyi katı tarafa ($\\leftarrow$) kaydırarak çözünürlüğü azaltır ($K_{\\text{çç}}$ sabit kalır).' },
  ],
  'asit-baz-ph': [
    { q: '$25^\\circ\\text{C}$’de bir çözeltinin pH’ı $4$’ten $2$’ye düşerse $[\\text{H}^+]$ iyon derişimi nasıl değişir?', options: ['2 katına çıkar', '20 katına çıkar', '100 katına çıkar', 'Yarıya iner'], answer: 2, explanation: 'pH logaritmik ölçektir: $2$ birim düşüş $[\\text{H}^+]$ derişimini $10^2 = 100$ kat artırır.' },
    { q: 'Tampon çözelti (ör. $\\text{CH}_3\\text{COOH} / \\text{CH}_3\\text{COO}^-$) hangi temel görevi görür?', options: ['pH’ı daima 7 yapar', 'Az miktarda asit/baz eklendiğinde pH değişimine direnir', 'Sadece kuvvetli asitlerden oluşur', 'Tepkimeyi hızlandırır'], answer: 1, explanation: 'Zayıf asit ve eşlenik bazı eklenen $\\text{H}^+$ ve $\\text{OH}^-$ iyonlarını nötrleyerek pH’ı sabit tutar.' },
    { q: 'Kuvvetli asit ($\\text{HCl}$) ile kuvvetli bazın ($\\text{NaOH}$) tam nötrleşme (eşdeğerlik) noktasında $25^\\circ\\text{C}$’de pH kaçtır?', options: ['1', '5', '7', '12'], answer: 2, explanation: 'Kuvvetli asit + kuvvetli bazdan oluşan tuz hidroliz olmadığı için eşdeğerlik noktasında $\\text{pH} = 7$’dir.' },
  ],
  elektrokimya: [
    { q: 'Bir galvanik pilde dış devrede elektronlar her zaman hangi yönde akar?', options: ['Katottan anoda', 'Anottan katoda', 'Tuz köprüsünden geçerek', 'Akmaz'], answer: 1, explanation: 'Anotta yükseltgenme ile açığa çıkan elektronlar dış telden katoda doğru akar (KİMYA kuralı).' },
    { q: 'Tuz köprüsünün galvanik pildeki temel görevi nedir?', options: ['Elektron taşımak', 'Yarı hücrelerdeki iyon yük denkliğini korumak', 'Voltajı 2 katına çıkarmak', 'Elektrodu eritmek'], answer: 1, explanation: 'Tuz köprüsünde anyonlar anoda, katyonlar katoda geçerek devreyi tamamlar ve yük birikimini önler.' },
    { q: 'Elektrolizde $1\\ \\text{Faraday}$ ($96\\,500\\ \\text{C}$) elektrik yükü kaç mol elektrona karşılık gelir?', options: ['0,5 mol', '1 mol', '2 mol', '6,02 mol'], answer: 1, explanation: '$1\\ \\text{Faraday} = N_A \\cdot e \\approx 96\\,500\\ \\text{C} = 1\\ \\text{mol}\\ e^-$.' },
  ],
  'organik-kimya': [
    { q: 'İkili bağ ($\\text{C}=\\text{C}$) yapan bir karbon atomunun hibritleşme türü ve bağ açısı nedir?', options: ['$sp^3$ ($109{,}5^\\circ$)', '$sp^2$ ($120^\\circ$)', '$sp$ ($180^\\circ$)', '$sp^3d$ ($90^\\circ$)'], answer: 1, explanation: 'İkili bağ yapan karbon $3$ doğrultuya sahiptir: $sp^2$ hibritleşmesi, $120^\\circ$ üçgen düzlem.' },
    { q: 'Aynı kapalı formüle ($\\text{C}_2\\text{H}_6\\text{O}$) sahip Etanol ve Dimetil Eter birbirinin nesidir?', options: ['İzotopu', 'Fonksiyonel grup izomeri', 'Polimeri', 'Allotropu'], answer: 1, explanation: 'Kapalı formülleri aynı, atom dizilişleri ve fonksiyonel grupları ($-\\text{OH}$ vs $-\\text{O}-$) farklıdır.' },
    { q: 'Eten ($\\text{CH}_2=\\text{CH}_2$) monomerlerinden polietilen oluşurken hangi bağ açılır?', options: ['$\\sigma$ bağı', '$\\pi$ bağı', 'İyonik bağ', 'Hidrojen bağı'], answer: 1, explanation: 'Katılma polimerleşmesinde ikili bağdaki zayıf $\\pi$ bağı açılarak uzun tekli $\\sigma$ zinciri kurulur.' },
  ],
  'kuantum-kimyasi': [
    { q: 'Moleküler Orbital (MO) teorisine göre $\\text{O}_2$ gazının mıknatısa çekilmesinin (paramanyetik) nedeni nedir?', options: ['Bağ derecesinin 0 olması', '$\\pi^*$ karşıt-bağlayıcı orbitallerinde $2$ eşleşmemiş elektron bulunması', 'İyonik bağ içermesi', 'Çift bağ olmaması'], answer: 1, explanation: 'MO diyagramında $\\text{O}_2$’nin iki $\\pi^*$ orbitalinde Hund kuralıyla yerleşmiş $2$ eşleşmemiş elektron vardır.' },
    { q: 'Hidrojen atomunda elektron $n=3$’ten $n=2$’ye indiğinde hangi bölgede ışık yayılır?', options: ['Görünür bölge (Balmer — kırmızı 656 nm)', 'X-ışını', 'Radyo dalgası', 'Gama ışını'], answer: 0, explanation: '$n \\to 2$ geçişleri görünür ışıktaki Balmer serisini oluşturur ($3 \\to 2$ kırmızıdır).' },
    { q: 'Beer–Lambert yasasına ($A = \\varepsilon b c$) göre çözeltinin derişimi $2$ katına çıkarılırsa absorbans ($A$) nasıl değişir?', options: ['Yarıya iner', '2 katına çıkar', '4 katına çıkar', 'Değişmez'], answer: 1, explanation: 'Absorbans derişimle ($c$) doğru orantılıdır: $c$ iki katına çıkınca $A$ da iki katına çıkar.' },
  ],
  'kati-hal-kristaller': [
    { q: 'Yüzey merkezli kübik (FCC) bir birim hücrede toplam kaç atom ($Z$) bulunur?', options: ['1', '2', '4', '8'], answer: 2, explanation: '8 köşe ($8 \\times 1/8 = 1$) ve 6 yüz merkezi ($6 \\times 1/2 = 3$) olmak üzere toplam $Z = 4$ atom bulunur.' },
    { q: 'Elmasın elektrik iletmemesi ama grafitin iletmesinin temel nedeni nedir?', options: ['Grafitin iyonik katı olması', 'Grafitte her karbonda $1$ serbest delokalize $\\pi$ elektronu bulunması', 'Elmasın moleküler katı olması', 'Grafitin metal içermesi'], answer: 1, explanation: 'Elmas $sp^3$ ile tüm elektronlarını kilitler; grafit $sp^2$ tabakaları boyunca serbest $\\pi$ elektronlarıyla elektriği iletir.' },
    { q: 'Saf silisyum ($\\text{Si}$, 4A) kristaline fosfor ($\\text{P}$, 5A) katkılanırsa hangi tip yarı iletken oluşur?', options: ['p-tipi', 'n-tipi', 'Yalıtkan', 'Süperiletken'], answer: 1, explanation: '5A grubu fosfor fazladan $1$ değerlik elektronu sağladığı için negatif yüklü taşıyıcı ağırlıklı **n-tipi** yarı iletken oluşur.' },
  ],
  'nukleer-kimya': [
    { q: 'Bir çekirdek alfa ($^4_2\\text{He}$) bozunması geçirirse atom numarası ($Z$) ve kütle numarası ($A$) nasıl değişir?', options: ['$Z$ 1 artar, $A$ sabit', '$Z$ 2 azalır, $A$ 4 azalır', '$Z$ 2 artar, $A$ 4 artar', 'İkisi de değişmez'], answer: 1, explanation: 'Alfa parçacığı 2 proton ve 2 nötron götürür: $Z \\to Z-2$ ve $A \\to A-4$.' },
    { q: 'Yarı ömrü $5730$ yıl olan $^{14}\\text{C}$ izotopunun miktarı başlangıç değerinin $1/8$’ine inmişse fosilin yaşı kaç yıldır?', options: ['5.730 yıl', '11.460 yıl', '17.190 yıl', '22.920 yıl'], answer: 2, explanation: '$(1/2)^3 = 1/8$ olduğundan $3$ yarı ömür geçmiştir: $3 \\times 5730 = 17\\,190$ yıl.' },
    { q: 'Nükleon başına bağlanma enerjisi eğrisinin zirvesinde bulunan en kararlı çekirdek hangisidir?', options: ['$^1\\text{H}$', '$^4\\text{He}$', '$^{56}\\text{Fe}$', '$^{238}\\text{U}$'], answer: 2, explanation: 'Demir-56 ($^{56}\\text{Fe}$) en yüksek nükleon başına bağlanma enerjisine sahip çekirdekler arasındadır.' },
  ],
  'hidrokarbonlar-stereokimya': [
    { q: 'Markovnikov kuralına göre propen ($\\text{CH}_3\\text{CH}=\\text{CH}_2$) ile $\\text{HBr}$ tepkimesinin ana ürünü hangisidir?', options: ['1-bromopropan', '2-bromopropan', 'Propan', '1,2-dibromopropan'], answer: 1, explanation: '$\\text{H}^+$ daha çok hidrojenli uç karbona katılır, daha kararlı $2^\\circ$ karbokatyon oluşur ve $\\text{Br}^-$ ortaya bağlanır: 2-bromopropan.' },
    { q: 'Bir karbon atomunun kiral merkez olması için kaç farklı gruba bağlı olması gerekir?', options: ['2', '3', '4', '1'], answer: 2, explanation: 'Dört farklı gruba bağlı $sp^3$ karbon atomu kiraldir ve ayna görüntüsüyle çakışmayan enantiyomerler oluşturur.' },
    { q: 'Siklohekzanın sandalye konformasyonunda büyük bir sübstitüent (ör. tert-bütil) hangi konumda daha kararlıdır?', options: ['Aksiyel', 'Ekvatoryal', 'Çakışık', 'Fark etmez'], answer: 1, explanation: 'Ekvatoryal konum 1,3-diaksiyel sterik itmeleri ortadan kaldırdığı için çok daha kararlıdır.' },
  ],
  'organik-mekanizmalar': [
    { q: 'Tek basamakta gerçekleşen, hızı $r = k[\\text{RX}][\\text{Nu}^-]$ olan ve Walden tersinmesi yaratan mekanizma hangisidir?', options: ['$\\text{S}_\\text{N}1$', '$\\text{S}_\\text{N}2$', '$\\text{E}1$', 'Radikalik'], answer: 1, explanation: '$\\text{S}_\\text{N}2$ nükleofilin arkadan saldırmasıyla tek basamakta ilerler ve konfigürasyonu ters çevirir.' },
    { q: 'Zaitsev kuralına göre küçük bir bazla gerçekleşen $\\text{E}2$ tepkimesinde hangi alken ana ürün olur?', options: ['En az sübstitüe alken', 'En çok sübstitüe (en kararlı) alken', 'Sadece sikloalkan', 'Alkin'], answer: 1, explanation: 'Hiperkonjugasyon sayesinde daha çok alkil grubu taşıyan alken termodinamik olarak daha kararlıdır.' },
    { q: 'Üçüncül ($3^\\circ$) bir alkol (ör. tert-bütanol) standart $\\text{K}_2\\text{Cr}_2\\text{O}_7$ ile ısıtıldığında ne oluşur?', options: ['Aldehit', 'Keton', 'Karboksilik asit', 'Yükseltgenmez (tepkime vermez)'], answer: 3, explanation: '$3^\\circ$ alkolde $\\text{C}-\\text{OH}$ karbonuna bağlı $\\alpha$-hidrojen bulunmadığı için yükseltgenmez.' },
  ],
  'karbonil-aromatik': [
    { q: 'Aldehitleri ketonlardan ayıran ve tüp çeperinde parlak metalik kaplama oluşturan ayıraç hangisidir?', options: ['Bromlu su', 'Tollens ayıracı ($[\\text{Ag(NH}_3)_2]^+$)', 'Turnusol', 'Lucas ayıracı'], answer: 1, explanation: 'Aldehitler Tollens ayıracındaki $\\text{Ag}^+$ iyonunu metalik gümüşe ($\\text{Ag}$) indirgeyerek gümüş aynası oluşturur; ketonlar tepkime vermez.' },
    { q: 'Fischer esterleşmesinde (Karboksilik asit + Alkol $\\rightleftharpoons$ Ester + $\\text{H}_2\\text{O}$) oluşan suyun $-\\text{OH}$ grubu nereden gelir?', options: ['Alkolden', 'Karboksilik asitten', 'Katalizörden', 'Havadaki oksijenden'], answer: 1, explanation: '$^{18}\\text{O}$ izotop işaretlemesi suyun $-\\text{OH}$ parçasının karboksilik asitten, $-\\text{H}$ parçasının alkolden geldiğini kanıtlar.' },
    { q: 'Hückel kuralına göre düzlemsel, konjuge ve halkalı bir molekülün aromatik olması için kaç $\\pi$ elektronuna sahip olması gerekir?', options: ['$4n$', '$4n + 2$', '$2n$', '$6n$'], answer: 1, explanation: 'Hückel kuralı $4n + 2$ ($n = 0, 1, 2, \\dots$: $2, 6, 10, 14\\ \\pi\\ e^-$) sayısında $\\pi$ elektronu gerektirir (benzen için $n=1 \\Rightarrow 6\\ \\pi\\ e^-$).' },
  ],
  'koordinasyon-kimyasi': [
    { q: '$[\\text{Fe(CN)}_6]^{3-}$ kompleks iyonunda demirin ($\\text{Fe}$) yükseltgenme basamağı ve koordinasyon sayısı nedir?', options: ['$+2$, KS=6', '$+3$, KS=6', '$+3$, KS=3', '$-3$, KS=6'], answer: 1, explanation: 'Her $\\text{CN}^-$ $-1$ yüklü olduğundan $x + 6(-1) = -3 \\Rightarrow x = +3$; 6 tek dişli ligand bağlı olduğu için KS = 6.' },
    { q: 'Bir geçiş metali kompleksi görünür bölgede **kırmızı** ışığı soğuruyorsa gözümüze hangi renkte görünür?', options: ['Kırmızı', 'Yeşil (tamamlayıcı renk)', 'Renksiz', 'Siyah'], answer: 1, explanation: 'Renk çarkında kırmızının karşısındaki tamamlayıcı renk olan **yeşil** ışık yansır/geçer.' },
    { q: 'Çok dişli ligandların (ör. EDTA) tek dişli ligandlara göre çok daha kararlı kompleks oluşturmasının (Şelat Etkisi) temel sürücüsü nedir?', options: ['Entropi artışı ($\\Delta S > 0$)', 'Basınç düşüşü', 'Kütlenin azalması', 'Sıcaklığın sıfırlanması'], answer: 0, explanation: '1 EDTA bağlanırken 6 su molekülü serbest kalır; toplam tanecik sayısı arttığı için $\\Delta S \\gg 0$ olur.' },
  ],
  'analitik-enstrumantal': [
    { q: 'Bir IR spektrumunda $1715\\ \\text{cm}^{-1}$ civarında çok keskin ve şiddetli bir soğurma piki hangi fonksiyonel grubu gösterir?', options: ['Alkol ($-\\text{OH}$)', 'Karbonil ($\\text{C}=\\text{O}$)', 'Alkan ($\\text{C}-\\text{H}$)', 'Alkin ($\\text{C}\\equiv\\text{C}$)'] , answer: 1, explanation: '$1700$–$1750\\ \\text{cm}^{-1}$ bandı karbonil ($\\text{C}=\\text{O}$) gerilme titreşiminin imza pikidir.' },
    { q: '$^1\\text{H}$ NMR’da komşu karbonda $3$ eşdeğer hidrojen bulunan bir $-\\text{CH}_2-$ grubu $(n+1)$ kuralına göre kaçlı yarılır?', options: ['Tekli (singlet)', 'İkili (doublet)', 'Üçlü (triplet)', 'Dörtlü (quartet)'], answer: 3, explanation: 'Komşuda $n = 3$ proton olduğundan $n + 1 = 4$ (dörtlü / quartet) pik gözlenir.' },
    { q: 'İnce tabaka kromatografisinde (TLC) çözücü $8\\ \\text{cm}$, madde lekesi $6\\ \\text{cm}$ yürüdüyse $R_f$ değeri kaçtır?', options: ['0,25', '0,50', '0,75', '1,33'], answer: 2, explanation: '$R_f = d_{\\text{madde}} / d_{\\text{çözücü}} = 6 / 8 = 0{,}75$ ($R_f$ daima $0$ ile $1$ arasındadır).' },
  ],
  biyokimya: [
    { q: 'Bir amino asit izoelektrik noktasındaki ($\\text{pH} = \\text{pI}$) çözeltide hangi yapıda bulunur ve net yükü nedir?', options: ['Katyon ($+1$)', 'Zwitteriyon (net yük $0$)', 'Anyon ($-1$)', 'Radikal'], answer: 1, explanation: 'İzoelektrik noktada $-\\text{NH}_3^+$ ve $-\\text{COO}^-$ yükleri birbirini dengeler; net yük sıfırdır ve elektrik alanda göç etmez.' },
    { q: 'Michaelis–Menten kinetiğinde substrat derişimi $[S] = K_m$ olduğunda tepkime hızı $v$ neye eşittir?', options: ['$V_{\\max}$', '$V_{\\max} / 2$', '$0$', '$2 V_{\\max}$'], answer: 1, explanation: '$v = V_{\\max} K_m / (K_m + K_m) = V_{\\max} / 2$; $K_m$ yarı-maksimum hıza ulaştıran substrat derişimidir.' },
    { q: 'Çift sarmallı bir DNA’da adenin oranı $\\%22$ ise guanin ($\\text{G}$) oranı yüzde kaçtır?', options: ['%22', '%28', '%44', '%56'], answer: 1, explanation: 'Chargaff kuralı: $\\%\\text{A} = \\%\\text{T} = 22\\% \\Rightarrow \\%\\text{G} + \\%\\text{C} = 56\\% \\Rightarrow \\%\\text{G} = 28\\%$.' },
  ],
  'yuzey-kimyasi-kataliz': [
    { q: 'Langmuir adsorpsiyon izoterminde ($\\theta = KP / (1 + KP)$) basınç çok yüksek ($KP \\gg 1$) olduğunda yüzey kaplama oranı $\\theta$ nereye yaklaşır?', options: ['0', '0,5', '1 (tek tabaka doygunluğu)', 'Sonsuza'], answer: 2, explanation: 'Tüm aktif merkezler tek tabaka hâlinde dolduğunda $\\theta \\to 1$ olur.' },
    { q: 'Otomobil katalitik konvertörlerinde kurşunlu benzin kullanımının yasaklanmasının kimyasal nedeni nedir?', options: ['Kurşunun yanmaması', 'Kurşunun Pt/Pd aktif merkezlerine geri dönüşümsüz bağlanarak katalizörü zehirlemesi', 'Egzozu dondurması', 'Yakıtı buharlaştırması'], answer: 1, explanation: 'Kurşun ve kükürt atomları platin yüzeyine sıkıca tutunarak aktif merkezleri tıkar (katalizör zehirlenmesi).' },
    { q: 'Kolloid çözeltiden geçen bir lazer ışınının yolunun görünür hâle gelmesi olayına ne ad verilir?', options: ['Osmotik basınç', 'Tyndall etkisi', 'Graham difüzyonu', 'Faraday olayı'], answer: 1, explanation: '1–1000 nm boyutundaki kolloid tanecikleri ışığı saçarak lazer demetini görünür kılar (Tyndall etkisi).' },
  ],
  'cevre-yesil-kimya': [
    { q: 'Stratosferdeki tek bir klor radikalinin ($\\text{Cl}\\cdot$) yaklaşık $100\\,000$ ozon ($\\text{O}_3$) molekülünü yıkabilmesinin nedeni nedir?', options: ['Klorun çok ağır olması', 'Tepkime döngüsünde $\\text{Cl}\\cdot$ radikalinin harcanmadan yeniden üretilmesi (katalitik yıkım)', 'Ozonun katı olması', 'Sıcaklığın çok yüksek olması'], answer: 1, explanation: '$\\text{Cl}\\cdot + \\text{O}_3 \\to \\text{ClO}\\cdot + \\text{O}_2$ ve $\\text{ClO}\\cdot + \\text{O} \\to \\text{Cl}\\cdot + \\text{O}_2$; $\\text{Cl}\\cdot$ sürekli yenilenir!' },
    { q: 'Atmosferin $\\%99$’unu oluşturan $\\text{N}_2$ ve $\\text{O}_2$ neden sera gazı DEĞİLDİR?', options: ['Çok hafif oldukları için', 'Titreşimleri sırasında elektrik dipol momentleri değişmediği için IR ışığını soğurmazlar', 'Sadece uzayda bulundukları için', 'Renksiz oldukları için'], answer: 1, explanation: 'Eş çekirdekli iki atomlu $\\text{N}_2$ ve $\\text{O}_2$ simetrik titreşir ($\\Delta\\mu = 0$) ve kızılötesi (IR) ışığa saydamdır.' },
    { q: 'Yeşil kimyada **%100 Atom Ekonomisi** hedefleyen en ideal tepkime türü hangisidir?', options: ['Yanma tepkimesi', 'Katılma (addition) ve yeniden düzenlenme tepkimeleri', 'Çöktürme tepkimesi', 'Büyük yan ürünlü yer değiştirme'], answer: 1, explanation: 'Katılma tepkimelerinde girenlerin tüm atomları tek bir hedef üründe toplandığı için teorik atık sıfırdır ($\\%100$ AE).' },
  ],
  'istatistiksel-termodinamik': [
    { q: 'Boltzmann dağılımına göre sıcaklık $T \\to 0\\ \\text{K}$’ye yaklaşırken moleküllerin tamamı hangi düzeyde toplanır?', options: ['En yüksek enerji düzeyinde', 'En düşük enerji düzeyinde (taban durum, $q \\to g_0$)', 'Tüm düzeylere eşit dağılır', 'Rastgele değişir'], answer: 1, explanation: '$T \\to 0$ iken uyarılmış düzeyler için $e^{-\\Delta E/k_B T} \\to 0$ olur; tüm moleküller taban duruma iner.' },
    { q: 'Boltzmann entropi formülü ($S = k_B \\ln W$) için $W$ neyi ifade eder?', options: ['Tepkime hızını', 'Aynı makroskobik enerjiye karşılık gelen erişilebilir mikrodurum sayısını', 'Molar kütleyi', 'Elektrik işini'], answer: 1, explanation: '$W$, sistemin aynı makrodurumu gerçekleştirebileceği mikroskobik kuantum düzenlenişlerinin sayısıdır.' },
    { q: 'Sabit sıcaklık ve basınçta bir maddenin katı, sıvı ve gaz fazlarından hangisi termodinamik olarak kararlıdır?', options: ['En yüksek kimyasal potansiyele ($\\mu$) sahip olan', 'En düşük kimyasal potansiyele ($\\mu$) sahip olan', 'En yoğun olan', 'En yüksek entropili olan'], answer: 1, explanation: 'Madde daima kimyasal potansiyelini ($\\mu$) en aza indiren fazı seçer; iki faz $\\mu_1 = \\mu_2$ olduğunda dengededir.' },
  ],
  'polimer-nanomalzeme': [
    { q: 'Bir polimer sıcaklığı camsı geçiş sıcaklığının ($T_g$) altına indirildiğinde mekanik davranışı nasıl değişir?', options: ['Yumuşak ve kauçukumsu olur', 'Sert ve kırılgan (camsı) hâle gelir', 'Sıvı gibi akar', 'Metale dönüşür'], answer: 1, explanation: '$T < T_g$ iken zincir segment hareketi donar; polimer sert ve kırılgan camsı fazdadır.' },
    { q: 'Bir kuantum noktasının (ör. CdSe) çapı küçüldükçe bant aralığı ($E_g$) ve yaydığı ışığın rengi nasıl değişir?', options: ['$E_g$ büyür, ışıma maviye (kısa $\\lambda$) kayar', '$E_g$ küçülür, ışıma kırmızıya kayar', 'Renk değişmez', 'Yalıtkanlık kaybolur'], answer: 0, explanation: 'Kuantum sınırlandırma gereği $E_g \\propto 1/R^2$ artar; daha küçük kuantum noktası daha yüksek enerjili mavi ışık yayar.' },
    { q: 'Tek atom kalınlığında, altıgen bal peteği örgülü $2\\text{B}$ karbon nanomalzemesi hangisidir?', options: ['Elmas', 'Grafen', 'Fulleren ($\\text{C}_{60}$)', 'Silika'], answer: 1, explanation: 'Grafen tek katmanlı $sp^2$ karbon ağıdır; $2\\text{B}$ nanomalzemelerin öncüsüdür.' },
  ],
  'organometalik-ilac-kimyasi': [
    { q: 'Sandviç bileşiği Ferrosen ($[\\text{Fe}(\\eta^5\\text{-C}_5\\text{H}_5)_2]$) toplam kaç değerlik elektronuna sahiptir?', options: ['14', '16', '18', '20'], answer: 2, explanation: 'Nötr $\\text{Fe}$ ($8\\ e^-$) + iki $\\eta^5$-Cp ($2 \\times 5 = 10\\ e^-$) = $18\\ e^-$ (olağanüstü kararlı!).' },
    { q: '2010 Nobel Kimya Ödüllü Suzuki–Miyaura çapraz eşleşme tepkimesinde hangi metal katalizör ve hangi organometalik reaktif kullanılır?', options: ['Demir ve su', 'Paladyum ($\text{Pd}$) ve organobor bileşiği', 'Sodyum ve alkan', 'Platin ve $\text{CO}_2$'], answer: 1, explanation: 'Suzuki–Miyaura tepkimesi $\\text{Pd}(0)$ katalizörlüğünde aril halojenür ile boronik asitleri birleştirir.' },
    { q: 'Lipinski’nin 5 Kuralı’na (Ro5) göre ağızdan alınacak bir ilaç adayının mol kütlesi ($M_A$) ideal olarak kaç Da’nın altında olmalıdır?', options: ['100 Da', '250 Da', '500 Da', '2000 Da'], answer: 2, explanation: 'Lipinski Ro5 sınırları: $M_A \\le 500\\ \\text{Da}$, $\\log P \\le 5$, $\\text{HBD} \\le 5$, $\\text{HBA} \\le 10$.' },
  ],
};

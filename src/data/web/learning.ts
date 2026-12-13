import { bi, type Bilingual } from "@/lib/reference";
import { HTML_ENTRIES } from "./html";
import { CSS_ENTRIES } from "./css";
import type { WebExample } from "./types";
export type WebChapter = {
  title: Bilingual;
  description: Bilingual;
  entries: string[];
};
const htmlCategory = (name: string) =>
  HTML_ENTRIES.filter((e) => e.category === name).map((e) => e.id);
const cssCategory = (name: string) =>
  CSS_ENTRIES.filter((e) => e.category === name).map((e) => e.id);
export const htmlPath: WebChapter[] = [
  {
    title: bi("A document, not a screenshot", "Ekran görüntüsü değil, belge"),
    description: bi(
      "Start with a doctype, language, title and body. The browser parses a tree even when some tags are omitted. Explicit structure makes your intent easier to review.",
      "Doctype, dil, title ve body ile başlayın. Bazı etiketler yazılmasa da tarayıcı ağaç ayrıştırır. Açık yapı amacınızın incelenmesini kolaylaştırır.",
    ),
    entries: [
      "html:document:html",
      "html:document:head",
      "html:document:body",
      "html:document:title",
    ],
  },
  {
    title: bi("Text with hierarchy", "Hiyerarşili metin"),
    description: bi(
      "Write a meaningful heading outline, then paragraphs. Use strong for importance and em for stress; choose CSS for purely visual styling. Escape markup when showing code.",
      "Anlamlı başlık düzeni ve paragraflar yazın. Önem için strong, vurgu için em kullanın; yalnızca görsel stil için CSS seçin. Kod gösterirken işaretlemeyi kaçırın.",
    ),
    entries: htmlCategory("text"),
  },
  {
    title: bi(
      "Links and image alternatives",
      "Bağlantılar ve görsel alternatifleri",
    ),
    description: bi(
      "Links navigate; buttons act. Give meaningful images alternative text and decorative images an empty alt. picture changes image sources while img still carries the accessible alternative.",
      "Bağlantılar gezinir; düğmeler eylem yapar. Anlamlı görsellere alternatif metin, dekoratif görsellere boş alt verin. picture kaynağı değiştirirken erişilebilir alternatif img üzerinde kalır.",
    ),
    entries: ["html:media:a", "html:media:img", "html:media:picture"],
  },
  {
    title: bi("Regions with purpose", "Amaç taşıyan bölgeler"),
    description: bi(
      "Use one visible main for primary content. A section groups a theme; an article stands independently. A nav describes major navigation, and aside marks supporting content, regardless of its visual position.",
      "Ana içerik için tek görünür main kullanın. section tema gruplar; article bağımsız anlam taşır. nav ana gezinmeyi, aside görsel konumundan bağımsız olarak destek içeriğini belirtir.",
    ),
    entries: htmlCategory("semantic"),
  },
  {
    title: bi(
      "Lists and tabular relationships",
      "Listeler ve tablo ilişkileri",
    ),
    description: bi(
      "Choose ul when order is irrelevant and ol when it matters. Tables represent relationships between cells: provide captions, th headers and scope. Never use tables just for page layout.",
      "Sıra önemsizse ul, önemliyse ol seçin. Tablolar hücreler arasındaki ilişkileri temsil eder: caption, th ve scope kullanın. Sadece sayfa yerleşimi için tablo kullanmayın.",
    ),
    entries: [...htmlCategory("lists"), ...htmlCategory("tables")],
  },
  {
    title: bi("Forms that explain themselves", "Kendini açıklayan formlar"),
    description: bi(
      "Connect every control with a visible label. Match input types to the data, group related choices, and explain required fields. Native validation helps users but does not replace server validation. Submission is disabled in this preview.",
      "Her kontrolü görünür etiketle bağlayın. Girdi türünü veriye uydurun, ilgili seçimleri gruplayın ve zorunlu alanları açıklayın. Yerleşik doğrulama sunucu doğrulamasının yerine geçmez. Bu önizlemede gönderim kapalıdır.",
    ),
    entries: htmlCategory("forms"),
  },
  {
    title: bi("Media with alternatives", "Alternatifleri olan medya"),
    description: bi(
      "Provide transcripts for speech and captions for video. Avoid autoplay. The preview blocks external media, so examples demonstrate native controls and markup without downloading assets.",
      "Konuşmaya metin dökümü, videoya altyazı sağlayın. Otomatik oynatmadan kaçının. Önizleme dış medyayı engeller; örnekler dosya indirmeden yerleşik kontrolleri ve işaretlemeyi gösterir.",
    ),
    entries: [
      "html:media:source",
      "html:media:audio",
      "html:media:video",
      "html:media:track",
    ],
  },
  {
    title: bi(
      "Native interaction and accessible focus",
      "Yerleşik etkileşim ve erişilebilir odak",
    ),
    description: bi(
      "details and summary provide disclosure without scripts. Real modal dialogs additionally need focus management. Use native controls before reaching for ARIA; ARIA does not create keyboard behavior.",
      "details ve summary scriptsiz açılır içerik sağlar. Gerçek kipli diyaloglar ayrıca odak yönetimi gerektirir. ARIA’dan önce yerleşik kontrolleri kullanın; ARIA klavye davranışı oluşturmaz.",
    ),
    entries: [
      "html:interactive:details",
      "html:interactive:summary",
      "html:interactive:dialog",
    ],
  },
  {
    title: bi("Metadata and resources", "Üst bilgiler ve kaynaklar"),
    description: bi(
      "Use UTF-8, useful descriptions and a zoom-friendly viewport. Keep document metadata separate from visible content. Linked styles and scripts belong to real documents, but external files and scripts are blocked in this sandbox.",
      "UTF-8, yararlı açıklamalar ve yakınlaştırmaya izin veren viewport kullanın. Belge üst bilgilerini görünür içerikten ayırın. Bağlı stiller ve scriptler gerçek belgelerde kullanılır; sandbox dış dosyaları ve scriptleri engeller.",
    ),
    entries: [
      "html:document:meta",
      "html:document:link",
      "html:document:style",
      "html:document:script",
    ],
  },
  {
    title: bi("Build a complete page", "Tam bir sayfa kurun"),
    description: bi(
      "Combine a header, navigation, main article and footer. Test the heading outline, keyboard controls, labels and small-screen flow. An iframe is a separate document with deliberate permissions, not another div.",
      "header, gezinme, ana makale ve footer’ı birleştirin. Başlık düzenini, klavye kontrollerini, etiketleri ve küçük ekran akışını test edin. iframe izinleri bilinçli seçilen ayrı belgedir; başka bir div değildir.",
    ),
    entries: ["html:interactive:iframe"],
  },
];
export const cssPath: WebChapter[] = [
  {
    title: bi("Choose the right elements", "Doğru öğeleri seçin"),
    description: bi(
      "Selectors match the DOM, not the way a component looks. Distinguish any descendant from a direct child. Use pseudo-classes for state and pseudo-elements for decorative generated content.",
      "Seçiciler bileşenin görünümüne değil DOM’a göre eşleşir. Alt öğe ile doğrudan çocuğu ayırın. Durum için sözde sınıf, dekoratif üretilmiş içerik için sözde öğe kullanın.",
    ),
    entries: cssCategory("selectors"),
  },
  {
    title: bi("Cascade before specificity", "Özgüllükten önce kaskad"),
    description: bi(
      "The cascade first considers origins, importance and layers; specificity compares selectors within the relevant precedence. Source order breaks ties. :where() keeps defaults easy to override; avoid escalating ID selectors or !important.",
      "Kaskad önce kaynakları, önemi ve katmanları değerlendirir; özgüllük ilgili öncelik içindeki seçicileri karşılaştırır. Kaynak sırası eşitliği çözer. :where() varsayılanların değiştirilmesini kolaylaştırır; ID veya !important yarışından kaçının.",
    ),
    entries: [
      "css:selectors:class-selector",
      "css:selectors:id-selector",
      "css:modern:is",
      "css:modern:where",
    ],
  },
  {
    title: bi("Reason about the box", "Kutuyu anlayın"),
    description: bi(
      "Width is not always the outer width. Padding belongs inside the border; margin belongs outside. border-box makes sizing easier to predict. Keep growing text reachable when constraining height or overflow.",
      "width her zaman dış genişlik değildir. Padding kenarlığın içinde, margin dışında yer alır. border-box boyutu öngörmeyi kolaylaştırır. Yükseklik veya taşmayı sınırlarken büyüyen metni erişilebilir tutun.",
    ),
    entries: cssCategory("box"),
  },
  {
    title: bi("Readable type", "Okunabilir yazı"),
    description: bi(
      "Start with a resilient font stack, comfortable size and unitless line height. rem follows the root; em can follow the parent. Preserve readability at zoom and treat whitespace intentionally.",
      "Dayanıklı yazı tipi listesi, rahat boyut ve birimsiz satır yüksekliğiyle başlayın. rem kökü, em bağlama göre üst öğeyi izler. Yakınlaştırmada okunabilirliği koruyun ve boşlukları bilinçli yönetin.",
    ),
    entries: cssCategory("typography"),
  },
  {
    title: bi("Surfaces and contrast", "Yüzeyler ve karşıtlık"),
    description: bi(
      "Pair foreground and background deliberately. Shadows and rounded corners refine a component but add no meaning. Opacity affects the entire subtree; decorative gradients should not hide readable content.",
      "Ön plan ve arka planı bilinçli eşleyin. Gölgeler ve yuvarlak köşeler bileşeni iyileştirir ama anlam eklemez. Opacity tüm alt ağacı etkiler; dekoratif gradyan okunabilir içeriği gizlememeli.",
    ),
    entries: [...cssCategory("colors"), ...cssCategory("visual")],
  },
  {
    title: bi("One axis with Flexbox", "Flexbox ile tek eksen"),
    description: bi(
      "Find the main axis first. justify-content acts along it; align-items acts across it. Use gap for gutters and flex for growth. Wrapping creates independent lines rather than shared grid columns.",
      "Önce ana ekseni bulun. justify-content bu eksende, align-items çapraz eksende çalışır. Boşluk için gap, büyüme için flex kullanın. Sarma ortak grid sütunları yerine bağımsız satırlar oluşturur.",
    ),
    entries: cssCategory("flex"),
  },
  {
    title: bi("Two axes with Grid", "Grid ile iki eksen"),
    description: bi(
      "Define tracks, then place items. minmax(0,1fr) can prevent long content from forcing a column wider. auto-fit collapses empty repeated tracks; auto-fill retains them. Keep DOM reading order meaningful.",
      "İzleri tanımlayın, sonra öğeleri yerleştirin. minmax(0,1fr) uzun içeriğin sütunu zorlamasını önleyebilir. auto-fit boş izleri kapatır; auto-fill korur. DOM okuma sırasını anlamlı tutun.",
    ),
    entries: cssCategory("grid"),
  },
  {
    title: bi("Positioning and stacking", "Konumlandırma ve katmanlar"),
    description: bi(
      "Normal flow should do most layout work. Absolute positioning uses a containing block and leaves normal flow; relative offsets retain its slot. z-index is local to a stacking context, not a page-wide ranking.",
      "Yerleşimin çoğunu normal akış yapmalı. Absolute kapsayan blok kullanır ve normal akıştan çıkar; relative kendi alanını korur. z-index sayfa genelinde sıralama değil, yığılma bağlamına özgüdür.",
    ),
    entries: cssCategory("layout"),
  },
  {
    title: bi("Respond to space", "Alana yanıt verin"),
    description: bi(
      "Start with a usable narrow layout. Add media conditions when content needs more room, and bound fluid sizes with clamp. In the preview, media queries see the iframe’s viewport.",
      "Kullanılabilir dar yerleşimle başlayın. İçerik alan gerektirdiğinde medya koşulu ekleyin ve akışkan boyutları clamp ile sınırlayın. Önizlemede medya sorguları iframe görünümünü kullanır.",
    ),
    entries: cssCategory("responsive"),
  },
  {
    title: bi("Motion with a purpose", "Amaç taşıyan hareket"),
    description: bi(
      "Transforms change painting without moving normal-flow neighbors. Transitions interpolate changes; keyframes define sequences. Keep effects short and supply a prefers-reduced-motion alternative.",
      "Transform normal akıştaki komşuları taşımadan çizimi değiştirir. Geçişler değişimleri yumuşatır; anahtar kareler dizileri tanımlar. Efektleri kısa tutun ve prefers-reduced-motion alternatifi sunun.",
    ),
    entries: cssCategory("motion"),
  },
  {
    title: bi(
      "Reusable and contextual CSS",
      "Tekrar kullanılabilir ve bağlamsal CSS",
    ),
    description: bi(
      "Custom properties carry design values through the cascade. Logical properties adapt to writing directions. Use container queries for reusable components and :has() for related state, with sensible fallbacks.",
      "Özel özellikler tasarım değerlerini kaskadda taşır. Mantıksal özellikler yazı yönüne uyum sağlar. Tekrar kullanılan bileşende kapsayıcı sorgusu, ilişkili durumda :has() ve mantıklı alternatifler kullanın.",
    ),
    entries: cssCategory("modern"),
  },
];
export type WebComparison = {
  title: string;
  left: string;
  right: string;
  leftText: Bilingual;
  rightText: Bilingual;
  rule: Bilingual;
  leftExample: WebExample;
  rightExample: WebExample;
};
function pair(
  title: string,
  left: string,
  right: string,
  le: string,
  lt: string,
  re: string,
  rt: string,
  en: string,
  tr: string,
  leftExample: WebExample,
  rightExample: WebExample,
): WebComparison {
  return {
    title,
    left,
    right,
    leftText: bi(le, lt),
    rightText: bi(re, rt),
    rule: bi(en, tr),
    leftExample,
    rightExample,
  };
}
const example = (html: string, css = ""): WebExample => ({ html, css });
export const htmlComparisons: WebComparison[] = [
  pair(
    "div vs section",
    "div",
    "section",
    "Generic wrapper for styling.",
    "Stil için genel kapsayıcı.",
    "Thematic group, normally with a heading.",
    "Genellikle başlığı olan tematik grup.",
    "Choose section for a real topic; use div when you only need a wrapper.",
    "Gerçek konu için section; yalnızca kapsayıcı gerekiyorsa div seçin.",
    example('<div class="card"><p>A styling wrapper.</p></div>'),
    example("<section><h2>Features</h2><p>A coherent topic.</p></section>"),
  ),
  pair(
    "section vs article",
    "section",
    "article",
    "A thematic part of a larger document.",
    "Büyük belgenin tematik parçası.",
    "Content that can stand independently.",
    "Bağımsız anlam taşıyan içerik.",
    "A chapter can be a section; a standalone review can be an article.",
    "Bölüm section; bağımsız inceleme article olabilir.",
    example("<section><h2>Setup</h2><p>One part of the guide.</p></section>"),
    example(
      "<article><h2>A book review</h2><p>A complete review.</p></article>",
    ),
  ),
  pair(
    "strong vs b",
    "strong",
    "b",
    "Adds strong importance.",
    "Güçlü önem ekler.",
    "Draws attention without extra importance.",
    "Ek önem olmadan dikkat çeker.",
    "Choose the semantic intent first; CSS controls the actual bold appearance.",
    "Önce anlamsal amacı seçin; gerçek kalın görünümü CSS kontrol eder.",
    example("<p><strong>Warning:</strong> Do not enter.</p>"),
    example("<p><b>Key term:</b> cascade.</p>"),
  ),
  pair(
    "em vs i",
    "em",
    "i",
    "Stress emphasis changes the sentence.",
    "Vurgu cümlenin anlamını değiştirir.",
    "An alternate voice, technical term or idiom.",
    "Farklı ses, teknik terim veya deyim.",
    "Italic styling alone does not tell you which meaning is appropriate.",
    "Eğik görünüm tek başına hangi anlamın uygun olduğunu söylemez.",
    example("<p>Do it <em>now</em>.</p>"),
    example('<p>The term <i lang="la">in situ</i> means in place.</p>'),
  ),
  pair(
    "button vs a",
    "button",
    "a",
    "Invokes an action.",
    "Eylem başlatır.",
    "Navigates to a destination.",
    "Bir hedefe gider.",
    "Use native controls rather than clickable divs; do not nest a button in a link.",
    "Tıklanabilir div yerine yerleşik kontroller kullanın; bağlantı içine düğme koymayın.",
    example('<button type="button">Save a draft</button>'),
    example('<a href="#guide">Read the guide</a><h2 id="guide">Guide</h2>'),
  ),
  pair(
    "img vs picture",
    "img",
    "picture",
    "An image and its text alternative.",
    "Görsel ve metin alternatifi.",
    "Source selection wrapped around an img.",
    "img çevresindeki kaynak seçimi.",
    "picture needs an img fallback. Alternative text stays on img; remote sources are blocked here.",
    "picture img alternatifi gerektirir. Alt metni img üzerinde kalır; uzak kaynaklar burada engellenir.",
    example('<img src="sample.jpg" alt="A garden path">'),
    example(
      '<picture><source media="(min-width:600px)" srcset="wide.jpg"><img src="small.jpg" alt="A garden path"></picture>',
    ),
  ),
];
export const cssComparisons: WebComparison[] = [
  pair(
    "margin vs padding",
    "margin",
    "padding",
    "Space outside the border.",
    "Kenarlığın dışındaki boşluk.",
    "Space inside the border.",
    "Kenarlığın içindeki boşluk.",
    "Background fills padding but not margin. Some vertical block margins collapse.",
    "Arka plan padding’i kaplar, margin’i kaplamaz. Bazı dikey blok boşlukları birleşir.",
    example(
      '<div class="card">Outer space</div>',
      ".card { margin: 2rem; border: 1px solid; }",
    ),
    example(
      '<div class="card">Inner space</div>',
      ".card { padding: 2rem; border: 1px solid; }",
    ),
  ),
  pair(
    "Flexbox vs Grid",
    "Flexbox",
    "Grid",
    "One main axis, with independent wrapped lines.",
    "Tek ana eksen ve bağımsız sarılan satırlar.",
    "Shared two-dimensional tracks.",
    "Ortak iki boyutlu izler.",
    "Use flex for a row or column; use grid when rows and columns need shared alignment.",
    "Satır veya sütun için flex; satır ve sütunlar ortak hiza gerektiriyorsa grid kullanın.",
    example(
      '<div class="cards"><span>One</span><span>Two</span></div>',
      ".cards { display:flex; gap:1rem; }",
    ),
    example(
      '<div class="cards"><span>One</span><span>Two</span></div>',
      ".cards { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }",
    ),
  ),
  pair(
    "relative vs absolute",
    "relative",
    "absolute",
    "Keeps its original space in flow.",
    "Akıştaki özgün alanını korur.",
    "Leaves flow and uses a containing block.",
    "Akıştan çıkar ve kapsayan blok kullanır.",
    "A relative parent often anchors an absolute badge; keep important text in normal flow.",
    "Relative üst öğe çoğu zaman absolute etiketi sabitler; önemli metni normal akışta tutun.",
    example(
      '<div class="box">Offset box</div>',
      ".box { position:relative; inset-inline-start:1rem; }",
    ),
    example(
      '<div class="box">Card<span>Badge</span></div>',
      ".box { position:relative; padding:3rem; border:1px solid; } span { position:absolute; inset:0 0 auto auto; }",
    ),
  ),
  pair(
    "display:none vs visibility:hidden",
    "display: none",
    "visibility: hidden",
    "Removes the box from layout.",
    "Kutuyu yerleşimden kaldırır.",
    "Hides painting while retaining its space.",
    "Alanını korurken çizimini gizler.",
    "Both generally hide content from accessibility. Use opacity carefully if content must remain interactive.",
    "İkisi de genellikle içeriği erişilebilirlikten gizler. İçerik etkileşimli kalacaksa opacity’yi dikkatle kullanın.",
    example(
      '<p>Before</p><p class="hidden">Hidden</p><p>After</p>',
      ".hidden { display:none; }",
    ),
    example(
      '<p>Before</p><p class="hidden">Hidden</p><p>After</p>',
      ".hidden { visibility:hidden; }",
    ),
  ),
  pair(
    "em vs rem",
    "em",
    "rem",
    "Relative to local font size; in font-size, the parent.",
    "Yerel yazı boyutuna; font-size içinde üst öğeye göre.",
    "Relative to the root font size.",
    "Kök yazı boyutuna göre.",
    "Use rem for consistent scale and em for components that should scale with their own type.",
    "Tutarlı ölçek için rem; kendi yazısıyla büyüyecek bileşenlerde em kullanın.",
    example(
      '<div class="box">Local scale</div>',
      ".box { font-size:20px; padding:1em; border:1px solid; }",
    ),
    example(
      '<div class="box">Root scale</div>',
      ".box { font-size:20px; padding:1rem; border:1px solid; }",
    ),
  ),
  pair(
    "auto-fit vs auto-fill",
    "auto-fit",
    "auto-fill",
    "Collapses empty repeated tracks.",
    "Boş tekrarlanan izleri kapatır.",
    "Keeps empty repeated tracks.",
    "Boş tekrarlanan izleri korur.",
    "The difference becomes visible when the container has room for more tracks than items.",
    "Fark, kapsayıcı öğelerden daha fazla ize yer açtığında görünür.",
    example(
      '<div class="grid"><span>One</span></div>',
      ".grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(8rem,1fr)); } span { background:#dfede4; padding:1rem; }",
    ),
    example(
      '<div class="grid"><span>One</span></div>',
      ".grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(8rem,1fr)); } span { background:#dfede4; padding:1rem; }",
    ),
  ),
  pair(
    ":is() vs :where()",
    ":is()",
    ":where()",
    "Uses its strongest argument’s specificity.",
    "En güçlü argümanın özgüllüğünü kullanır.",
    "Always contributes zero specificity.",
    "Her zaman sıfır özgüllük ekler.",
    "Use :where() for easy-to-override defaults; adding an ID to :is() raises every match’s specificity.",
    "Kolay değiştirilebilir varsayılanlar için :where() kullanın; :is() içine ID eklemek her eşleşmenin özgüllüğünü yükseltir.",
    example(
      '<p class="note">Stronger selector</p>',
      ":is(.note) { color:#285943; }",
    ),
    example(
      '<p class="note">Gentle default</p>',
      ":where(.note) { color:#285943; }",
    ),
  ),
  pair(
    "transition vs animation",
    "transition",
    "animation",
    "Interpolates a change between states.",
    "Durumlar arasındaki değişimi yumuşatır.",
    "Runs a named keyframe sequence.",
    "Adlandırılmış anahtar kare dizisini çalıştırır.",
    "Use a short transition for feedback; choose keyframes for a planned sequence. Respect reduced motion.",
    "Geri bildirim için kısa geçiş; planlı dizi için anahtar kare seçin. Azaltılmış harekete uyun.",
    example(
      '<button type="button">Hover me</button>',
      "button { transition:background 150ms; } button:hover { background:#dfede4; } @media(prefers-reduced-motion:reduce) { button { transition:none; } }",
    ),
    example(
      '<p class="note">A brief entrance</p>',
      ".note { animation:enter 200ms; } @keyframes enter { from { transform:translateY(5px); } to { transform:translateY(0); } } @media(prefers-reduced-motion:reduce) { .note { animation:none; } }",
    ),
  ),
];
export type WebChallenge = {
  entry: string;
  title: Bilingual;
  task: Bilingual;
  hint: Bilingual;
  starter: WebExample;
  answer: WebExample;
  checks: {
    selector: string;
    attribute?: string;
    value?: string;
    property?: string;
    minCount?: number;
  }[];
};
export const htmlChallenges: WebChallenge[] = [
  {
    entry: "html:semantic:article",
    title: bi("Build a semantic article", "Anlamsal makale kurun"),
    task: bi(
      "Create one article with a heading, paragraph and footer attribution.",
      "Başlık, paragraf ve alt bilgi kaynak satırı olan bir article oluşturun.",
    ),
    hint: bi(
      "Use article > h2, p and footer.",
      "article > h2, p ve footer kullanın.",
    ),
    starter: example(
      "<div><span>A field note</span><div>A small observation.</div></div>",
    ),
    answer: example(
      "<article><h2>A field note</h2><p>A small observation.</p><footer>Written by Ada</footer></article>",
    ),
    checks: [
      { selector: "article > h2" },
      { selector: "article > p" },
      { selector: "article > footer" },
    ],
  },
  {
    entry: "html:forms:label",
    title: bi("Label an email form", "E-posta formunu etiketleyin"),
    task: bi(
      "Add an email input with id=email, a connected visible label, required validation and a submit button.",
      "id=email olan e-posta girdisi, bağlı görünür etiket, required doğrulaması ve gönderim düğmesi ekleyin.",
    ),
    hint: bi(
      "Connect label[for=email] and input#email.",
      "label[for=email] ve input#email öğelerini bağlayın.",
    ),
    starter: example(
      '<form><input id="email" aria-label="Email"><button>Join</button></form>',
    ),
    answer: example(
      '<form><label for="email">Email</label><input id="email" name="email" type="email" required><button type="submit">Join</button></form>',
    ),
    checks: [
      { selector: 'form label[for="email"]' },
      { selector: 'form input#email[type="email"][required]' },
      { selector: 'form button[type="submit"]' },
    ],
  },
  {
    entry: "html:semantic:section",
    title: bi("Structure a product card", "Ürün kartını yapılandırın"),
    task: bi(
      "Create an article with a heading, description and a native button. Use the CSS editor to add padding.",
      "Başlık, açıklama ve yerleşik düğme içeren article oluşturun. CSS düzenleyicisinde padding ekleyin.",
    ),
    hint: bi(
      "Use semantic HTML first; article { padding: 16px; } adds the inner space.",
      "Önce anlamsal HTML; article { padding: 16px; } iç boşluğu ekler.",
    ),
    starter: example('<div class="card">Forest notebook</div>'),
    answer: example(
      '<article><h2>Forest notebook</h2><p>Room for small ideas.</p><button type="button">Choose notebook</button></article>',
      "article { padding: 16px; border: 1px solid; }",
    ),
    checks: [
      { selector: "article h2" },
      { selector: "article p" },
      { selector: 'article button[type="button"]' },
      { selector: "article", property: "padding-top", value: "16px" },
    ],
  },
];
export const cssChallenges: WebChallenge[] = [
  {
    entry: "css:grid:place-items",
    title: bi("Center a card", "Kartı ortalayın"),
    task: bi(
      "Make .stage a grid and center .card on both axes using place-items.",
      ".stage öğesini grid yapın; .card öğesini place-items ile iki eksende ortalayın.",
    ),
    hint: bi(
      "Use display: grid and place-items: center on .stage.",
      ".stage üzerinde display: grid ve place-items: center kullanın.",
    ),
    starter: example(
      '<div class="stage"><article class="card">Centered card</article></div>',
      ".stage { min-height: 220px; border: 1px solid; } .card { padding: 1rem; background: #dfede4; }",
    ),
    answer: example(
      '<div class="stage"><article class="card">Centered card</article></div>',
      ".stage { display: grid; place-items: center; min-height: 220px; border: 1px solid; } .card { padding: 1rem; background: #dfede4; }",
    ),
    checks: [
      { selector: ".stage", property: "display", value: "grid" },
      { selector: ".stage", property: "align-items", value: "center" },
      { selector: ".stage", property: "justify-items", value: "center" },
    ],
  },
  {
    entry: "css:grid:auto-fit",
    title: bi("Build a responsive grid", "Duyarlı ızgara kurun"),
    task: bi(
      "Make .cards a grid with repeating auto-fit columns and a 16px gap. Keep every card present.",
      ".cards öğesini auto-fit sütunlu ve 16px boşluklu grid yapın. Tüm kartları koruyun.",
    ),
    hint: bi(
      "Use repeat(auto-fit, minmax(min(100%, 8rem), 1fr)). Resize the preview by resizing the page.",
      "repeat(auto-fit, minmax(min(100%, 8rem), 1fr)) kullanın. Sayfayı boyutlandırıp önizlemeyi değiştirin.",
    ),
    starter: example(
      '<div class="cards"><article>One</article><article>Two</article><article>Three</article></div>',
      "article { padding: 1rem; background: #dfede4; }",
    ),
    answer: example(
      '<div class="cards"><article>One</article><article>Two</article><article>Three</article></div>',
      ".cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr)); gap: 16px; } article { padding: 1rem; background: #dfede4; }",
    ),
    checks: [
      { selector: ".cards", property: "display", value: "grid" },
      { selector: ".cards", property: "column-gap", value: "16px" },
      { selector: ".cards > article", minCount: 3 },
    ],
  },
  {
    entry: "css:flex:justify-content",
    title: bi("Lay out navigation", "Gezinmeyi yerleştirin"),
    task: bi(
      "Use Flexbox to distribute the three navigation links with space-between.",
      "Üç gezinme bağlantısını Flexbox ve space-between ile dağıtın.",
    ),
    hint: bi(
      "Apply display:flex and justify-content:space-between to nav.",
      "nav üzerinde display:flex ve justify-content:space-between kullanın.",
    ),
    starter: example(
      '<nav aria-label="Topics"><a href="#one">HTML</a><a href="#two">CSS</a><a href="#three">Practice</a></nav>',
    ),
    answer: example(
      '<nav aria-label="Topics"><a href="#one">HTML</a><a href="#two">CSS</a><a href="#three">Practice</a></nav>',
      "nav { display: flex; justify-content: space-between; gap: 1rem; }",
    ),
    checks: [
      { selector: "nav", property: "display", value: "flex" },
      { selector: "nav", property: "justify-content", value: "space-between" },
      { selector: "nav > a", minCount: 3 },
    ],
  },
  {
    entry: "css:box:box-sizing",
    title: bi(
      "Keep a box exactly 200px wide",
      "Kutuyu tam 200px genişlikte tutun",
    ),
    task: bi(
      "Give .card a width of 200px, padding of 20px, a border of 5px and border-box sizing.",
      ".card için 200px genişlik, 20px padding, 5px border ve border-box boyutlandırma verin.",
    ),
    hint: bi(
      "border-box includes padding and border in the requested width.",
      "border-box padding ve border’ı istenen genişliğe dahil eder.",
    ),
    starter: example('<div class="card">Predictable size</div>'),
    answer: example(
      '<div class="card">Predictable size</div>',
      ".card { box-sizing: border-box; width: 200px; padding: 20px; border: 5px solid #285943; }",
    ),
    checks: [
      { selector: ".card", property: "box-sizing", value: "border-box" },
      { selector: ".card", property: "width", value: "200px" },
      { selector: ".card", property: "padding-top", value: "20px" },
      { selector: ".card", property: "border-top-width", value: "5px" },
    ],
  },
];

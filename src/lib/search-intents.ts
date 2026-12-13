import type { Locale } from "./i18n";
import type { Technology } from "./technologies";

export interface TopicIntent {
  id: string;
  en: string[];
  tr: string[];
}

export interface ExploreSuggestion {
  id: string;
  en: string;
  tr: string;
  de?: string;
  fr?: string;
  es?: string;
}

/**
 * Curated bilingual task intents & synonyms across all 6 technologies.
 * Every topic ID corresponds to a canonical topic in `src/curriculum/indexes/*.json`.
 */
export const TECHNOLOGY_INTENTS: Record<Technology, TopicIntent[]> = {
  python: [
    {
      id: "list-append",
      en: ["add item to list", "append to list", "push item", "add to end"],
      tr: ["listeye eleman ekle", "listeye ekle", "sona eleman ekle", "sona ekle"],
    },
    {
      id: "list-extend",
      en: ["add multiple items", "merge lists", "concat list"],
      tr: ["listeye birden cok eleman ekle", "listeleri birlestir", "coklu ekle"],
    },
    {
      id: "list-insert",
      en: ["insert at index", "add at position"],
      tr: ["araya eleman ekle", "indekse ekle", "basa ekle"],
    },
    {
      id: "list-pop",
      en: ["remove last item", "pop from list", "take last element"],
      tr: ["son elemani sil", "son elemani cikar", "indeksten sil"],
    },
    {
      id: "list-remove",
      en: ["remove value from list", "delete item"],
      tr: ["listeden eleman sil", "deger sil", "eleman kaldir"],
    },
    {
      id: "list-sort",
      en: ["sort list", "order list", "ascending sort"],
      tr: ["listeyi sirala", "sirala", "kucukten buyuge sirala"],
    },
    {
      id: "list-reverse",
      en: ["reverse list", "flip order"],
      tr: ["ters cevir", "listeyi ters cevir", "tersten sirala"],
    },
    {
      id: "dict-get",
      en: ["dictionary safe access", "safe lookup", "get with default"],
      tr: ["sozlukten guvenli deger al", "sozluk guvenli erisim", "varsayilan deger"],
    },
    {
      id: "str-split",
      en: ["split text", "split string", "break into words"],
      tr: ["metni parcalara ayir", "metni bol", "kelimelere ayir"],
    },
    {
      id: "str-join",
      en: ["join list into string", "combine strings"],
      tr: ["metin birlestir", "listeyi metne cevir", "birlestir"],
    },
    {
      id: "str-strip",
      en: ["trim whitespace", "remove spaces"],
      tr: ["bosluklari temizle", "metni kirp", "kenar bosluklarini sil"],
    },
    {
      id: "str-replace",
      en: ["replace text", "substitute substring"],
      tr: ["metin degistir", "kelime degistir"],
    },
    {
      id: "str-upper",
      en: ["uppercase text", "capitalize all"],
      tr: ["buyuk harf", "buyuk harfe cevir"],
    },
    {
      id: "str-lower",
      en: ["lowercase text"],
      tr: ["kucuk harf", "kucuk harfe cevir"],
    },
    {
      id: "set-discard",
      en: ["remove item without error", "safe remove set"],
      tr: ["hata vermeden eleman sil", "kumeden guvenli sil"],
    },
    {
      id: "str-find",
      en: ["search text without error", "find substring"],
      tr: ["metinde hata vermeden ara", "alt metin ara"],
    },
    {
      id: "python:loops:for-range",
      en: ["for loop", "loop", "repeat with range"],
      tr: ["dongu", "for dongusu", "tekrarla"],
    },
    {
      id: "python:loops:while",
      en: ["while loop", "conditional loop"],
      tr: ["while dongusu", "kosullu dongu"],
    },
    {
      id: "python:conditions:conditions",
      en: ["if else", "branching", "conditional"],
      tr: ["kosul", "if else", "karar yapisi"],
    },
    {
      id: "python:exceptions:handling",
      en: ["try except", "catch error", "handle exception"],
      tr: ["hata yakala", "istisna yonetimi", "try except"],
    },
    {
      id: "python:foundations:variables",
      en: ["variables", "assign value"],
      tr: ["degisken", "degisken tanimla"],
    },
    {
      id: "python:functions:defining",
      en: ["define function", "def function", "return value"],
      tr: ["fonksiyon tanimla", "fonksiyon olustur"],
    },
    {
      id: "python:io:input",
      en: ["user input", "read console"],
      tr: ["kullanici girdisi", "girdi al", "klavyeden oku"],
    },
  ],
  cpp: [
    {
      id: "cpp:vector:push_back",
      en: ["add item to vector", "append to list", "add element", "push item"],
      tr: ["vektore eleman ekle", "vektore ekle", "listeye ekle", "listeye eleman ekle", "sona ekle"],
    },
    {
      id: "cpp:vector:pop_back",
      en: ["remove last element", "pop vector"],
      tr: ["son elemani sil", "vektorden sil"],
    },
    {
      id: "cpp:vector:operator-subscript",
      en: ["operator[]", "subscript", "index element"],
      tr: ["operator[]", "indeks erisimi", "elemana eris"],
    },
    {
      id: "cpp:vector:at",
      en: ["bounds checked access", "safe index"],
      tr: ["guvenli indeks erisimi", "sinir kontrollu erisim"],
    },
    {
      id: "cpp:vector:erase",
      en: ["remove element", "delete from vector"],
      tr: ["eleman sil", "vektorden eleman kaldir"],
    },
    {
      id: "cpp:algorithms:sort",
      en: ["sort vector", "sort array", "order elements"],
      tr: ["vektoru sirala", "sirala", "dizi sirala", "listeyi sirala"],
    },
    {
      id: "cpp:algorithms:reverse",
      en: ["reverse vector", "reverse order", "flip sequence"],
      tr: ["ters cevir", "vektoru ters cevir", "diziyi ters cevir"],
    },
    {
      id: "cpp:algorithms:find",
      en: ["find element", "search vector"],
      tr: ["eleman ara", "vektorde bul"],
    },
    {
      id: "cpp:algorithms:remove_if",
      en: ["filter vector", "remove matching"],
      tr: ["filtrele", "kosullu sil"],
    },
    {
      id: "cpp:algorithms:transform",
      en: ["map vector", "transform elements"],
      tr: ["donustur", "her elemani degistir"],
    },
    {
      id: "cpp:io:cin-numbers",
      en: ["cin", "read input", "user input", "stdin"],
      tr: ["cin", "kullanici girdisi", "girdi oku", "sayi oku"],
    },
    {
      id: "cpp:io:cout-values",
      en: ["cout", "print output", "console output"],
      tr: ["cout", "ekrana yazdir", "cikti yaz"],
    },
    {
      id: "cpp:control:for-loops",
      en: ["for loop", "loop"],
      tr: ["dongu", "for dongusu"],
    },
    {
      id: "cpp:control:while-loops",
      en: ["while loop"],
      tr: ["while dongusu"],
    },
    {
      id: "cpp:control:conditions",
      en: ["if else", "condition"],
      tr: ["kosul", "if else"],
    },
    {
      id: "cpp:errors:exceptions",
      en: ["try catch", "throw error", "catch exception"],
      tr: ["hata yakala", "istisna", "try catch"],
    },
    {
      id: "cpp:memory:pointers",
      en: ["pointer", "memory address", "nullptr"],
      tr: ["isaretci", "pointer", "bellek adresi"],
    },
    {
      id: "cpp:memory:unique-pointers",
      en: ["smart pointer", "unique_ptr", "ownership"],
      tr: ["akilli isaretci", "sahiplik", "unique ptr"],
    },
    {
      id: "cpp:map:find",
      en: ["map lookup", "dictionary search"],
      tr: ["sozluk ara", "anahtar bul"],
    },
    {
      id: "cpp:string:substr",
      en: ["substring", "slice string"],
      tr: ["alt metin", "metin kes", "metin dilimle"],
    },
    {
      id: "cpp:string:append",
      en: ["append string", "concat string"],
      tr: ["metin ekle", "metin birlestir"],
    },
  ],
  javascript: [
    {
      id: "javascript:array:push",
      en: ["add item to array", "append array", "add element to end"],
      tr: ["diziye ekle", "diziye eleman ekle", "listeye ekle", "sona ekle"],
    },
    {
      id: "javascript:array:map",
      en: ["transform array", "convert each item"],
      tr: ["diziyi donustur", "her elemani degistir", "donustur"],
    },
    {
      id: "javascript:array:filter",
      en: ["filter array", "keep matching items"],
      tr: ["filtrele", "diziyi filtrele", "suz", "kosullu sec"],
    },
    {
      id: "javascript:array:reduce",
      en: ["sum array", "aggregate", "accumulate"],
      tr: ["toplam hesapla", "biriktir", "indirge"],
    },
    {
      id: "javascript:array:forEach",
      en: ["for each", "iterate array", "loop array"],
      tr: ["for each", "dizide dongu", "her eleman icin"],
    },
    {
      id: "javascript:array:sort",
      en: ["sort array", "order numbers"],
      tr: ["sirala", "dizi sirala", "diziyi sirala"],
    },
    {
      id: "javascript:array:immutable-array-updates",
      en: ["reverse array", "toReversed", "toSorted", "immutable copy"],
      tr: ["ters cevir", "diziyi ters cevir", "degistirmeden kopyala"],
    },
    {
      id: "javascript:array:splice",
      en: ["remove from array", "delete element", "insert middle"],
      tr: ["diziden sil", "eleman sil", "araya ekle"],
    },
    {
      id: "javascript:array:slice",
      en: ["slice array", "copy range"],
      tr: ["dilimle", "aralik kopyala"],
    },
    {
      id: "javascript:array:find",
      en: ["find item", "first matching element"],
      tr: ["eleman bul", "ilk eslesen"],
    },
    {
      id: "javascript:array:includes",
      en: ["contains item", "check membership"],
      tr: ["icerir mi", "eleman var mi"],
    },
    {
      id: "javascript:string:split",
      en: ["split string", "split text"],
      tr: ["metni bol", "metni parcalara ayir"],
    },
    {
      id: "javascript:string:trim",
      en: ["trim spaces", "remove whitespace"],
      tr: ["bosluklari temizle", "metni kirp"],
    },
    {
      id: "javascript:string:replaceAll",
      en: ["replace all text", "replace substring"],
      tr: ["metin degistir", "tumunu degistir"],
    },
    {
      id: "javascript:object:entries",
      en: ["object entries", "key value pairs", "loop object"],
      tr: ["nesne anahtar deger", "obje dongu"],
    },
    {
      id: "javascript:control:for-loops",
      en: ["for loop", "loop"],
      tr: ["dongu", "for dongusu"],
    },
    {
      id: "javascript:errors:errors-and-throw",
      en: ["try catch", "catch error", "handle error"],
      tr: ["hata yakala", "try catch"],
    },
    {
      id: "javascript:promise:async-await",
      en: ["async await", "wait promise"],
      tr: ["asenkron", "async await", "bekle"],
    },
    {
      id: "javascript:functions:function-expressions-and-arrows",
      en: ["arrow function", "lambda"],
      tr: ["ok fonksiyonu", "arrow function"],
    },
    {
      id: "javascript:foundations:let-const",
      en: ["variable", "let const"],
      tr: ["degisken", "let const"],
    },
  ],
  csharp: [
    {
      id: "csharp:list:Add",
      en: ["add item to list", "append list", "push item"],
      tr: ["listeye ekle", "listeye eleman ekle", "sona ekle"],
    },
    {
      id: "csharp:list:AddRange",
      en: ["add multiple items", "append sequence"],
      tr: ["birden cok eleman ekle", "liste birlestir"],
    },
    {
      id: "csharp:list:Remove",
      en: ["remove from list", "delete item"],
      tr: ["listeden sil", "eleman sil"],
    },
    {
      id: "csharp:list:Sort",
      en: ["sort list", "order list"],
      tr: ["listeyi sirala", "sirala"],
    },
    {
      id: "csharp:array:Sort",
      en: ["sort array"],
      tr: ["dizi sirala", "diziyi sirala"],
    },
    {
      id: "csharp:array:Reverse",
      en: ["reverse array", "reverse order"],
      tr: ["ters cevir", "diziyi ters cevir", "listeyi ters cevir"],
    },
    {
      id: "csharp:linq:Where",
      en: ["filter list", "linq filter"],
      tr: ["filtrele", "suz", "linq filtre"],
    },
    {
      id: "csharp:linq:Select",
      en: ["map list", "project linq", "transform"],
      tr: ["donustur", "linq sec", "projeksiyon"],
    },
    {
      id: "csharp:linq:OrderBy",
      en: ["sort linq", "order sequence"],
      tr: ["linq sirala", "artan sirala"],
    },
    {
      id: "csharp:dictionary:TryGetValue",
      en: ["safe dictionary lookup", "get value safely"],
      tr: ["sozlukten guvenli deger al", "sozluk guvenli arama"],
    },
    {
      id: "csharp:string:Split",
      en: ["split string", "split text"],
      tr: ["metni bol", "metni parcalara ayir"],
    },
    {
      id: "csharp:string:Contains",
      en: ["string contains", "search text"],
      tr: ["metin icerir mi", "alt metin ara"],
    },
    {
      id: "csharp:parse:TryParse",
      en: ["convert string to int", "safe parse number"],
      tr: ["sayiya cevir", "guvenli donustur", "metni sayiya cevir"],
    },
    {
      id: "csharp:control:for-loops",
      en: ["for loop", "loop"],
      tr: ["dongu", "for dongusu"],
    },
    {
      id: "csharp:errors:exceptions-and-validation",
      en: ["try catch", "catch exception", "handle error"],
      tr: ["hata yakala", "istisna", "try catch"],
    },
    {
      id: "csharp:async:task-and-await",
      en: ["async await", "task"],
      tr: ["asenkron", "async await"],
    },
  ],
  html: [
    {
      id: "html:forms:button",
      en: ["button", "clickable button", "action button"],
      tr: ["buton", "dugme", "tiklanabilir dugme"],
    },
    {
      id: "html:forms:form",
      en: ["form", "create form", "submit form"],
      tr: ["form", "form olustur", "kullanici formu"],
    },
    {
      id: "html:forms:input",
      en: ["input", "text field", "form input"],
      tr: ["giris alani", "metin kutusu", "input"],
    },
    {
      id: "html:media:a",
      en: ["anchor link", "hyperlink", "add link"],
      tr: ["baglanti", "link ekle", "link ver"],
    },
    {
      id: "html:document:link",
      en: ["link stylesheet", "load css"],
      tr: ["css bagla", "stil dosyasi bagla"],
    },
    {
      id: "html:media:img",
      en: ["image", "picture", "photo"],
      tr: ["resim", "gorsel", "resim ekle", "fotograf"],
    },
    {
      id: "html:tables:table",
      en: ["table", "data table"],
      tr: ["tablo", "tablo olustur"],
    },
    {
      id: "html:text:h1",
      en: ["heading", "main title"],
      tr: ["baslik", "ana baslik"],
    },
    {
      id: "html:lists:ul",
      en: ["unordered list", "bullet list"],
      tr: ["liste", "sirasiz liste", "madde isaretli liste"],
    },
    {
      id: "html:semantic:nav",
      en: ["navigation", "navbar", "menu"],
      tr: ["menu", "gezinme cubugu", "navigasyon"],
    },
    {
      id: "html:interactive:dialog",
      en: ["modal", "popup dialog"],
      tr: ["modal", "acilir pencere"],
    },
    {
      id: "html:semantic:generic-containers",
      en: ["div", "span", "container"],
      tr: ["div", "span", "kapsayici", "kutu"],
    },
  ],
  css: [
    {
      id: "css:flex:flexbox",
      en: ["flexbox", "flex layout", "row layout"],
      tr: ["flexbox", "esnek yerlesim", "yan yana diz"],
    },
    {
      id: "css:flex:justify-content",
      en: ["center horizontally", "horizontal align", "space between"],
      tr: ["ortalama", "merkezle", "yatay ortalama", "yatay hizala"],
    },
    {
      id: "css:flex:align-items",
      en: ["center vertically", "vertical align"],
      tr: ["dikey ortalama", "dikey hizala", "merkezle"],
    },
    {
      id: "css:grid:place-items",
      en: ["center element", "center both axes"],
      tr: ["tam ortala", "ortalama", "merkezle"],
    },
    {
      id: "css:grid:grid",
      en: ["css grid", "grid layout", "columns"],
      tr: ["izgara", "grid duzeni", "sutun yerlesimi"],
    },
    {
      id: "css:box:padding",
      en: ["inner spacing", "padding"],
      tr: ["ic bosluk", "kenar boslugu"],
    },
    {
      id: "css:box:margin",
      en: ["outer spacing", "margin"],
      tr: ["dis bosluk", "kenar boslugu"],
    },
    {
      id: "css:visual:box-shadow",
      en: ["shadow", "drop shadow"],
      tr: ["golge", "kutu golgesi"],
    },
    {
      id: "css:visual:border-radius",
      en: ["rounded corners", "circle"],
      tr: ["yuvarlak kose", "kose yuvarlatma"],
    },
    {
      id: "css:responsive:at-media",
      en: ["@media", "media query", "responsive design", "mobile breakpoint"],
      tr: ["@media", "medya sorgusu", "mobil uyumlu", "duyarli tasarim"],
    },
    {
      id: "css:selectors:interactive-selectors",
      en: [":hover", ":focus", ":focus-visible", "hover effect", "hover state"],
      tr: [":hover", ":focus", "uzerine gelince", "hover efekti"],
    },
    {
      id: "css:motion:transition",
      en: ["transition", "smooth hover"],
      tr: ["gecis", "yumusak gecis"],
    },
    {
      id: "css:motion:animation",
      en: ["animation", "keyframes"],
      tr: ["animasyon", "hareket"],
    },
    {
      id: "css:colors:background",
      en: ["background color", "bg color"],
      tr: ["arka plan rengi", "arkaplan", "renk"],
    },
  ],
};

const intentIndex = new Map<string, { en: string[]; tr: string[] }>();
for (const list of Object.values(TECHNOLOGY_INTENTS)) {
  for (const item of list) {
    intentIndex.set(item.id, { en: item.en, tr: item.tr });
  }
}

export function getCuratedIntents(topicId: string): { en: string[]; tr: string[] } | undefined {
  return intentIndex.get(topicId);
}

/** Curated starter search suggestions shown on Explore, HomeSearch, and empty states. */
export const EXPLORE_SUGGESTIONS: Record<Technology, ExploreSuggestion[]> = {
  python: [
    {
      id: "list-append",
      en: "add item to list",
      tr: "listeye eleman ekle",
      de: "Element zur Liste hinzufügen",
      fr: "ajouter un élément à une liste",
      es: "añadir un elemento a una lista",
    },
    {
      id: "dict-get",
      en: "dictionary safe access",
      tr: "sözlükten güvenli değer al",
      de: "sicher aus Dictionary lesen",
      fr: "accès sûr à un dictionnaire",
      es: "acceso seguro a diccionario",
    },
    {
      id: "str-split",
      en: "split text",
      tr: "metni parçalara ayır",
      de: "Text aufteilen",
      fr: "découper du texte",
      es: "dividir texto",
    },
    {
      id: "list-sort",
      en: "sort list",
      tr: "listeyi sırala",
      de: "Liste sortieren",
      fr: "trier une liste",
      es: "ordenar lista",
    },
  ],
  cpp: [
    { id: "cpp:vector:push_back", en: "add item to vector", tr: "vektöre eleman ekle" },
    { id: "cpp:algorithms:sort", en: "sort vector", tr: "vektörü sırala" },
    { id: "cpp:io:cin-numbers", en: "cin", tr: "kullanıcı girdisi" },
    { id: "cpp:memory:unique-pointers", en: "ownership", tr: "sahiplik" },
  ],
  javascript: [
    { id: "javascript:array:map", en: "transform array", tr: "diziyi dönüştür" },
    { id: "javascript:array:filter", en: "filter array", tr: "diziyi filtrele" },
    { id: "javascript:object:entries", en: "object entries", tr: "nesne anahtar değer" },
    { id: "javascript:promise:async-await", en: "async await", tr: "asenkron" },
  ],
  csharp: [
    { id: "csharp:list:Add", en: "add item to list", tr: "listeye ekle" },
    { id: "csharp:linq:Where", en: "filter list", tr: "filtrele" },
    { id: "csharp:dictionary:TryGetValue", en: "safe dictionary lookup", tr: "sözlük güvenli arama" },
    { id: "csharp:string:Split", en: "split string", tr: "metni böl" },
  ],
  html: [
    { id: "html:forms:button", en: "<button>", tr: "buton" },
    { id: "html:forms:form", en: "form", tr: "form oluştur" },
    { id: "html:media:img", en: "image", tr: "resim ekle" },
    { id: "html:tables:table", en: "table", tr: "tablo" },
  ],
  css: [
    { id: "css:flex:flexbox", en: "display: flex", tr: "esnek yerleşim" },
    { id: "css:grid:place-items", en: "center element", tr: "ortalama" },
    { id: "css:responsive:at-media", en: "@media", tr: "mobil uyumlu" },
    { id: "css:selectors:interactive-selectors", en: ":hover", tr: ":hover" },
  ],
};

export function suggestionLabel(suggestion: ExploreSuggestion, locale: Locale): string {
  if (locale === "tr") return suggestion.tr;
  if (locale === "de" && suggestion.de) return suggestion.de;
  if (locale === "fr" && suggestion.fr) return suggestion.fr;
  if (locale === "es" && suggestion.es) return suggestion.es;
  return suggestion.en;
}

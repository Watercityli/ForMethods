import type { Locale } from "./i18n";
import type { Technology } from "./technologies";

export interface SearchUiCopy {
  // Explorer modes & filters
  modeLabel: string;
  modeAll: string;
  modeLessons: string;
  modeReference: string;
  modeSaved: string;
  mutabilityLabel: string;
  mutabilityAll: string;
  mutabilityMutates: string;
  mutabilityPure: string;
  categoriesLabel: string;
  showAllCategories: string;
  showCompactCategories: string;
  recentSearches: string;
  clearRecent: string;
  removeRecent: string;
  didYouMean: string;
  searchAllTechnologies: string;
  copySignature: string;
  copySnippet: string;
  saveTopic: string;
  unsaveTopic: string;
  lessonBadge: string;
  methodBadge: string;
  apiBadge: string;
  elementBadge: string;
  propertyBadge: string;
  fuzzyMatch: string;

  // Command palette
  scopeLabel: string;
  scopeCurrent: string;
  scopeAll: string;
  groupReference: string;
  groupLessons: string;
  groupNavigate: string;
  groupTechnologies: string;
  groupRecent: string;
  groupRecentlyViewed: string;
  palettePlaceholderAll: string;
  paletteTabScope: string;
  showingOf: (shown: number, total: number) => string;
  searching: string;

  // Home IA & Beginner Hub
  hubEyebrow: string;
  hubHeading: string;
  hubAriaLabel: string;
  startFromZero: string;
  searchMethodsCta: string;
  viewRoadmap: string;
  resumeBanner: (techLabel: string) => string;
  resumeBannerAction: (techLabel: string) => string;
  dismiss: string;
  homeSearchSeeAll: (count: number) => string;
  homeSearchResultsLabel: string;
  homeSearchHint: string;
  categoryTrackLabel: string;
  categoryTrackAll: string;
  categoryTrackFoundations: string;
  categoryTrackReference: string;
  foundationsBadge: string;
  referenceBadge: string;
  technologiesCount: string;
  homeCaptionUiLanguages: string;

  // Nav & Detail polish
  builtBy: string;
  buyMeACoffee: string;
  buyMeACoffeeAria: string;
  breadcrumbLabel: string;
  headerFileLabel: string;
  tryCompare: string;
  compareRunIntro: string;
  techPurpose: Record<Technology, string>;
}

const copyByLocale: Record<Locale, SearchUiCopy> = {
  en: {
    modeLabel: "Filter by content type",
    modeAll: "All",
    modeLessons: "Lessons",
    modeReference: "Methods & APIs",
    modeSaved: "Saved",
    mutabilityLabel: "Object behavior",
    mutabilityAll: "Any behavior",
    mutabilityMutates: "Mutates in place",
    mutabilityPure: "No mutation",
    categoriesLabel: "Categories",
    showAllCategories: "All categories",
    showCompactCategories: "Compact rail",
    recentSearches: "Recent searches",
    clearRecent: "Clear",
    removeRecent: "Remove recent search",
    didYouMean: "Did you mean",
    searchAllTechnologies: "Search all 6 technologies",
    copySignature: "Copy signature",
    copySnippet: "Copy syntax",
    saveTopic: "Save",
    unsaveTopic: "Remove saved",
    lessonBadge: "Lesson",
    methodBadge: "Method",
    apiBadge: "API",
    elementBadge: "Element",
    propertyBadge: "CSS",
    fuzzyMatch: "Close match",

    scopeLabel: "Search scope",
    scopeCurrent: "Current",
    scopeAll: "All 6 technologies",
    groupReference: "Methods & APIs",
    groupLessons: "Step-by-step lessons",
    groupNavigate: "Quick navigation",
    groupTechnologies: "Switch technology",
    groupRecent: "Recent searches",
    groupRecentlyViewed: "Recently viewed",
    palettePlaceholderAll: "Search across Python, JS, C++, C#, HTML & CSS…",
    paletteTabScope: "Tab scope",
    showingOf: (shown, total) =>
      shown < total ? `Showing ${shown} of ${total}` : `${total}`,
    searching: "Updating results…",

    hubEyebrow: "6 technologies · one consistent workflow",
    hubHeading: "Choose a language to learn or search",
    hubAriaLabel: "Technologies",
    startFromZero: "Start from zero",
    searchMethodsCta: "Search methods & APIs",
    viewRoadmap: "Learning path",
    resumeBanner: (techLabel) => `You were exploring ${techLabel} recently.`,
    resumeBannerAction: (techLabel) => `Resume ${techLabel}`,
    dismiss: "Dismiss",
    homeSearchSeeAll: (count) => `See all ${count} results`,
    homeSearchResultsLabel: "Instant search suggestions",
    homeSearchHint: "Try a task or method name",
    categoryTrackLabel: "Browse topics by track",
    categoryTrackAll: "All topics",
    categoryTrackFoundations: "Step-by-step basics",
    categoryTrackReference: "Method & API reference",
    foundationsBadge: "Course",
    referenceBadge: "Reference",
    technologiesCount: "6 technologies",
    homeCaptionUiLanguages: "5 UI languages",

    builtBy: "Built by",
    buyMeACoffee: "Buy me a coffee",
    buyMeACoffeeAria: "Buy me a coffee on Patreon (opens in a new tab)",
    breadcrumbLabel: "Breadcrumbs",
    headerFileLabel: "Header",
    tryCompare: "Run both side by side",
    compareRunIntro: "Compare live output",
    techPurpose: {
      python: "Readable code, data & automation",
      javascript: "Interactive web & modern apps",
      cpp: "Systems, STL & high performance",
      csharp: ".NET apps, LINQ & strong types",
      html: "Semantic web page structure",
      css: "Responsive layout & visual design",
    },
  },
  tr: {
    modeLabel: "İçerik türüne göre filtrele",
    modeAll: "Tümü",
    modeLessons: "Dersler",
    modeReference: "Metot & API",
    modeSaved: "Kaydedilenler",
    mutabilityLabel: "Nesneye etkisi",
    mutabilityAll: "Tüm davranışlar",
    mutabilityMutates: "Yerinde değiştirir",
    mutabilityPure: "Özgünü korur",
    categoriesLabel: "Kategoriler",
    showAllCategories: "Tüm kategoriler",
    showCompactCategories: "Tek satır görünüm",
    recentSearches: "Son aramalar",
    clearRecent: "Temizle",
    removeRecent: "Son aramayı kaldır",
    didYouMean: "Bunu mu demek istediniz?",
    searchAllTechnologies: "6 teknolojide birden ara",
    copySignature: "İmzayı kopyala",
    copySnippet: "Söz dizimini kopyala",
    saveTopic: "Kaydet",
    unsaveTopic: "Kaydedilenlerden kaldır",
    lessonBadge: "Ders",
    methodBadge: "Metot",
    apiBadge: "API",
    elementBadge: "Öğe",
    propertyBadge: "CSS",
    fuzzyMatch: "Yakın eşleşme",

    scopeLabel: "Arama kapsamı",
    scopeCurrent: "Aktif dil",
    scopeAll: "6 teknolojinin tümü",
    groupReference: "Metotlar ve API’ler",
    groupLessons: "Sıfırdan dersler",
    groupNavigate: "Hızlı gezinme",
    groupTechnologies: "Teknoloji değiştir",
    groupRecent: "Son aramalar",
    groupRecentlyViewed: "Son görüntülenenler",
    palettePlaceholderAll: "Python, JS, C++, C#, HTML ve CSS içinde ara…",
    paletteTabScope: "Tab kapsam",
    showingOf: (shown, total) =>
      shown < total ? `${total} sonuçtan ${shown} tanesi` : `${total}`,
    searching: "Sonuçlar güncelleniyor…",

    hubEyebrow: "6 teknoloji · tek düzenli deneyim",
    hubHeading: "Öğrenmek veya aramak için bir teknoloji seçin",
    hubAriaLabel: "Teknolojiler",
    startFromZero: "Sıfırdan başla",
    searchMethodsCta: "Metot ve API ara",
    viewRoadmap: "Öğrenme yolu",
    resumeBanner: (techLabel) => `En son ${techLabel} üzerinde çalışıyordunuz.`,
    resumeBannerAction: (techLabel) => `${techLabel} ile devam et`,
    dismiss: "Kapat",
    homeSearchSeeAll: (count) => `Tüm ${count} sonucu gör`,
    homeSearchResultsLabel: "Anlık arama önerileri",
    homeSearchHint: "Bir görev veya metot adı yazın",
    categoryTrackLabel: "Konuları bölüme göre süz",
    categoryTrackAll: "Tüm konular",
    categoryTrackFoundations: "Adım adım temeller",
    categoryTrackReference: "Metot & API referansı",
    foundationsBadge: "Kurs",
    referenceBadge: "Referans",
    technologiesCount: "6 teknoloji",
    homeCaptionUiLanguages: "5 arayüz dili",

    builtBy: "Geliştiren:",
    buyMeACoffee: "Bana bir kahve ısmarla",
    buyMeACoffeeAria: "Patreon üzerinden bana bir kahve ısmarla (yeni sekmede açılır)",
    breadcrumbLabel: "Sayfa yolu",
    headerFileLabel: "Başlık dosyası (Header)",
    tryCompare: "İki örneği birlikte çalıştır",
    compareRunIntro: "Canlı çıktıyı karşılaştır",
    techPurpose: {
      python: "Okunaklı kod, veri ve otomasyon",
      javascript: "Etkileşimli web ve uygulamalar",
      cpp: "Sistem programlama, STL ve hız",
      csharp: ".NET uygulamaları, LINQ ve tür güvenliği",
      html: "Anlamsal web sayfası yapısı",
      css: "Duyarlı yerleşim ve görsel tasarım",
    },
  },
  de: {
    modeLabel: "Nach Inhaltstyp filtern",
    modeAll: "Alle",
    modeLessons: "Lektionen",
    modeReference: "Methoden & APIs",
    modeSaved: "Gespeichert",
    mutabilityLabel: "Objektverhalten",
    mutabilityAll: "Jedes Verhalten",
    mutabilityMutates: "Ändert Original",
    mutabilityPure: "Unveränderlich",
    categoriesLabel: "Kategorien",
    showAllCategories: "Alle Kategorien",
    showCompactCategories: "Kompakte Leiste",
    recentSearches: "Letzte Suchen",
    clearRecent: "Löschen",
    removeRecent: "Suchbegriff entfernen",
    didYouMean: "Meintest du",
    searchAllTechnologies: "In allen 6 Technologien suchen",
    copySignature: "Signatur kopieren",
    copySnippet: "Syntax kopieren",
    saveTopic: "Speichern",
    unsaveTopic: "Gespeichertes entfernen",
    lessonBadge: "Lektion",
    methodBadge: "Methode",
    apiBadge: "API",
    elementBadge: "Element",
    propertyBadge: "CSS",
    fuzzyMatch: "Ähnlicher Treffer",

    scopeLabel: "Suchbereich",
    scopeCurrent: "Aktuell",
    scopeAll: "Alle 6 Technologien",
    groupReference: "Methoden & APIs",
    groupLessons: "Schritt-für-Schritt-Lektionen",
    groupNavigate: "Schnellnavigation",
    groupTechnologies: "Technologie wechseln",
    groupRecent: "Letzte Suchen",
    groupRecentlyViewed: "Zuletzt angesehen",
    palettePlaceholderAll: "In Python, JS, C++, C#, HTML & CSS suchen…",
    paletteTabScope: "Tab Bereich",
    showingOf: (shown, total) =>
      shown < total ? `${shown} von ${total}` : `${total}`,
    searching: "Aktualisiere…",

    hubEyebrow: "6 Technologien · ein klarer Arbeitsablauf",
    hubHeading: "Wähle eine Technologie zum Lernen oder Nachschlagen",
    hubAriaLabel: "Technologien",
    startFromZero: "Bei Null starten",
    searchMethodsCta: "Methoden & APIs suchen",
    viewRoadmap: "Lernpfad",
    resumeBanner: (techLabel) => `Du hast zuletzt ${techLabel} erkundet.`,
    resumeBannerAction: (techLabel) => `Weiter mit ${techLabel}`,
    dismiss: "Schließen",
    homeSearchSeeAll: (count) => `Alle ${count} Ergebnisse anzeigen`,
    homeSearchResultsLabel: "Sofortige Suchvorschläge",
    homeSearchHint: "Aufgabe oder Methodenname eingeben",
    categoryTrackLabel: "Themen nach Bereich filtern",
    categoryTrackAll: "Alle Themen",
    categoryTrackFoundations: "Grundlagen Schritt für Schritt",
    categoryTrackReference: "Methoden- & API-Referenz",
    foundationsBadge: "Kurs",
    referenceBadge: "Referenz",
    technologiesCount: "6 Technologien",
    homeCaptionUiLanguages: "5 Oberflächensprachen",

    builtBy: "Erstellt von",
    buyMeACoffee: "Spendier mir einen Kaffee",
    buyMeACoffeeAria: "Spendier mir einen Kaffee auf Patreon (öffnet in einem neuen Tab)",
    breadcrumbLabel: "Brotkrümel",
    headerFileLabel: "Header",
    tryCompare: "Beide direkt ausführen",
    compareRunIntro: "Ausgabe direkt vergleichen",
    techPurpose: {
      python: "Lesbarer Code, Daten & Automatisierung",
      javascript: "Interaktives Web & moderne Apps",
      cpp: "Systeme, STL & hohe Leistung",
      csharp: ".NET-Apps, LINQ & starke Typen",
      html: "Semantische Webseitenstruktur",
      css: "Responsives Layout & visuelles Design",
    },
  },
  fr: {
    modeLabel: "Filtrer par type de contenu",
    modeAll: "Tout",
    modeLessons: "Leçons",
    modeReference: "Méthodes & APIs",
    modeSaved: "Enregistrés",
    mutabilityLabel: "Comportement",
    mutabilityAll: "Tous comportements",
    mutabilityMutates: "Modifie sur place",
    mutabilityPure: "Sans mutation",
    categoriesLabel: "Catégories",
    showAllCategories: "Toutes les catégories",
    showCompactCategories: "Barre compacte",
    recentSearches: "Recherches récentes",
    clearRecent: "Effacer",
    removeRecent: "Supprimer la recherche",
    didYouMean: "Vouliez-vous dire",
    searchAllTechnologies: "Chercher dans les 6 technologies",
    copySignature: "Copier la signature",
    copySnippet: "Copier la syntaxe",
    saveTopic: "Enregistrer",
    unsaveTopic: "Retirer",
    lessonBadge: "Leçon",
    methodBadge: "Méthode",
    apiBadge: "API",
    elementBadge: "Élément",
    propertyBadge: "CSS",
    fuzzyMatch: "Proche",

    scopeLabel: "Portée de recherche",
    scopeCurrent: "Actuelle",
    scopeAll: "Les 6 technologies",
    groupReference: "Méthodes & APIs",
    groupLessons: "Leçons étape par étape",
    groupNavigate: "Navigation rapide",
    groupTechnologies: "Changer de technologie",
    groupRecent: "Recherches récentes",
    groupRecentlyViewed: "Consultés récemment",
    palettePlaceholderAll: "Chercher dans Python, JS, C++, C#, HTML & CSS…",
    paletteTabScope: "Tab portée",
    showingOf: (shown, total) =>
      shown < total ? `${shown} sur ${total}` : `${total}`,
    searching: "Mise à jour…",

    hubEyebrow: "6 technologies · un parcours unifié",
    hubHeading: "Choisissez une technologie à apprendre ou explorer",
    hubAriaLabel: "Technologies",
    startFromZero: "Partir de zéro",
    searchMethodsCta: "Chercher méthodes & APIs",
    viewRoadmap: "Parcours",
    resumeBanner: (techLabel) => `Vous exploriez ${techLabel} récemment.`,
    resumeBannerAction: (techLabel) => `Reprendre ${techLabel}`,
    dismiss: "Fermer",
    homeSearchSeeAll: (count) => `Voir les ${count} résultats`,
    homeSearchResultsLabel: "Suggestions instantanées",
    homeSearchHint: "Essayez une tâche ou un nom de méthode",
    categoryTrackLabel: "Parcourir par section",
    categoryTrackAll: "Tous les sujets",
    categoryTrackFoundations: "Bases étape par étape",
    categoryTrackReference: "Référence méthodes & APIs",
    foundationsBadge: "Cours",
    referenceBadge: "Référence",
    technologiesCount: "6 technologies",
    homeCaptionUiLanguages: "5 langues d’interface",

    builtBy: "Créé par",
    buyMeACoffee: "M'offrir un café",
    buyMeACoffeeAria: "M'offrir un café sur Patreon (s'ouvre dans un nouvel onglet)",
    breadcrumbLabel: "Fil d’Ariane",
    headerFileLabel: "En-tête (Header)",
    tryCompare: "Exécuter les deux exemples",
    compareRunIntro: "Comparer la sortie en direct",
    techPurpose: {
      python: "Code lisible, données & automatisation",
      javascript: "Web interactif & applications",
      cpp: "Systèmes, STL & performance",
      csharp: "Applications .NET, LINQ & typage",
      html: "Structure sémantique des pages",
      css: "Mise en page réactive & style",
    },
  },
  es: {
    modeLabel: "Filtrar por tipo de contenido",
    modeAll: "Todo",
    modeLessons: "Lecciones",
    modeReference: "Métodos y APIs",
    modeSaved: "Guardados",
    mutabilityLabel: "Comportamiento",
    mutabilityAll: "Cualquier efecto",
    mutabilityMutates: "Modifica el original",
    mutabilityPure: "Sin mutación",
    categoriesLabel: "Categorías",
    showAllCategories: "Todas las categorías",
    showCompactCategories: "Vista compacta",
    recentSearches: "Búsquedas recientes",
    clearRecent: "Limpiar",
    removeRecent: "Quitar búsqueda reciente",
    didYouMean: "¿Quisiste decir",
    searchAllTechnologies: "Buscar en las 6 tecnologías",
    copySignature: "Copiar firma",
    copySnippet: "Copiar sintaxis",
    saveTopic: "Guardar",
    unsaveTopic: "Quitar guardado",
    lessonBadge: "Lección",
    methodBadge: "Método",
    apiBadge: "API",
    elementBadge: "Elemento",
    propertyBadge: "CSS",
    fuzzyMatch: "Coincidencia cercana",

    scopeLabel: "Alcance de búsqueda",
    scopeCurrent: "Actual",
    scopeAll: "Las 6 tecnologías",
    groupReference: "Métodos y APIs",
    groupLessons: "Lecciones paso a paso",
    groupNavigate: "Navegación rápida",
    groupTechnologies: "Cambiar tecnología",
    groupRecent: "Búsquedas recientes",
    groupRecentlyViewed: "Vistos recientemente",
    palettePlaceholderAll: "Buscar en Python, JS, C++, C#, HTML y CSS…",
    paletteTabScope: "Tab alcance",
    showingOf: (shown, total) =>
      shown < total ? `${shown} de ${total}` : `${total}`,
    searching: "Actualizando…",

    hubEyebrow: "6 tecnologías · un flujo coherente",
    hubHeading: "Elige una tecnología para aprender o consultar",
    hubAriaLabel: "Tecnologías",
    startFromZero: "Empezar desde cero",
    searchMethodsCta: "Buscar métodos y APIs",
    viewRoadmap: "Ruta de aprendizaje",
    resumeBanner: (techLabel) => `Estabas explorando ${techLabel} hace poco.`,
    resumeBannerAction: (techLabel) => `Continuar ${techLabel}`,
    dismiss: "Cerrar",
    homeSearchSeeAll: (count) => `Ver los ${count} resultados`,
    homeSearchResultsLabel: "Sugerencias instantáneas",
    homeSearchHint: "Escribe una tarea o un método",
    categoryTrackLabel: "Explorar por bloque",
    categoryTrackAll: "Todos los temas",
    categoryTrackFoundations: "Bases paso a paso",
    categoryTrackReference: "Referencia de métodos y APIs",
    foundationsBadge: "Curso",
    referenceBadge: "Referencia",
    technologiesCount: "6 tecnologías",
    homeCaptionUiLanguages: "5 idiomas de interfaz",

    builtBy: "Creado por",
    buyMeACoffee: "Invítame a un café",
    buyMeACoffeeAria: "Invítame a un café en Patreon (se abre en una nueva pestaña)",
    breadcrumbLabel: "Ruta de navegación",
    headerFileLabel: "Cabecera (Header)",
    tryCompare: "Ejecutar ambos ejemplos",
    compareRunIntro: "Comparar salida en vivo",
    techPurpose: {
      python: "Código claro, datos y automatización",
      javascript: "Web interactiva y aplicaciones",
      cpp: "Sistemas, STL y alto rendimiento",
      csharp: "Apps .NET, LINQ y tipos fuertes",
      html: "Estructura semántica de páginas",
      css: "Diseño adaptable y estilo visual",
    },
  },
};

export function searchCopy(locale: Locale): SearchUiCopy {
  return copyByLocale[locale] ?? copyByLocale.en;
}

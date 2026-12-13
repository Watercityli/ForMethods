import type { Locale } from "@/lib/i18n";
import type { CurriculumStage, Difficulty } from "./types";

export interface CurriculumCopy {
  trackLabel: string;
  coreTrack: string;
  fullTrack: string;
  coreTrackHint: string;
  fullTrackHint: string;
  welcomeBadge: string;
  welcomeTitle: string;
  welcomeBody: string;
  startLessonOne: string;
  resumeBadge: string;
  resumeTitle: string;
  resumeCta: string;
  completedBadge: string;
  completedTitle: string;
  completedBody: string;
  reviewLesson: string;
  stageLabels: Record<CurriculumStage, string>;
  stageDescriptions: Record<CurriculumStage, string>;
  difficultyLabels: Record<Difficulty, string>;
  minutesShort: string;
  lessonBadge: string;
  referenceBadge: string;
  practiceBadge: string;
  practicedBadge: string;
  learnedBadge: string;
  chapterProgress: (completed: number, total: number) => string;
  overallProgress: (completed: number, total: number, percent: number) => string;
  lessonPosition: (current: number, total: number) => string;
  resetProgress: string;
  resetConfirm: string;
  resetConfirmAction: string;
  resetCancel: string;
  sectionIdea: string;
  sectionWhy: string;
  sectionSyntax: string;
  sectionHow: string;
  sectionMistakes: string;
  sectionDeepDive: string;
  sectionExamples: string;
  sectionPractice: string;
  practicePassedTitle: string;
  practiceFailedTitle: string;
  practiceErrorTitle: string;
  practiceUnsupportedTitle: string;
  practiceExpectedLabel: string;
  practiceActualLabel: string;
  practiceNextCta: string;
  practiceMarkAndNextCta: string;
  practiceCompletedTrack: string;
  practiceAlreadyLearned: string;
  showHint: string;
  hideHint: string;
  showSolution: string;
  hideSolution: string;
  runExample: string;
  tryPractice: string;
  backToExample: string;
  lessonDone: string;
  markLessonDone: string;
}

const en: CurriculumCopy = {
  trackLabel: "Learning view",
  coreTrack: "Guided lessons",
  fullTrack: "All topics + reference",
  coreTrackHint: "Step-by-step zero-to-hero lessons without reference clutter.",
  fullTrackHint: "Includes every guided lesson and API reference entry.",
  welcomeBadge: "Start from zero",
  welcomeTitle: "Begin your step-by-step journey",
  welcomeBody: "Follow short lessons with runnable examples and automatic practice checks. Progress saves automatically in this browser.",
  startLessonOne: "Start Lesson 1",
  resumeBadge: "Continue learning",
  resumeTitle: "Pick up where you left off",
  resumeCta: "Continue lesson",
  completedBadge: "Track complete",
  completedTitle: "You finished every topic in this view",
  completedBody: "Great work! Revisit any chapter below or switch to the full reference catalog to keep practicing.",
  reviewLesson: "Review Lesson 1",
  stageLabels: {
    foundations: "Stage 1 · Foundations",
    core: "Stage 2 · Core Skills",
    mastery: "Stage 3 · Mastery & Reference",
  },
  stageDescriptions: {
    foundations: "First programs, values, types, control flow, and essential building blocks.",
    core: "Functions, collections, objects, error handling, and real-world patterns.",
    mastery: "Advanced language features, architecture, and deep API references.",
  },
  difficultyLabels: {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
  },
  minutesShort: "min",
  lessonBadge: "Lesson",
  referenceBadge: "Reference",
  practiceBadge: "Practice",
  practicedBadge: "Practiced",
  learnedBadge: "Learned",
  chapterProgress: (c, t) => `${c}/${t} done`,
  overallProgress: (c, t, p) => `${c} of ${t} completed · ${p}%`,
  lessonPosition: (cur, tot) => `Lesson ${cur} of ${tot}`,
  resetProgress: "Reset progress",
  resetConfirm: "Clear saved progress for this language?",
  resetConfirmAction: "Clear progress",
  resetCancel: "Cancel",
  sectionIdea: "The idea",
  sectionWhy: "Why it matters",
  sectionSyntax: "Key syntax",
  sectionHow: "Step-by-step walkthrough",
  sectionMistakes: "Common mistakes to avoid",
  sectionDeepDive: "More detail",
  sectionExamples: "Runnable examples",
  sectionPractice: "Hands-on practice",
  practicePassedTitle: "Practice completed!",
  practiceFailedTitle: "Requirements not met yet",
  practiceErrorTitle: "Execution error",
  practiceUnsupportedTitle: "Completion not verified",
  practiceExpectedLabel: "Expected",
  practiceActualLabel: "Your result",
  practiceNextCta: "Next lesson",
  practiceMarkAndNextCta: "Mark learned & Next lesson",
  practiceCompletedTrack: "You reached the end of this curriculum!",
  practiceAlreadyLearned: "Already marked learned",
  showHint: "Show hint",
  hideHint: "Hide hint",
  showSolution: "Show solution",
  hideSolution: "Hide solution",
  runExample: "Load example",
  tryPractice: "Open practice in editor",
  backToExample: "Return to example",
  lessonDone: "Learned",
  markLessonDone: "Mark as learned",
};

const tr: CurriculumCopy = {
  trackLabel: "Öğrenme görünümü",
  coreTrack: "Adım adım dersler",
  fullTrack: "Tüm konular + referans",
  coreTrackHint: "Referans kalabalığı olmadan sıfırdan ileri düzeye rehberli dersler.",
  fullTrackHint: "Tüm rehberli dersleri ve API başvuru maddelerini içerir.",
  welcomeBadge: "Sıfırdan başla",
  welcomeTitle: "Adım adım öğrenme yolculuğuna başla",
  welcomeBody: "Çalıştırılabilir örnekler ve otomatik alıştırma kontrolleriyle kısa dersleri izle. İlerlemen bu tarayıcıda otomatik saklanır.",
  startLessonOne: "1. Dersten Başla",
  resumeBadge: "Kaldığın yerden devam et",
  resumeTitle: "Öğrenmeye kaldığın dersten sürdür",
  resumeCta: "Derse devam et",
  completedBadge: "Parkur tamamlandı",
  completedTitle: "Bu görünümdeki tüm konuları bitirdin",
  completedBody: "Harika iş! İstediğin bölümü tekrar inceleyebilir veya tüm referans kataloğuna geçebilirsin.",
  reviewLesson: "1. Dersi tekrar incele",
  stageLabels: {
    foundations: "Aşama 1 · Temeller",
    core: "Aşama 2 · Çekirdek Beceriler",
    mastery: "Aşama 3 · İleri Düzey ve Referans",
  },
  stageDescriptions: {
    foundations: "İlk programlar, değerler, türler, kontrol akışı ve temel yapı taşları.",
    core: "Fonksiyonlar, koleksiyonlar, nesneler, hata yönetimi ve gerçek kullanım kalıpları.",
    mastery: "İleri dil özellikleri, mimari ve ayrıntılı API başvuruları.",
  },
  difficultyLabels: {
    beginner: "Başlangıç",
    intermediate: "Orta",
    advanced: "İleri",
  },
  minutesShort: "dk",
  lessonBadge: "Ders",
  referenceBadge: "Referans",
  practiceBadge: "Alıştırma",
  practicedBadge: "Çözüldü",
  learnedBadge: "Öğrenildi",
  chapterProgress: (c, t) => `${c}/${t} tamamlandı`,
  overallProgress: (c, t, p) => `${c} / ${t} konu tamamlandı · %${p}`,
  lessonPosition: (cur, tot) => `${cur}. ders / ${tot}`,
  resetProgress: "İlerlemeyi sıfırla",
  resetConfirm: "Bu dil için kayıtlı ilerleme temizlensin mi?",
  resetConfirmAction: "İlerlemeyi temizle",
  resetCancel: "Vazgeç",
  sectionIdea: "Temel fikir",
  sectionWhy: "Neden önemli?",
  sectionSyntax: "Temel sözdizimi",
  sectionHow: "Adım adım inceleme",
  sectionMistakes: "Sık yapılan hatalar",
  sectionDeepDive: "Ek ayrıntı",
  sectionExamples: "Çalıştırılabilir örnekler",
  sectionPractice: "Uygulamalı alıştırma",
  practicePassedTitle: "Alıştırma tamamlandı!",
  practiceFailedTitle: "Koşullar henüz karşılanmadı",
  practiceErrorTitle: "Çalıştırma hatası",
  practiceUnsupportedTitle: "Tamamlanma doğrulanmadı",
  practiceExpectedLabel: "Beklenen",
  practiceActualLabel: "Senin sonucun",
  practiceNextCta: "Sonraki ders",
  practiceMarkAndNextCta: "Öğrenildi say ve Sonraki derse geç",
  practiceCompletedTrack: "Bu müfredatın sonuna ulaştın!",
  practiceAlreadyLearned: "Öğrenildi olarak işaretli",
  showHint: "İpucunu göster",
  hideHint: "İpucunu gizle",
  showSolution: "Çözümü göster",
  hideSolution: "Çözümü gizle",
  runExample: "Örneği yükle",
  tryPractice: "Alıştırmayı editörde aç",
  backToExample: "Örneğe dön",
  lessonDone: "Öğrenildi",
  markLessonDone: "Öğrenildi olarak işaretle",
};

const de: CurriculumCopy = {
  ...en,
  trackLabel: "Lernansicht",
  coreTrack: "Geführte Lektionen",
  fullTrack: "Alle Themen + Referenz",
  welcomeBadge: "Bei Null starten",
  welcomeTitle: "Starte Schritt für Schritt",
  startLessonOne: "Lektion 1 starten",
  resumeBadge: "Weiterlernen",
  resumeTitle: "Dort weitermachen, wo du aufgehört hast",
  resumeCta: "Lektion fortsetzen",
  stageLabels: {
    foundations: "Stufe 1 · Grundlagen",
    core: "Stufe 2 · Kernkompetenzen",
    mastery: "Stufe 3 · Vertiefung & Referenz",
  },
  difficultyLabels: { beginner: "Einsteiger", intermediate: "Mittel", advanced: "Fortgeschritten" },
  minutesShort: "Min.",
  lessonBadge: "Lektion",
  referenceBadge: "Referenz",
  practiceBadge: "Übung",
  practicedBadge: "Gelöst",
  learnedBadge: "Gelernt",
  chapterProgress: (c, t) => `${c}/${t} erledigt`,
  overallProgress: (c, t, p) => `${c} von ${t} Themen abgeschlossen · ${p}%`,
  lessonPosition: (cur, tot) => `Lektion ${cur} von ${tot}`,
  resetProgress: "Fortschritt zurücksetzen",
  resetConfirm: "Gespeicherten Fortschritt für diese Sprache löschen?",
  resetConfirmAction: "Löschen",
  resetCancel: "Abbrechen",
  sectionIdea: "Die Grundidee",
  sectionWhy: "Warum das wichtig ist",
  sectionSyntax: "Wichtige Syntax",
  sectionHow: "Schritt-für-Schritt",
  sectionMistakes: "Häufige Fehler",
  sectionDeepDive: "Mehr Details",
  practicePassedTitle: "Übung bestanden",
  practiceFailedTitle: "Noch nicht ganz",
  practiceErrorTitle: "Codefehler",
  practiceUnsupportedTitle: "Manuelle Prüfung",
  practiceExpectedLabel: "Erwartet",
  practiceActualLabel: "Dein Ergebnis",
  practiceNextCta: "Nächste Lektion",
  practiceMarkAndNextCta: "Als gelernt markieren & weiter",
  showHint: "Hinweis zeigen",
  hideHint: "Hinweis verbergen",
  showSolution: "Lösung zeigen",
  hideSolution: "Lösung verbergen",
  lessonDone: "Gelernt",
  markLessonDone: "Als gelernt markieren",
};

const fr: CurriculumCopy = {
  ...en,
  trackLabel: "Vue d’apprentissage",
  coreTrack: "Leçons guidées",
  fullTrack: "Tous les sujets + référence",
  welcomeBadge: "Partir de zéro",
  welcomeTitle: "Commencez étape par étape",
  startLessonOne: "Commencer la leçon 1",
  resumeBadge: "Continuer",
  resumeTitle: "Reprenez là où vous vous êtes arrêté",
  resumeCta: "Continuer la leçon",
  stageLabels: {
    foundations: "Étape 1 · Fondamentaux",
    core: "Étape 2 · Compétences clés",
    mastery: "Étape 3 · Maîtrise et référence",
  },
  difficultyLabels: { beginner: "Débutant", intermediate: "Intermédiaire", advanced: "Avancé" },
  minutesShort: "min",
  lessonBadge: "Leçon",
  referenceBadge: "Référence",
  practiceBadge: "Exercice",
  practicedBadge: "Réussi",
  learnedBadge: "Appris",
  chapterProgress: (c, t) => `${c}/${t} terminés`,
  overallProgress: (c, t, p) => `${c} sur ${t} sujets terminés · ${p}%`,
  lessonPosition: (cur, tot) => `Leçon ${cur} sur ${tot}`,
  resetProgress: "Réinitialiser",
  resetConfirm: "Effacer la progression enregistrée pour ce langage ?",
  resetConfirmAction: "Effacer",
  resetCancel: "Annuler",
  sectionIdea: "L’idée clé",
  sectionWhy: "Pourquoi c’est utile",
  sectionSyntax: "Syntaxe essentielle",
  sectionHow: "Étape par étape",
  sectionMistakes: "Erreurs fréquentes",
  sectionDeepDive: "Plus de détails",
  practicePassedTitle: "Exercice réussi",
  practiceFailedTitle: "Pas encore exact",
  practiceErrorTitle: "Erreur de code",
  practiceUnsupportedTitle: "Vérification manuelle",
  practiceExpectedLabel: "Attendu",
  practiceActualLabel: "Votre résultat",
  practiceNextCta: "Leçon suivante",
  practiceMarkAndNextCta: "Marquer appris & suivant",
  showHint: "Afficher l’indice",
  hideHint: "Masquer l’indice",
  showSolution: "Afficher la solution",
  hideSolution: "Masquer la solution",
  lessonDone: "Appris",
  markLessonDone: "Marquer comme appris",
};

const es: CurriculumCopy = {
  ...en,
  trackLabel: "Vista de aprendizaje",
  coreTrack: "Lecciones guiadas",
  fullTrack: "Todos los temas + referencia",
  welcomeBadge: "Empieza desde cero",
  welcomeTitle: "Comienza tu recorrido paso a paso",
  startLessonOne: "Empezar lección 1",
  resumeBadge: "Seguir aprendiendo",
  resumeTitle: "Retoma donde lo dejaste",
  resumeCta: "Continuar lección",
  stageLabels: {
    foundations: "Etapa 1 · Fundamentos",
    core: "Etapa 2 · Habilidades clave",
    mastery: "Etapa 3 · Dominio y referencia",
  },
  difficultyLabels: { beginner: "Principiante", intermediate: "Intermedio", advanced: "Avanzado" },
  minutesShort: "min",
  lessonBadge: "Lección",
  referenceBadge: "Referencia",
  practiceBadge: "Práctica",
  practicedBadge: "Resuelto",
  learnedBadge: "Aprendido",
  chapterProgress: (c, t) => `${c}/${t} completados`,
  overallProgress: (c, t, p) => `${c} de ${t} temas completados · ${p}%`,
  lessonPosition: (cur, tot) => `Lección ${cur} de ${tot}`,
  resetProgress: "Reiniciar progreso",
  resetConfirm: "¿Borrar el progreso guardado de este lenguaje?",
  resetConfirmAction: "Borrar",
  resetCancel: "Cancelar",
  sectionIdea: "La idea",
  sectionWhy: "Por qué importa",
  sectionSyntax: "Sintaxis clave",
  sectionHow: "Paso a paso",
  sectionMistakes: "Errores comunes",
  sectionDeepDive: "Más detalles",
  practicePassedTitle: "Práctica superada",
  practiceFailedTitle: "Todavía no coincide",
  practiceErrorTitle: "Error de código",
  practiceUnsupportedTitle: "Revisión manual",
  practiceExpectedLabel: "Esperado",
  practiceActualLabel: "Tu resultado",
  practiceNextCta: "Siguiente lección",
  practiceMarkAndNextCta: "Marcar aprendido y seguir",
  showHint: "Mostrar pista",
  hideHint: "Ocultar pista",
  showSolution: "Mostrar solución",
  hideSolution: "Ocultar solución",
  lessonDone: "Aprendido",
  markLessonDone: "Marcar como aprendido",
};

const copies: Record<Locale, CurriculumCopy> = { en, tr, de, fr, es };

export function curriculumCopy(locale: Locale): CurriculumCopy {
  return copies[locale] ?? en;
}

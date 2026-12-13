export type ExtraLocale = "de" | "fr" | "es";
type Translations = [string, string, string];
export const translated = (values: Translations, locale: ExtraLocale) =>
  values[{ de: 0, fr: 1, es: 2 }[locale]];
export const exampleNames: Record<string, Translations> = {
  "Add a task": [
    "Eine Aufgabe hinzufügen",
    "Ajouter une tâche",
    "Añadir una tarea",
  ],
  "Nested list behavior": [
    "Verschachtelte Listen",
    "Liste imbriquée",
    "Lista anidada",
  ],
  "Build results in a loop": [
    "Ergebnisse in einer Schleife sammeln",
    "Accumuler des résultats dans une boucle",
    "Acumular resultados en un bucle",
  ],
  "Sort scores": [
    "Punktzahlen sortieren",
    "Trier les scores",
    "Ordenar puntuaciones",
  ],
  "Custom sort key": [
    "Eigener Sortierschlüssel",
    "Clé de tri personnalisée",
    "Clave de ordenación personalizada",
  ],
  "Add search results": [
    "Suchergebnisse hinzufügen",
    "Ajouter des résultats de recherche",
    "Añadir resultados de búsqueda",
  ],
  "Insert a priority task": [
    "Eine dringende Aufgabe einfügen",
    "Insérer une tâche prioritaire",
    "Insertar una tarea prioritaria",
  ],
  "Remove a completed task": [
    "Eine erledigte Aufgabe entfernen",
    "Retirer une tâche terminée",
    "Eliminar una tarea completada",
  ],
  "Missing values raise": [
    "Fehlende Werte lösen Fehler aus",
    "Les valeurs absentes provoquent une erreur",
    "Los valores ausentes provocan errores",
  ],
  "Process the latest task": [
    "Die letzte Aufgabe bearbeiten",
    "Traiter la dernière tâche",
    "Procesar la última tarea",
  ],
  "Clear shared state": [
    "Geteilten Zustand leeren",
    "Vider un état partagé",
    "Vaciar un estado compartido",
  ],
  "Find a position": [
    "Eine Position finden",
    "Trouver une position",
    "Encontrar una posición",
  ],
  "Count duplicates": [
    "Wiederholungen zählen",
    "Compter les doublons",
    "Contar duplicados",
  ],
  "Reverse in place": [
    "Reihenfolge direkt umkehren",
    "Inverser sur place",
    "Invertir en el mismo objeto",
  ],
  "Copy the container": [
    "Den Container kopieren",
    "Copier le conteneur",
    "Copiar el contenedor",
  ],
  "Read optional profile data": [
    "Optionale Profildaten lesen",
    "Lire des données de profil facultatives",
    "Leer datos opcionales del perfil",
  ],
  "Missing vs None": ["Fehlend oder None", "Absent ou None", "Ausente o None"],
  "Optional profile data": [
    "Optionale Profildaten",
    "Données de profil facultatives",
    "Datos opcionales del perfil",
  ],
  "Read profile fields": [
    "Profilfelder lesen",
    "Lire les champs du profil",
    "Leer campos del perfil",
  ],
  "Review inventory counts": [
    "Bestandszahlen prüfen",
    "Consulter les quantités en stock",
    "Revisar cantidades de inventario",
  ],
  "Print product details": [
    "Produktdaten ausgeben",
    "Afficher les détails du produit",
    "Mostrar detalles del producto",
  ],
  "Update a user profile": [
    "Ein Profil aktualisieren",
    "Mettre à jour un profil",
    "Actualizar un perfil",
  ],
  "Group topics by language": [
    "Themen nach Sprache gruppieren",
    "Grouper les sujets par langue",
    "Agrupar temas por idioma",
  ],
  "Remove a key safely": [
    "Einen Schlüssel sicher entfernen",
    "Retirer une clé sans erreur",
    "Eliminar una clave sin errores",
  ],
  "Consume entries": [
    "Einträge nacheinander entnehmen",
    "Consommer les entrées",
    "Consumir entradas",
  ],
  "Clear shared mapping": [
    "Eine geteilte Zuordnung leeren",
    "Vider un dictionnaire partagé",
    "Vaciar un diccionario compartido",
  ],
  "Copy a mapping": [
    "Eine Zuordnung kopieren",
    "Copier un dictionnaire",
    "Copiar un diccionario",
  ],
  "Split a message into words": [
    "Eine Nachricht in Wörter teilen",
    "Découper un message en mots",
    "Dividir un mensaje en palabras",
  ],
  "Read comma-separated values": [
    "Kommagetrennte Werte lesen",
    "Lire des valeurs séparées par des virgules",
    "Leer valores separados por comas",
  ],
  "Clean user input": [
    "Benutzereingaben bereinigen",
    "Nettoyer une saisie",
    "Limpiar la entrada del usuario",
  ],
  "Clean a pasted line": [
    "Eine eingefügte Zeile bereinigen",
    "Nettoyer une ligne collée",
    "Limpiar una línea pegada",
  ],
  "Clean a line ending": [
    "Ein Zeilenende bereinigen",
    "Nettoyer une fin de ligne",
    "Limpiar un final de línea",
  ],
  "Normalize a username": [
    "Einen Benutzernamen normalisieren",
    "Normaliser un nom d’utilisateur",
    "Normalizar un nombre de usuario",
  ],
  "Format a status label": [
    "Eine Statusanzeige formatieren",
    "Mettre en forme un libellé d’état",
    "Dar formato a una etiqueta de estado",
  ],
  "Format a label": [
    "Eine Beschriftung formatieren",
    "Mettre en forme un libellé",
    "Dar formato a una etiqueta",
  ],
  "Capitalize a sentence": [
    "Satzanfang großschreiben",
    "Mettre une majuscule en début de phrase",
    "Poner mayúscula al inicio de una frase",
  ],
  "Update a message": [
    "Eine Nachricht aktualisieren",
    "Modifier un message",
    "Actualizar un mensaje",
  ],
  "Search a message": [
    "Eine Nachricht durchsuchen",
    "Rechercher dans un message",
    "Buscar en un mensaje",
  ],
  "Require a marker": [
    "Eine Markierung voraussetzen",
    "Exiger un marqueur",
    "Exigir un marcador",
  ],
  "Count a token": [
    "Vorkommen zählen",
    "Compter un motif",
    "Contar un fragmento",
  ],
  "Check a prefix": [
    "Ein Präfix prüfen",
    "Vérifier un préfixe",
    "Comprobar un prefijo",
  ],
  "Check a file type": [
    "Einen Dateityp prüfen",
    "Vérifier un type de fichier",
    "Comprobar un tipo de archivo",
  ],
  "Build a sentence": [
    "Einen Satz bilden",
    "Construire une phrase",
    "Construir una frase",
  ],
  "Parse a key-value pair": [
    "Ein Schlüssel-Wert-Paar zerlegen",
    "Décomposer une paire clé-valeur",
    "Separar un par clave-valor",
  ],
  "Collect unique tags": [
    "Eindeutige Tags sammeln",
    "Collecter des étiquettes uniques",
    "Recoger etiquetas únicas",
  ],
  "Revoke a permission": [
    "Eine Berechtigung entziehen",
    "Révoquer une permission",
    "Revocar un permiso",
  ],
  "Remove an optional tag": [
    "Ein optionales Tag entfernen",
    "Retirer une étiquette facultative",
    "Eliminar una etiqueta opcional",
  ],
  "Process one pending item": [
    "Ein ausstehendes Element bearbeiten",
    "Traiter un élément en attente",
    "Procesar un elemento pendiente",
  ],
  "Copy before changing": [
    "Vor dem Ändern kopieren",
    "Copier avant de modifier",
    "Copiar antes de modificar",
  ],
  "Merge user interests": [
    "Interessen zusammenführen",
    "Fusionner des centres d’intérêt",
    "Combinar intereses",
  ],
  "Combine course topics": [
    "Kursthemen kombinieren",
    "Combiner des sujets de cours",
    "Combinar temas de cursos",
  ],
  "Find common students": [
    "Gemeinsame Teilnehmer finden",
    "Trouver les élèves en commun",
    "Encontrar estudiantes comunes",
  ],
  "Find unfinished tasks": [
    "Offene Aufgaben finden",
    "Trouver les tâches inachevées",
    "Encontrar tareas pendientes",
  ],
  "Check required permissions": [
    "Erforderliche Berechtigungen prüfen",
    "Vérifier les permissions requises",
    "Comprobar permisos necesarios",
  ],
  "Check granted permissions": [
    "Erteilte Berechtigungen prüfen",
    "Vérifier les permissions accordées",
    "Comprobar permisos concedidos",
  ],
  "Check for conflicts": [
    "Auf Konflikte prüfen",
    "Vérifier les conflits",
    "Comprobar conflictos",
  ],
  "Count a value": [
    "Einen Wert zählen",
    "Compter une valeur",
    "Contar un valor",
  ],
  "Find a tuple position": [
    "Eine Position im Tupel finden",
    "Trouver une position dans un tuple",
    "Encontrar una posición en una tupla",
  ],
  "Try a small example": [
    "Ein kleines Beispiel ausprobieren",
    "Essayer un petit exemple",
    "Probar un ejemplo pequeño",
  ],
  "Compare two groups": [
    "Zwei Gruppen vergleichen",
    "Comparer deux groupes",
    "Comparar dos grupos",
  ],
  "Initialize scores": [
    "Punktzahlen initialisieren",
    "Initialiser les scores",
    "Inicializar puntuaciones",
  ],
};
export const exampleDetails: Record<string, Translations> = {
  "Add a task": [
    "append hängt die neue Aufgabe als ein Element an das Listenende.",
    "append ajoute la nouvelle tâche comme un élément à la fin de la liste.",
    "append añade la nueva tarea como un elemento al final de la lista.",
  ],
  "Nested list behavior": [
    "[3, 4] wird nicht entpackt, sondern bleibt ein einzelnes Listenelement.",
    "[3, 4] n’est pas décomposé : il reste un seul élément de la liste.",
    "[3, 4] no se desempaqueta: queda como un único elemento de la lista.",
  ],
  "Build results in a loop": [
    "Jeder berechnete Wert wird einmal an die Ergebnisliste angehängt.",
    "Chaque valeur calculée est ajoutée une fois à la liste de résultats.",
    "Cada valor calculado se añade una vez a la lista de resultados.",
  ],
  "Sort scores": [
    "Dieselbe Liste wird aufsteigend sortiert; es entsteht keine neue Liste.",
    "La même liste est triée par ordre croissant ; aucune nouvelle liste n’est créée.",
    "La misma lista se ordena de menor a mayor; no se crea una lista nueva.",
  ],
  "Custom sort key": [
    "Sortiert zuerst nach absteigender Punktzahl, dann nach Namen. Gleiche Schlüssel behalten ihre Reihenfolge.",
    "Trie d’abord par score décroissant, puis par nom. Les clés égales conservent leur ordre.",
    "Ordena primero por puntuación descendente y luego por nombre. Las claves iguales conservan su orden.",
  ],
  "Read optional profile data": [
    "Da email fehlt, wird der Standardtext zurückgegeben. Es wird kein Eintrag eingefügt.",
    "Comme email est absent, le texte par défaut est renvoyé. Aucune entrée n’est ajoutée.",
    "Como falta email, devuelve el texto predeterminado. No se añade ninguna entrada.",
  ],
  "Missing vs None": [
    "Ein eindeutiges Sentinel-Objekt unterscheidet gespeichertes None von einem fehlenden Schlüssel.",
    "Un objet sentinelle unique distingue None d’une clé absente.",
    "Un objeto centinela único distingue un None guardado de una clave ausente.",
  ],
  "Optional profile data": [
    "Fehlt das optionale Feld email, wird statt KeyError der Standardwert geliefert.",
    "Si le champ facultatif email manque, la valeur par défaut est renvoyée au lieu de KeyError.",
    "Si falta el campo opcional email, devuelve el valor predeterminado en lugar de KeyError.",
  ],
  "Split a message into words": [
    "Aufeinanderfolgender Leerraum wird wie ein Trennzeichen behandelt. Leere Teile werden verworfen.",
    "Les espaces consécutifs sont traités comme un seul séparateur. Les morceaux vides sont écartés.",
    "Los espacios consecutivos se tratan como un solo separador. Se descartan las partes vacías.",
  ],
  "Read comma-separated values": [
    "Drei durch Kommas getrennte Teile werden in drei Variablen entpackt. Für CSV mit Anführungszeichen verwende das Modul csv.",
    "Trois parties séparées par des virgules sont affectées à trois variables. Pour du CSV avec des guillemets, utilise le module csv.",
    "Tres partes separadas por comas se desempaquetan en tres variables. Para CSV con comillas, usa el módulo csv.",
  ],
  "Copy the container": [
    "Die äußere Liste ist neu. Die inneren Listen bleiben geteilt, daher erscheint 9 in beiden Ausgaben.",
    "La liste externe est nouvelle. Les listes internes sont partagées, donc 9 apparaît dans les deux sorties.",
    "La lista exterior es nueva. Las interiores se comparten, por eso 9 aparece en ambas salidas.",
  ],
  "Copy a mapping": [
    "Die Wörterbücher sind verschieden, teilen aber die Liste unter items. Beide Ausgaben enthalten 2.",
    "Les dictionnaires sont distincts mais partagent la liste associée à items. Les deux sorties contiennent 2.",
    "Los diccionarios son distintos, pero comparten la lista de items. Ambas salidas contienen 2.",
  ],
  "Missing values raise": [
    "Da archived fehlt, wird ValueError abgefangen. Die Liste bleibt unverändert.",
    "Comme archived est absent, ValueError est interceptée. La liste reste inchangée.",
    "Como falta archived, se captura ValueError. La lista no cambia.",
  ],
};
export const intentTranslations: Record<string, Translations> = {
  "list-append": [
    "Element zur Liste hinzufügen",
    "ajouter un élément à une liste",
    "añadir un elemento a una lista",
  ],
  "list-extend": [
    "mehrere Elemente hinzufügen",
    "ajouter plusieurs éléments",
    "añadir varios elementos",
  ],
  "list-pop": [
    "letztes Element entfernen",
    "retirer le dernier élément",
    "eliminar el último elemento",
  ],
  "dict-get": [
    "Wörterbuchwert sicher lesen",
    "lire une valeur de dictionnaire sans erreur",
    "leer un valor de diccionario sin errores",
  ],
  "str-split": ["Text aufteilen", "découper du texte", "dividir texto"],
  "set-discard": [
    "Element ohne Fehler entfernen",
    "retirer un élément sans erreur",
    "eliminar un elemento sin errores",
  ],
  "str-find": [
    "Text ohne Fehler durchsuchen",
    "chercher dans le texte sans erreur",
    "buscar en texto sin errores",
  ],
};
export const challengeTranslations: Record<string, Translations> = {
  "list-append": [
    'Füge "build" zu tasks hinzu und gib die Liste aus.',
    'Ajoute "build" à tasks, puis affiche la liste.',
    'Añade "build" a tasks y muestra la lista.',
  ],
  "list-extend": [
    "Füge beide neuen Aufgaben als einzelne Elemente hinzu.",
    "Ajoute les deux nouvelles tâches comme éléments séparés.",
    "Añade las dos tareas nuevas como elementos separados.",
  ],
  "dict-get": [
    'Lies "city" mit "Unknown" als Standardwert.',
    'Lis "city" avec "Unknown" comme valeur par défaut.',
    'Lee "city" con "Unknown" como valor predeterminado.',
  ],
  "str-split": [
    "Teile die Tags an Kommas und gib die Liste aus.",
    "Sépare les étiquettes aux virgules, puis affiche la liste.",
    "Divide las etiquetas por comas y muestra la lista.",
  ],
  "set-discard": [
    "Entferne 3 ohne Fehler und gib die sortierten Werte aus.",
    "Retire 3 sans erreur, puis affiche les valeurs triées.",
    "Elimina 3 sin errores y muestra los valores ordenados.",
  ],
  "tuple-count": [
    "Gib aus, wie oft 2 vorkommt.",
    "Affiche le nombre d’occurrences de 2.",
    "Muestra cuántas veces aparece 2.",
  ],
};
export const comparisonTranslations: Record<
  string,
  [Translations, Translations]
> = {
  "append-extend": [
    [
      "Ein Objekt hinzufügen, auch wenn es eine Liste ist.",
      "Ajouter un seul objet, même si c’est une liste.",
      "Añadir un solo objeto, aunque sea una lista.",
    ],
    [
      "Alle Elemente eines iterierbaren Objekts an dieselbe Liste anhängen.",
      "Ajouter chaque élément d’un itérable à la même liste.",
      "Añadir cada elemento de un iterable a la misma lista.",
    ],
  ],
  "remove-pop": [
    [
      "Du kennst den zu entfernenden Wert. Gibt None zurück.",
      "Tu connais la valeur à retirer. Renvoie None.",
      "Conoces el valor que quieres eliminar. Devuelve None.",
    ],
    [
      "Du kennst die Position oder möchtest den letzten Wert. Liefert das entfernte Element.",
      "Tu connais la position ou veux la dernière valeur. Renvoie l’élément retiré.",
      "Conoces la posición o quieres el último valor. Devuelve el elemento eliminado.",
    ],
  ],
  "sort-sorted": [
    [
      "Die vorhandene Liste sortieren. Gibt None zurück.",
      "Trier la liste existante. Renvoie None.",
      "Ordenar la lista existente. Devuelve None.",
    ],
    [
      "Eine eingebaute Funktion: Erstellt eine neue sortierte Liste aus einem iterierbaren Objekt.",
      "Une fonction intégrée : crée une nouvelle liste triée à partir d’un itérable.",
      "Una función integrada: crea una lista nueva ordenada a partir de un iterable.",
    ],
  ],
  "find-index": [
    [
      "Ein fehlender Treffer ist normal. Prüfe auf -1.",
      "L’absence de correspondance est normale. Vérifie -1.",
      "Es normal que no haya coincidencia. Comprueba -1.",
    ],
    [
      "Fehlen ist ein Fehler: löst ValueError aus.",
      "L’absence est une erreur : lève ValueError.",
      "La ausencia es un error: lanza ValueError.",
    ],
  ],
  "get-brackets": [
    [
      "Optionale Daten mit Standardwert lesen, ohne etwas einzufügen.",
      "Lire des données facultatives avec une valeur par défaut, sans insertion.",
      "Leer datos opcionales con un valor predeterminado, sin insertar.",
    ],
    [
      "Zugriffssyntax, keine Methode. Fehlende Schlüssel lösen KeyError aus.",
      "Syntaxe d’accès, pas une méthode. Une clé absente provoque KeyError.",
      "Sintaxis de acceso, no un método. Una clave ausente provoca KeyError.",
    ],
  ],
  "get-setdefault": [
    [
      "Einen Wert lesen, ohne einen fehlenden Schlüssel einzufügen.",
      "Lire une valeur sans insérer une clé absente.",
      "Leer un valor sin insertar una clave ausente.",
    ],
    [
      "Bei fehlendem Schlüssel den Standard einfügen und den gespeicherten Wert liefern.",
      "Insérer une valeur par défaut si la clé manque, puis renvoyer la valeur stockée.",
      "Insertar el valor predeterminado si falta la clave y devolver el valor guardado.",
    ],
  ],
  "remove-discard": [
    [
      "Der Wert muss vorhanden sein, sonst entsteht KeyError.",
      "La valeur doit exister, sinon KeyError est levée.",
      "El valor debe existir; si no, se lanza KeyError.",
    ],
    [
      "Sicherstellen, dass ein Wert nicht mehr vorhanden ist, auch wenn er vorher fehlte.",
      "Garantir l’absence d’une valeur, qu’elle ait existé ou non.",
      "Asegurar que un valor no esté presente, existiera antes o no.",
    ],
  ],
  "split-partition": [
    [
      "Eine Liste von Teilen erhalten, ohne Trennzeichen.",
      "Obtenir une liste de morceaux sans les séparateurs.",
      "Obtener una lista de partes sin separadores.",
    ],
    [
      "Genau drei Teile am ersten Trennzeichen erhalten, einschließlich des Trennzeichens.",
      "Obtenir exactement trois parties autour du premier séparateur, séparateur compris.",
      "Obtener exactamente tres partes en el primer separador, incluido el separador.",
    ],
  ],
  "lower-casefold": [
    [
      "Text zur Darstellung in Kleinbuchstaben umwandeln.",
      "Convertir le texte en minuscules pour l’affichage.",
      "Convertir texto a minúsculas para mostrarlo.",
    ],
    [
      "Für Unicode-Vergleiche ohne Groß-/Kleinschreibung normalisieren, nicht sprachspezifisch.",
      "Normaliser pour comparer sans casse en Unicode, sans règles propres à une langue.",
      "Normalizar para comparar sin distinción de caso en Unicode, sin reglas específicas de un idioma.",
    ],
  ],
};
export const internalTranslations: Record<string, Translations> = {
  list: [
    "CPython speichert Listen als dynamische Arrays von Objektreferenzen. Einfügen und Löschen in der Mitte kann Referenzen verschieben; die Elemente selbst werden nicht kopiert.",
    "CPython représente les listes par des tableaux dynamiques de références. Insérer ou supprimer au milieu peut déplacer les références, sans copier les objets eux-mêmes.",
    "CPython representa las listas con arrays dinámicos de referencias. Insertar o eliminar en medio puede desplazar referencias, sin copiar los objetos.",
  ],
  dict: [
    "CPython nutzt Hashwerte zur Schlüsselsuche und bewahrt die Einfügereihenfolge. Hashkollisionen können die Leistung beeinflussen. Ansichten bleiben mit dem Wörterbuch verbunden.",
    "CPython recherche les clés par hachage et conserve l’ordre d’insertion. Les collisions peuvent affecter les performances. Les vues restent liées au dictionnaire.",
    "CPython busca claves mediante hash y conserva el orden de inserción. Las colisiones pueden afectar al rendimiento. Las vistas siguen vinculadas al diccionario.",
  ],
  str: [
    "Python-Zeichenketten sind unveränderliche Unicode-Sequenzen. CPython kann Zeichen durchsuchen und Ergebnisspeicher reservieren. Ein gleicher Rückgabewert garantiert kein neues Objekt.",
    "Les chaînes Python sont des séquences Unicode immuables. CPython peut parcourir les caractères et allouer de la mémoire pour le résultat. Une valeur identique ne garantit pas un nouvel objet.",
    "Las cadenas de Python son secuencias Unicode inmutables. CPython puede recorrer caracteres y reservar memoria para el resultado. Un valor idéntico no garantiza un objeto nuevo.",
  ],
  set: [
    "CPython-Mengen verwenden Hashtabellen. Elemente müssen hashbar sein; Kollisionen können Suchkosten erhöhen. Die Sprache garantiert keine Iterationsreihenfolge.",
    "Les ensembles CPython utilisent des tables de hachage. Les éléments doivent être hachables ; les collisions peuvent ralentir la recherche. Aucun ordre d’itération n’est garanti par le langage.",
    "Los conjuntos de CPython usan tablas hash. Los elementos deben admitir hash; las colisiones pueden aumentar el coste de búsqueda. El lenguaje no garantiza un orden de iteración.",
  ],
  tuple: [
    "CPython-Tupel enthalten eine feste Anzahl von Objektreferenzen. Suchen und Zählen verwenden Gleichheitsvergleiche. Enthaltene Objekte können selbst veränderlich sein.",
    "Les tuples CPython contiennent un nombre fixe de références. Recherche et comptage utilisent des comparaisons d’égalité. Les objets contenus peuvent eux-mêmes être mutables.",
    "Las tuplas de CPython contienen un número fijo de referencias. La búsqueda y el conteo usan comparaciones de igualdad. Los objetos contenidos pueden ser mutables.",
  ],
};
export const complexityTranslations: Record<string, Translations> = {
  "Depends on input / output": [
    "Abhängig von Ein- und Ausgabe",
    "Dépend de l’entrée et de la sortie",
    "Depende de la entrada y salida",
  ],
  "Depends on operands": [
    "Abhängig von den Operanden",
    "Dépend des opérandes",
    "Depende de los operandos",
  ],
  "Hash-collision dependent": [
    "Abhängig von Hashkollisionen",
    "Dépend des collisions de hachage",
    "Depende de las colisiones hash",
  ],
  "O(result size)": [
    "O(Ergebnisgröße)",
    "O(taille du résultat)",
    "O(tamaño del resultado)",
  ],
  "on resize": [
    "bei Größenänderung",
    "lors du redimensionnement",
    "al redimensionar",
  ],
  amortized: ["amortisiert", "amorti", "amortizado"],
  "at the end": ["am Ende", "à la fin", "al final"],
  "at the front": ["am Anfang", "au début", "al principio"],
};

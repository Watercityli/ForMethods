// Educational content: [summary, practical caution] in German, French and Spanish.
type Text = [string, string];
export const methodTranslations: Record<
  string,
  { de: Text; fr: Text; es: Text }
> = {
  "list-append": {
    de: [
      "Fügt ein einzelnes Objekt am Listenende an. Ändert die Liste und gibt None zurück.",
      "Eine angehängte Liste bleibt ein verschachteltes Element. Für mehrere Elemente verwende extend.",
    ],
    fr: [
      "Ajoute un seul objet à la fin de la liste. Modifie la liste et renvoie None.",
      "Une liste ajoutée reste un seul élément imbriqué. Pour plusieurs éléments, utilise extend.",
    ],
    es: [
      "Añade un solo objeto al final de la lista. Modifica la lista y devuelve None.",
      "Una lista añadida queda como un elemento anidado. Para añadir varios elementos, usa extend.",
    ],
  },
  "list-extend": {
    de: [
      "Hängt die Elemente eines iterierbaren Objekts einzeln an die Liste an.",
      "Bei einer Zeichenkette werden die Zeichen einzeln angehängt. Der Rückgabewert ist None.",
    ],
    fr: [
      "Ajoute un à un les éléments d’un itérable à la fin de la liste.",
      "Une chaîne étant itérable, ses caractères sont ajoutés séparément. Renvoie None.",
    ],
    es: [
      "Añade uno por uno los elementos de un iterable al final de la lista.",
      "Una cadena también es iterable: sus caracteres se añaden por separado. Devuelve None.",
    ],
  },
  "list-insert": {
    de: [
      "Fügt ein Element vor der angegebenen Position ein.",
      "Beim Einfügen vor dem Ende müssen nachfolgende Elemente verschoben werden.",
    ],
    fr: [
      "Insère un élément avant la position indiquée.",
      "Une insertion avant la fin nécessite de décaler les éléments suivants.",
    ],
    es: [
      "Inserta un elemento antes de la posición indicada.",
      "Insertar antes del final requiere desplazar los elementos posteriores.",
    ],
  },
  "list-remove": {
    de: [
      "Entfernt das erste Element, das dem angegebenen Wert entspricht.",
      "Fehlt der Wert, entsteht ValueError. Zum Entfernen nach Position verwende pop.",
    ],
    fr: [
      "Retire le premier élément égal à la valeur indiquée.",
      "Si la valeur est absente, lève ValueError. Pour retirer par position, utilise pop.",
    ],
    es: [
      "Elimina el primer elemento igual al valor indicado.",
      "Si no existe, lanza ValueError. Para eliminar por posición, usa pop.",
    ],
  },
  "list-pop": {
    de: [
      "Entfernt und liefert das Element an einer Position, standardmäßig das letzte.",
      "Eine leere Liste oder ungültige Position löst IndexError aus. pop arbeitet mit Positionen, remove mit Werten.",
    ],
    fr: [
      "Retire et renvoie l’élément à une position, le dernier par défaut.",
      "Une liste vide ou un indice invalide provoque IndexError. pop utilise une position, remove une valeur.",
    ],
    es: [
      "Elimina y devuelve el elemento de una posición; por defecto, el último.",
      "Una lista vacía o un índice inválido provoca IndexError. pop usa posiciones; remove, valores.",
    ],
  },
  "list-sort": {
    de: [
      "Sortiert die Liste direkt und gibt None zurück.",
      "Weise das Ergebnis nicht der Liste zu. sorted erzeugt eine neue sortierte Liste. Die Sortierung ist stabil.",
    ],
    fr: [
      "Trie la liste sur place et renvoie None.",
      "N’affecte pas le résultat à la liste. sorted crée une nouvelle liste triée. Le tri est stable.",
    ],
    es: [
      "Ordena la lista en el mismo objeto y devuelve None.",
      "No asignes el resultado a la lista. sorted crea una lista nueva ordenada. La ordenación es estable.",
    ],
  },
  "list-index": {
    de: [
      "Liefert die erste Position eines Werts in der Liste.",
      "Fehlt der Wert, entsteht ValueError. start und stop begrenzen die Suche; der Index bezieht sich auf die ursprüngliche Liste.",
    ],
    fr: [
      "Renvoie la première position d’une valeur dans la liste.",
      "Lève ValueError si la valeur manque. start et stop limitent la recherche ; l’indice reste celui de la liste d’origine.",
    ],
    es: [
      "Devuelve la primera posición de un valor en la lista.",
      "Lanza ValueError si falta. start y stop limitan la búsqueda; el índice corresponde a la lista original.",
    ],
  },
  "list-count": {
    de: [
      "Zählt die Elemente, die dem angegebenen Wert gleichen.",
      "Ohne Treffer ist das Ergebnis 0. Der Gleichheitsvergleich zählt True und 1 als gleich.",
    ],
    fr: [
      "Compte les éléments égaux à la valeur indiquée.",
      "Renvoie 0 sans correspondance. Le test d’égalité considère True et 1 comme égaux.",
    ],
    es: [
      "Cuenta los elementos iguales al valor indicado.",
      "Devuelve 0 si no hay coincidencias. La comparación de igualdad considera iguales True y 1.",
    ],
  },
  "list-reverse": {
    de: [
      "Kehrt die aktuelle Reihenfolge der Liste direkt um.",
      "Sortiert nicht, sondern dreht nur die Reihenfolge um. Gibt None zurück.",
    ],
    fr: [
      "Inverse sur place l’ordre actuel de la liste.",
      "Ne trie pas les valeurs : inverse seulement leur ordre. Renvoie None.",
    ],
    es: [
      "Invierte el orden actual de la lista en el mismo objeto.",
      "No ordena los valores: solo invierte su orden. Devuelve None.",
    ],
  },
  "list-clear": {
    de: [
      "Entfernt alle Elemente, behält aber dasselbe Listenobjekt.",
      "Andere Referenzen sehen ebenfalls die leere Liste. Eine neue Liste zuzuweisen ist etwas anderes.",
    ],
    fr: [
      "Retire tous les éléments en conservant le même objet liste.",
      "Les autres références voient aussi la liste vide. Affecter une nouvelle liste n’est pas équivalent.",
    ],
    es: [
      "Elimina todos los elementos conservando el mismo objeto lista.",
      "Las otras referencias también ven la lista vacía. Asignar una lista nueva no es equivalente.",
    ],
  },
  "list-copy": {
    de: [
      "Erstellt eine flache Kopie der Liste.",
      "Die äußere Liste ist neu, verschachtelte veränderliche Objekte bleiben geteilt. Keine tiefe Kopie.",
    ],
    fr: [
      "Crée une copie superficielle de la liste.",
      "La liste externe est nouvelle, mais les objets mutables imbriqués restent partagés. Ce n’est pas une copie profonde.",
    ],
    es: [
      "Crea una copia superficial de la lista.",
      "La lista exterior es nueva, pero los objetos mutables anidados se comparten. No es una copia profunda.",
    ],
  },
  "dict-get": {
    de: [
      "Liefert den Wert eines Schlüssels oder einen Standardwert, ohne etwas einzufügen.",
      "Der Standardwert ist None. Ein eigenes Sentinel-Objekt unterscheidet gespeichertes None von einem fehlenden Schlüssel.",
    ],
    fr: [
      "Renvoie la valeur d’une clé ou une valeur par défaut, sans rien insérer.",
      "La valeur par défaut est None. Un objet sentinelle permet de distinguer None d’une clé absente.",
    ],
    es: [
      "Devuelve el valor de una clave o un valor predeterminado, sin insertar nada.",
      "El valor predeterminado es None. Un objeto centinela permite distinguir un None guardado de una clave ausente.",
    ],
  },
  "dict-keys": {
    de: [
      "Liefert eine dynamische Ansicht der Schlüssel.",
      "Änderungen am Wörterbuch erscheinen in der Ansicht. list(data.keys()) erstellt eine Momentaufnahme.",
    ],
    fr: [
      "Renvoie une vue dynamique des clés du dictionnaire.",
      "La vue reflète les modifications du dictionnaire. list(data.keys()) crée un instantané.",
    ],
    es: [
      "Devuelve una vista dinámica de las claves del diccionario.",
      "La vista refleja los cambios del diccionario. list(data.keys()) crea una instantánea.",
    ],
  },
  "dict-values": {
    de: [
      "Liefert eine dynamische Ansicht der Werte.",
      "Die Ansicht ist weder Liste noch Menge und zeigt spätere Änderungen am Wörterbuch.",
    ],
    fr: [
      "Renvoie une vue dynamique des valeurs du dictionnaire.",
      "Ce n’est ni une liste ni un ensemble. Elle reflète les changements ultérieurs du dictionnaire.",
    ],
    es: [
      "Devuelve una vista dinámica de los valores del diccionario.",
      "No es una lista ni un conjunto. Refleja los cambios posteriores del diccionario.",
    ],
  },
  "dict-items": {
    de: [
      "Liefert eine dynamische Ansicht der Schlüssel-Wert-Paare.",
      "Mit for key, value in data.items() lassen sich Paare entpacken. Ändere dabei nicht die Größe des Wörterbuchs.",
    ],
    fr: [
      "Renvoie une vue dynamique des paires clé-valeur.",
      "Décompose les paires avec for key, value in data.items(). Ne change pas la taille du dictionnaire pendant l’itération.",
    ],
    es: [
      "Devuelve una vista dinámica de los pares clave-valor.",
      "Desempaqueta los pares con for key, value in data.items(). No cambies el tamaño del diccionario durante la iteración.",
    ],
  },
  "dict-update": {
    de: [
      "Aktualisiert das Wörterbuch direkt mit einer Zuordnung oder Schlüssel-Wert-Paaren.",
      "Vorhandene Werte werden überschrieben. Die Methode gibt None zurück.",
    ],
    fr: [
      "Met à jour le dictionnaire sur place avec un mapping ou des paires clé-valeur.",
      "Les valeurs existantes sont remplacées. La méthode renvoie None.",
    ],
    es: [
      "Actualiza el diccionario con otro mapeo o pares clave-valor.",
      "Sobrescribe los valores existentes. El método devuelve None.",
    ],
  },
  "dict-setdefault": {
    de: [
      "Liefert einen gespeicherten Wert oder fügt den Standardwert für einen fehlenden Schlüssel ein.",
      "Anders als get kann dies das Wörterbuch ändern. Der Standardausdruck wird auch bei vorhandenem Schlüssel ausgewertet.",
    ],
    fr: [
      "Renvoie la valeur stockée ou insère la valeur par défaut si la clé manque.",
      "Contrairement à get, peut modifier le dictionnaire. L’expression par défaut est évaluée même si la clé existe.",
    ],
    es: [
      "Devuelve el valor guardado o inserta el predeterminado si falta la clave.",
      "A diferencia de get, puede modificar el diccionario. La expresión predeterminada se evalúa aunque la clave exista.",
    ],
  },
  "dict-pop": {
    de: [
      "Entfernt einen Schlüssel und liefert seinen Wert.",
      "Ohne Schlüssel und ohne Standardwert entsteht KeyError. Der Standardwert wird nicht eingefügt.",
    ],
    fr: [
      "Retire une clé et renvoie sa valeur.",
      "Sans clé ni valeur par défaut, lève KeyError. La valeur par défaut n’est pas insérée.",
    ],
    es: [
      "Elimina una clave y devuelve su valor.",
      "Si falta la clave y no hay valor predeterminado, lanza KeyError. El valor predeterminado no se inserta.",
    ],
  },
  "dict-popitem": {
    de: [
      "Entfernt das zuletzt eingefügte Paar und liefert es als Tupel.",
      "Bei einem leeren Wörterbuch entsteht KeyError. Die LIFO-Reihenfolge ist seit Python 3.7 garantiert.",
    ],
    fr: [
      "Retire la dernière paire insérée et la renvoie sous forme de tuple.",
      "Un dictionnaire vide provoque KeyError. L’ordre dernier entré, premier sorti est garanti depuis Python 3.7.",
    ],
    es: [
      "Elimina el último par insertado y lo devuelve como tupla.",
      "Un diccionario vacío provoca KeyError. El orden último en entrar, primero en salir se garantiza desde Python 3.7.",
    ],
  },
  "dict-clear": {
    de: [
      "Entfernt alle Einträge aus demselben Wörterbuch.",
      "Andere Referenzen sehen die Änderung ebenfalls. Gibt None zurück.",
    ],
    fr: [
      "Supprime toutes les entrées du même dictionnaire.",
      "Les autres références voient aussi la modification. Renvoie None.",
    ],
    es: [
      "Elimina todas las entradas del mismo diccionario.",
      "Las otras referencias también ven el cambio. Devuelve None.",
    ],
  },
  "dict-copy": {
    de: [
      "Erstellt eine flache Kopie des Wörterbuchs.",
      "Verschachtelte veränderliche Werte bleiben geteilt. Die Schlüssel auf oberster Ebene sind unabhängig.",
    ],
    fr: [
      "Crée une copie superficielle du dictionnaire.",
      "Les valeurs mutables imbriquées restent partagées. Les clés au premier niveau sont indépendantes.",
    ],
    es: [
      "Crea una copia superficial del diccionario.",
      "Los valores mutables anidados se comparten. Las claves del nivel superior son independientes.",
    ],
  },
  "dict-fromkeys": {
    de: [
      "Erstellt ein Wörterbuch mit den angegebenen Schlüsseln und einem gemeinsamen Anfangswert.",
      "Alle Schlüssel verweisen auf dasselbe Wertobjekt. Für unabhängige Listen verwende eine Dictionary-Comprehension.",
    ],
    fr: [
      "Crée un dictionnaire avec les clés indiquées et une valeur initiale partagée.",
      "Toutes les clés référencent le même objet valeur. Pour des listes indépendantes, utilise une compréhension de dictionnaire.",
    ],
    es: [
      "Crea un diccionario con las claves indicadas y un valor inicial compartido.",
      "Todas las claves apuntan al mismo objeto valor. Para listas independientes, usa una comprensión de diccionario.",
    ],
  },
  "str-split": {
    de: [
      "Teilt Text anhand eines Trennzeichens und liefert eine Liste der Teile.",
      "Ohne Trennzeichen werden aufeinanderfolgende Leerraumzeichen zusammengefasst. Ein explizites Trennzeichen erhält leere Teile; ein leeres Trennzeichen löst ValueError aus.",
    ],
    fr: [
      "Découpe le texte selon un séparateur et renvoie une liste de morceaux.",
      "Sans séparateur, les espaces consécutifs sont regroupés. Un séparateur explicite conserve les morceaux vides ; un séparateur vide provoque ValueError.",
    ],
    es: [
      "Divide el texto por un separador y devuelve una lista de partes.",
      "Sin separador, agrupa espacios consecutivos. Un separador explícito conserva las partes vacías; uno vacío provoca ValueError.",
    ],
  },
  "str-strip": {
    de: [
      "Entfernt Leerraum oder angegebene Zeichen an beiden Textenden.",
      "chars ist eine Zeichenmenge, kein Präfix oder Suffix. Zeichen in der Mitte bleiben erhalten.",
    ],
    fr: [
      "Retire les espaces ou les caractères indiqués aux deux extrémités.",
      "chars est un ensemble de caractères, pas un préfixe ou suffixe. Le milieu reste intact.",
    ],
    es: [
      "Elimina espacios o caracteres indicados en ambos extremos.",
      "chars es un conjunto de caracteres, no un prefijo ni un sufijo. El interior no cambia.",
    ],
  },
  "str-lstrip": {
    de: [
      "Entfernt Leerraum oder angegebene Zeichen am Textanfang.",
      "Für ein vollständiges Präfix verwende removeprefix. lstrip prüft einzelne Zeichen.",
    ],
    fr: [
      "Retire les espaces ou les caractères indiqués au début du texte.",
      "Pour un préfixe exact, utilise removeprefix. lstrip traite les caractères individuellement.",
    ],
    es: [
      "Elimina espacios o caracteres indicados al inicio del texto.",
      "Para un prefijo exacto, usa removeprefix. lstrip trata los caracteres individualmente.",
    ],
  },
  "str-rstrip": {
    de: [
      "Entfernt Leerraum oder angegebene Zeichen am Textende.",
      "Für ein vollständiges Suffix verwende removesuffix. rstrip arbeitet mit einer Zeichenmenge.",
    ],
    fr: [
      "Retire les espaces ou les caractères indiqués à la fin du texte.",
      "Pour un suffixe exact, utilise removesuffix. rstrip utilise un ensemble de caractères.",
    ],
    es: [
      "Elimina espacios o caracteres indicados al final del texto.",
      "Para un sufijo exacto, usa removesuffix. rstrip trabaja con un conjunto de caracteres.",
    ],
  },
  "str-lower": {
    de: [
      "Liefert den Text gemäß Unicode-Regeln in Kleinbuchstaben.",
      "Das Original bleibt unverändert. Sprachspezifische Regeln, etwa für türkisches I, werden nicht angewendet.",
    ],
    fr: [
      "Renvoie le texte en minuscules selon les règles Unicode.",
      "L’original reste inchangé. Les règles propres à une langue, comme le I turc, ne sont pas appliquées.",
    ],
    es: [
      "Devuelve el texto en minúsculas según las reglas Unicode.",
      "El original no cambia. No aplica reglas específicas de un idioma, como las de la I turca.",
    ],
  },
  "str-upper": {
    de: [
      "Liefert den Text gemäß Unicode-Regeln in Großbuchstaben.",
      "Die Umwandlung ist nicht sprachspezifisch. Ein Zeichen kann zu mehreren werden, etwa ß zu SS.",
    ],
    fr: [
      "Renvoie le texte en majuscules selon les règles Unicode.",
      "La conversion n’est pas propre à une langue. Un caractère peut en produire plusieurs, comme ß en SS.",
    ],
    es: [
      "Devuelve el texto en mayúsculas según las reglas Unicode.",
      "La conversión no depende del idioma. Un carácter puede convertirse en varios, como ß en SS.",
    ],
  },
  "str-replace": {
    de: [
      "Ersetzt übereinstimmende Teiltexte und liefert das Ergebnis.",
      "Das Original bleibt unverändert. Verwendet wörtliche Übereinstimmungen, keine regulären Ausdrücke.",
    ],
    fr: [
      "Remplace les sous-chaînes correspondantes et renvoie le résultat.",
      "L’original reste inchangé. Utilise des correspondances littérales, pas des expressions régulières.",
    ],
    es: [
      "Sustituye las subcadenas coincidentes y devuelve el resultado.",
      "El original no cambia. Usa coincidencias literales, no expresiones regulares.",
    ],
  },
  "str-find": {
    de: [
      "Liefert die erste Position eines Teiltexts oder -1, wenn er fehlt.",
      "Prüfe ausdrücklich auf -1. Position 0 ist ein gültiger Treffer, obwohl bool(0) False ist.",
    ],
    fr: [
      "Renvoie la première position d’une sous-chaîne, ou -1 si elle est absente.",
      "Teste explicitement -1. La position 0 est valide, même si bool(0) vaut False.",
    ],
    es: [
      "Devuelve la primera posición de una subcadena, o -1 si no existe.",
      "Comprueba explícitamente -1. La posición 0 es válida aunque bool(0) sea False.",
    ],
  },
  "str-index": {
    de: [
      "Liefert die erste Position eines Teiltexts oder löst ValueError aus.",
      "Verwende find, wenn fehlende Treffer normal sind, und in für eine reine Zugehörigkeitsprüfung.",
    ],
    fr: [
      "Renvoie la première position d’une sous-chaîne ou lève ValueError.",
      "Utilise find si l’absence est normale, et in pour vérifier seulement la présence.",
    ],
    es: [
      "Devuelve la primera posición de una subcadena o lanza ValueError.",
      "Usa find si la ausencia es normal, e in si solo necesitas comprobar su presencia.",
    ],
  },
  "str-startswith": {
    de: [
      "Prüft, ob der Text mit einem bestimmten Präfix beginnt.",
      "Ein Tupel erlaubt mehrere Präfixe. Keine regulären Ausdrücke.",
    ],
    fr: [
      "Vérifie si le texte commence par un préfixe donné.",
      "Un tuple permet plusieurs préfixes. N’utilise pas d’expressions régulières.",
    ],
    es: [
      "Comprueba si el texto empieza por un prefijo dado.",
      "Una tupla permite varios prefijos. No utiliza expresiones regulares.",
    ],
  },
  "str-endswith": {
    de: [
      "Prüft, ob der Text mit einem bestimmten Suffix endet.",
      "Ein Tupel erlaubt mehrere Suffixe. Groß- und Kleinschreibung werden unterschieden.",
    ],
    fr: [
      "Vérifie si le texte se termine par un suffixe donné.",
      "Un tuple permet plusieurs suffixes. La comparaison distingue majuscules et minuscules.",
    ],
    es: [
      "Comprueba si el texto termina en un sufijo dado.",
      "Una tupla permite varios sufijos. Distingue entre mayúsculas y minúsculas.",
    ],
  },
  "str-join": {
    de: [
      "Verbindet Textteile mit dem aufrufenden Text als Trennzeichen.",
      "Alle Elemente müssen str sein. Wandle Zahlen zuerst um; die Methode wird auf dem Trennzeichen aufgerufen.",
    ],
    fr: [
      "Assemble des morceaux de texte avec la chaîne appelante comme séparateur.",
      "Tous les éléments doivent être des str. Convertis les nombres avant ; la méthode s’appelle sur le séparateur.",
    ],
    es: [
      "Une fragmentos de texto usando la cadena receptora como separador.",
      "Todos los elementos deben ser str. Convierte antes los números; el método se llama sobre el separador.",
    ],
  },
  "str-partition": {
    de: [
      "Teilt am ersten Trennzeichen in ein Tupel mit drei Teilen, einschließlich des Trennzeichens.",
      "Fehlt das Trennzeichen, ist das Ergebnis (original, '', ''). Es gibt immer drei Teile.",
    ],
    fr: [
      "Découpe au premier séparateur en un tuple de trois parties, séparateur compris.",
      "Sans séparateur trouvé, renvoie (original, '', ''). Le résultat contient toujours trois parties.",
    ],
    es: [
      "Divide por el primer separador en una tupla de tres partes, incluido el separador.",
      "Si no se encuentra, devuelve (original, '', ''). Siempre hay tres partes.",
    ],
  },
  "str-title": {
    de: [
      "Schreibt den ersten Buchstaben jedes Wortes groß und die übrigen klein.",
      "Keine sprachkundige Titelkorrektur. Apostrophe können Wortgrenzen bilden.",
    ],
    fr: [
      "Met la première lettre de chaque mot en majuscule et les autres en minuscules.",
      "Ne suit pas les conventions linguistiques des titres. Une apostrophe peut créer une frontière de mot.",
    ],
    es: [
      "Pone en mayúscula la primera letra de cada palabra y el resto en minúsculas.",
      "No aplica convenciones lingüísticas de títulos. Un apóstrofo puede marcar un límite de palabra.",
    ],
  },
  "str-capitalize": {
    de: [
      "Setzt das erste Zeichen in Titelschreibweise und den Rest in Kleinbuchstaben.",
      "Behandelt nicht jedes Wort einzeln. Das Original bleibt unverändert.",
    ],
    fr: [
      "Met le premier caractère en casse de titre et le reste en minuscules.",
      "Ne traite pas chaque mot séparément. L’original reste inchangé.",
    ],
    es: [
      "Pone el primer carácter en formato de título y el resto en minúsculas.",
      "No trata cada palabra por separado. El original no cambia.",
    ],
  },
  "str-count": {
    de: [
      "Zählt nicht überlappende Vorkommen eines Teiltexts.",
      "Überlappende Treffer zählen nicht. Ein leerer Teiltext zählt auch die Grenzen zwischen Zeichen.",
    ],
    fr: [
      "Compte les occurrences non chevauchantes d’une sous-chaîne.",
      "Les chevauchements ne comptent pas. Une sous-chaîne vide compte aussi les frontières entre caractères.",
    ],
    es: [
      "Cuenta las apariciones no superpuestas de una subcadena.",
      "No cuenta coincidencias superpuestas. Una subcadena vacía cuenta los límites entre caracteres.",
    ],
  },
  "str-casefold": {
    de: [
      "Normalisiert Unicode-Text für Vergleiche ohne Groß- und Kleinschreibung.",
      "Umfassender als lower: ß wird zu ss. Keine sprachspezifische Sortierung.",
    ],
    fr: [
      "Normalise le texte Unicode pour comparer sans tenir compte de la casse.",
      "Plus complet que lower : ß devient ss. Ce n’est pas un classement propre à une langue.",
    ],
    es: [
      "Normaliza texto Unicode para comparar sin distinguir mayúsculas y minúsculas.",
      "Más completo que lower: ß se convierte en ss. No aplica ordenación específica de un idioma.",
    ],
  },
  "str-center": {
    de: [
      "Füllt beide Seiten auf, um den Text innerhalb einer Breite zu zentrieren.",
      "fillchar muss genau ein Zeichen sein. Eine kleinere Breite kürzt den Text nicht.",
    ],
    fr: [
      "Ajoute du remplissage des deux côtés pour centrer le texte dans une largeur.",
      "fillchar doit être un seul caractère. Une largeur plus petite ne tronque pas le texte.",
    ],
    es: [
      "Añade relleno a ambos lados para centrar el texto en una anchura.",
      "fillchar debe ser un solo carácter. Una anchura menor no recorta el texto.",
    ],
  },
  "str-encode": {
    de: [
      "Wandelt Unicode-Text in kodierte Bytes um.",
      "Nicht jede Kodierung unterstützt alle Zeichen. UnicodeEncodeError kann auftreten.",
    ],
    fr: [
      "Convertit le texte Unicode en octets selon un encodage.",
      "Certains encodages ne représentent pas tous les caractères et peuvent provoquer UnicodeEncodeError.",
    ],
    es: [
      "Convierte texto Unicode en bytes según una codificación.",
      "Algunas codificaciones no admiten todos los caracteres y pueden provocar UnicodeEncodeError.",
    ],
  },
  "str-expandtabs": {
    de: [
      "Ersetzt Tabulatoren durch Leerzeichen bis zum nächsten Tabstopp.",
      "Die Zahl der Leerzeichen hängt von der aktuellen Spalte ab, nicht nur von tabsize.",
    ],
    fr: [
      "Remplace les tabulations par des espaces jusqu’au prochain taquet.",
      "Le nombre d’espaces dépend de la colonne actuelle, pas seulement de tabsize.",
    ],
    es: [
      "Sustituye tabulaciones por espacios hasta la siguiente parada.",
      "El número de espacios depende de la columna actual, no solo de tabsize.",
    ],
  },
  "str-format": {
    de: [
      "Füllt Platzhalter einer Textvorlage mit Werten.",
      "Für wörtliche geschweifte Klammern verwende {{ und }}. Fehlende benannte Felder lösen KeyError aus.",
    ],
    fr: [
      "Remplit les champs d’un modèle de texte avec des valeurs.",
      "Utilise {{ et }} pour des accolades littérales. Un champ nommé manquant provoque KeyError.",
    ],
    es: [
      "Rellena los campos de una plantilla de texto con valores.",
      "Usa {{ y }} para llaves literales. Un campo con nombre ausente provoca KeyError.",
    ],
  },
  "str-format_map": {
    de: [
      "Füllt benannte Platzhalter direkt aus einer Zuordnung.",
      "Unterstützt nur benannte Felder, keine Positionsfelder.",
    ],
    fr: [
      "Remplit les champs nommés directement depuis un mapping.",
      "Seuls les champs nommés sont acceptés, pas les champs positionnels.",
    ],
    es: [
      "Rellena campos con nombre directamente desde un mapeo.",
      "Solo admite campos con nombre, no campos posicionales.",
    ],
  },
  "str-isalnum": {
    de: [
      "Prüft, ob nicht leerer Text ausschließlich Unicode-Buchstaben und Zahlen enthält.",
      "Leerzeichen und Unterstriche gelten nicht als alphanumerisch.",
    ],
    fr: [
      "Vérifie qu’un texte non vide ne contient que des lettres et nombres Unicode.",
      "Les espaces et les traits de soulignement ne sont pas alphanumériques.",
    ],
    es: [
      "Comprueba si un texto no vacío solo contiene letras y números Unicode.",
      "Los espacios y guiones bajos no son alfanuméricos.",
    ],
  },
  "str-isalpha": {
    de: [
      "Prüft, ob nicht leerer Text nur Unicode-Buchstaben enthält.",
      "Unicode-Buchstaben gehen über a–z hinaus. Leerer Text ergibt False.",
    ],
    fr: [
      "Vérifie qu’un texte non vide contient uniquement des lettres Unicode.",
      "Les lettres Unicode ne se limitent pas à a–z. Un texte vide renvoie False.",
    ],
    es: [
      "Comprueba si un texto no vacío contiene solo letras Unicode.",
      "Las letras Unicode no se limitan a a–z. Un texto vacío devuelve False.",
    ],
  },
  "str-isascii": {
    de: [
      "Prüft, ob alle Zeichen im ASCII-Bereich liegen.",
      "Leerer Text ergibt True. ASCII enthält auch Steuerzeichen.",
    ],
    fr: [
      "Vérifie que tous les caractères appartiennent à ASCII.",
      "Un texte vide renvoie True. ASCII inclut aussi des caractères de contrôle.",
    ],
    es: [
      "Comprueba si todos los caracteres pertenecen a ASCII.",
      "Un texto vacío devuelve True. ASCII también incluye caracteres de control.",
    ],
  },
  "str-isdecimal": {
    de: [
      "Prüft auf eine nicht leere Folge von Unicode-Dezimalziffern.",
      "Vorzeichen und Dezimaltrennzeichen sind keine Dezimalziffern.",
    ],
    fr: [
      "Vérifie une suite non vide de chiffres décimaux Unicode.",
      "Les signes et séparateurs décimaux ne sont pas des chiffres décimaux.",
    ],
    es: [
      "Comprueba una secuencia no vacía de dígitos decimales Unicode.",
      "Los signos y separadores decimales no son dígitos decimales.",
    ],
  },
  "str-isdigit": {
    de: [
      "Prüft eine nicht leere Folge von Unicode-Ziffern, auch hochgestellten.",
      "True garantiert nicht, dass int(text) erfolgreich ist.",
    ],
    fr: [
      "Vérifie une suite non vide de chiffres Unicode, y compris les exposants.",
      "True ne garantit pas que int(text) réussira.",
    ],
    es: [
      "Comprueba una secuencia no vacía de dígitos Unicode, incluidos superíndices.",
      "True no garantiza que int(text) funcione.",
    ],
  },
  "str-isidentifier": {
    de: [
      "Prüft die Syntax eines Python-Bezeichners.",
      "Schlüsselwörter wie class bestehen den Test. Prüfe zusätzlich keyword.iskeyword.",
    ],
    fr: [
      "Vérifie la syntaxe d’un identifiant Python.",
      "Les mots-clés comme class passent le test. Vérifie aussi keyword.iskeyword.",
    ],
    es: [
      "Comprueba la sintaxis de un identificador de Python.",
      "Palabras clave como class pasan la prueba. Comprueba también keyword.iskeyword.",
    ],
  },
  "str-islower": {
    de: [
      "Prüft, ob alle Zeichen mit Groß-/Kleinschreibung klein sind und mindestens eines vorkommt.",
      "Ziffern werden ignoriert. Ohne Zeichen mit Groß-/Kleinschreibung ist das Ergebnis False.",
    ],
    fr: [
      "Vérifie que tous les caractères ayant une casse sont minuscules et qu’il y en a au moins un.",
      "Les chiffres sont ignorés. Sans caractère ayant une casse, renvoie False.",
    ],
    es: [
      "Comprueba que todos los caracteres con distinción de caso sean minúsculos y haya al menos uno.",
      "Ignora los dígitos. Sin caracteres con distinción de caso devuelve False.",
    ],
  },
  "str-isnumeric": {
    de: [
      "Prüft eine nicht leere Folge numerischer Unicode-Zeichen, einschließlich Brüchen.",
      "Umfassender als isdigit. Dies ist keine Umwandlung in eine Zahl.",
    ],
    fr: [
      "Vérifie une suite non vide de caractères numériques Unicode, fractions comprises.",
      "Plus large que isdigit. Ne convertit pas le texte en nombre.",
    ],
    es: [
      "Comprueba una secuencia no vacía de caracteres numéricos Unicode, incluidas fracciones.",
      "Es más amplio que isdigit. No convierte el texto en un número.",
    ],
  },
  "str-isprintable": {
    de: [
      "Prüft, ob der Text nur druckbare Zeichen enthält.",
      "Leerer Text ergibt True. Tabulatoren und Zeilenumbrüche ergeben False.",
    ],
    fr: [
      "Vérifie que le texte ne contient que des caractères imprimables.",
      "Un texte vide renvoie True. Les tabulations et sauts de ligne donnent False.",
    ],
    es: [
      "Comprueba si el texto solo contiene caracteres imprimibles.",
      "Un texto vacío devuelve True. Las tabulaciones y saltos de línea dan False.",
    ],
  },
  "str-isspace": {
    de: [
      "Prüft, ob nicht leerer Text nur aus Leerraumzeichen besteht.",
      "Berücksichtigt Unicode-Leerraum, nicht nur normale Leerzeichen.",
    ],
    fr: [
      "Vérifie qu’un texte non vide ne contient que des caractères d’espacement.",
      "Inclut les espaces Unicode, pas seulement l’espace ordinaire.",
    ],
    es: [
      "Comprueba si un texto no vacío solo contiene caracteres de espacio en blanco.",
      "Incluye espacios Unicode, no solo el espacio normal.",
    ],
  },
  "str-istitle": {
    de: [
      "Prüft, ob Zeichen mit Groß-/Kleinschreibung der Titelschreibweise folgen.",
      "Wortgrenzen richten sich nach Zeicheneigenschaften, nicht nach sprachlichen Regeln.",
    ],
    fr: [
      "Vérifie que les caractères ayant une casse suivent la casse de titre.",
      "Les frontières de mots suivent les propriétés des caractères, pas les règles linguistiques.",
    ],
    es: [
      "Comprueba si los caracteres con distinción de caso siguen el formato de título.",
      "Los límites de palabra dependen de los caracteres, no de reglas lingüísticas.",
    ],
  },
  "str-isupper": {
    de: [
      "Prüft, ob alle Zeichen mit Groß-/Kleinschreibung groß sind und mindestens eines vorkommt.",
      "Andere Zeichen werden ignoriert. Mindestens ein Zeichen mit Groß-/Kleinschreibung ist nötig.",
    ],
    fr: [
      "Vérifie que tous les caractères ayant une casse sont majuscules et qu’il y en a au moins un.",
      "Les autres caractères sont ignorés. Au moins un caractère ayant une casse est nécessaire.",
    ],
    es: [
      "Comprueba que todos los caracteres con distinción de caso sean mayúsculos y haya al menos uno.",
      "Ignora los demás caracteres. Se necesita al menos un carácter con distinción de caso.",
    ],
  },
  "str-ljust": {
    de: [
      "Füllt rechts auf, um Text linksbündig auszurichten.",
      "Die Breite zählt Unicode-Codepunkte, nicht sichtbare Terminalspalten.",
    ],
    fr: [
      "Ajoute du remplissage à droite pour aligner le texte à gauche.",
      "La largeur compte les points de code Unicode, pas les colonnes affichées dans un terminal.",
    ],
    es: [
      "Añade relleno a la derecha para alinear el texto a la izquierda.",
      "La anchura cuenta puntos de código Unicode, no columnas visibles del terminal.",
    ],
  },
  "str-rjust": {
    de: [
      "Füllt links auf, um Text rechtsbündig auszurichten.",
      "Anders als zfill behandelt rjust ein führendes Vorzeichen nicht besonders.",
    ],
    fr: [
      "Ajoute du remplissage à gauche pour aligner le texte à droite.",
      "Contrairement à zfill, rjust ne traite pas spécialement un signe initial.",
    ],
    es: [
      "Añade relleno a la izquierda para alinear el texto a la derecha.",
      "A diferencia de zfill, rjust no trata de forma especial un signo inicial.",
    ],
  },
  "str-maketrans": {
    de: [
      "Erstellt eine Zeichenersetzungstabelle für translate.",
      "Zwei Zeichenketten müssen gleich lang sein. Eine dritte nennt zu löschende Zeichen. Dies ist eine statische Methode.",
    ],
    fr: [
      "Crée une table de remplacement de caractères pour translate.",
      "Deux chaînes doivent avoir la même longueur. Une troisième indique les caractères à supprimer. C’est une méthode statique.",
    ],
    es: [
      "Crea una tabla de sustitución de caracteres para translate.",
      "Dos cadenas deben tener la misma longitud. Una tercera indica caracteres que se eliminarán. Es un método estático.",
    ],
  },
  "str-removeprefix": {
    de: [
      "Entfernt ein exaktes Präfix einmal, sofern vorhanden.",
      "Anders als lstrip wird das ganze Präfix verglichen, keine Zeichenmenge.",
    ],
    fr: [
      "Retire une fois un préfixe exact s’il est présent.",
      "Contrairement à lstrip, compare le préfixe entier, pas un ensemble de caractères.",
    ],
    es: [
      "Elimina una vez un prefijo exacto si está presente.",
      "A diferencia de lstrip, compara el prefijo completo, no un conjunto de caracteres.",
    ],
  },
  "str-removesuffix": {
    de: [
      "Entfernt ein exaktes Suffix einmal, sofern vorhanden.",
      "Ein fehlendes oder leeres Suffix lässt den Textwert unverändert.",
    ],
    fr: [
      "Retire une fois un suffixe exact s’il est présent.",
      "Un suffixe absent ou vide laisse la valeur du texte inchangée.",
    ],
    es: [
      "Elimina una vez un sufijo exacto si está presente.",
      "Un sufijo ausente o vacío deja el valor del texto sin cambios.",
    ],
  },
  "str-rfind": {
    de: [
      "Liefert die Position des letzten Treffers oder -1.",
      "Behandle -1 nicht als gültigen Trefferindex: Als Index würde es das letzte Zeichen auswählen.",
    ],
    fr: [
      "Renvoie la position de la dernière correspondance, ou -1.",
      "Ne traite pas -1 comme un indice de correspondance valide : il sélectionnerait le dernier caractère.",
    ],
    es: [
      "Devuelve la posición de la última coincidencia, o -1.",
      "No trates -1 como un índice de coincidencia válido: seleccionaría el último carácter.",
    ],
  },
  "str-rindex": {
    de: [
      "Liefert die Position des letzten Treffers oder löst ValueError aus.",
      "Verwende rfind, wenn ein fehlender Treffer zu erwarten ist.",
    ],
    fr: [
      "Renvoie la position de la dernière correspondance ou lève ValueError.",
      "Utilise rfind si l’absence de correspondance est normale.",
    ],
    es: [
      "Devuelve la posición de la última coincidencia o lanza ValueError.",
      "Usa rfind si es normal que no haya coincidencia.",
    ],
  },
  "str-rpartition": {
    de: [
      "Teilt am letzten Trennzeichen in drei Teile.",
      "Ohne Treffer lautet das Ergebnis ('', '', original), anders als bei partition.",
    ],
    fr: [
      "Découpe au dernier séparateur en trois parties.",
      "Sans correspondance, renvoie ('', '', original), contrairement à partition.",
    ],
    es: [
      "Divide por el último separador en tres partes.",
      "Sin coincidencia devuelve ('', '', original), a diferencia de partition.",
    ],
  },
  "str-rsplit": {
    de: [
      "Teilt Text von rechts, wenn die Zahl der Teilungen begrenzt ist.",
      "Ohne Begrenzung ist das Ergebnis bei gleichem Trennzeichen identisch zu split.",
    ],
    fr: [
      "Découpe depuis la droite lorsque le nombre de découpes est limité.",
      "Sans limite et avec le même séparateur, le résultat est identique à split.",
    ],
    es: [
      "Divide desde la derecha cuando se limita el número de divisiones.",
      "Sin límite y con el mismo separador, el resultado coincide con split.",
    ],
  },
  "str-splitlines": {
    de: [
      "Teilt Text an Zeilengrenzen und kann Zeilenenden beibehalten.",
      "Ein abschließender Zeilenumbruch erzeugt keine zusätzliche Leerzeile. Leerer Text ergibt [].",
    ],
    fr: [
      "Découpe le texte aux limites de lignes, avec conservation optionnelle des fins de ligne.",
      "Un saut de ligne final ne crée pas de ligne vide supplémentaire. Un texte vide donne [].",
    ],
    es: [
      "Divide el texto en líneas y permite conservar sus terminaciones.",
      "Un salto de línea final no crea una línea vacía adicional. Un texto vacío da [].",
    ],
  },
  "str-swapcase": {
    de: [
      "Vertauscht Groß- und Kleinbuchstaben.",
      "Bei Unicode stellt zweimaliges Anwenden nicht immer das Original wieder her.",
    ],
    fr: [
      "Inverse les majuscules et les minuscules.",
      "Avec Unicode, appliquer la méthode deux fois ne restitue pas toujours l’original.",
    ],
    es: [
      "Intercambia mayúsculas y minúsculas.",
      "Con Unicode, aplicarlo dos veces no siempre recupera el original.",
    ],
  },
  "str-translate": {
    de: [
      "Ersetzt oder löscht Zeichen anhand einer Ersetzungstabelle.",
      "Tabellenschlüssel sind Unicode-Codepunkte. str.maketrans wandelt Zeichenschlüssel für dich um.",
    ],
    fr: [
      "Remplace ou supprime des caractères selon une table de correspondance.",
      "Les clés sont des points de code Unicode. str.maketrans convertit les caractères pour toi.",
    ],
    es: [
      "Sustituye o elimina caracteres según una tabla de correspondencias.",
      "Las claves son puntos de código Unicode. str.maketrans convierte las claves de caracteres por ti.",
    ],
  },
  "str-zfill": {
    de: [
      "Füllt Zahlentext nach einem möglichen Vorzeichen mit führenden Nullen auf.",
      "Liefert Text, keine Ganzzahl. Die Breite schließt das Vorzeichen ein.",
    ],
    fr: [
      "Complète un texte numérique avec des zéros après un éventuel signe initial.",
      "Renvoie du texte, pas un entier. La largeur inclut le signe.",
    ],
    es: [
      "Rellena texto numérico con ceros después de un posible signo inicial.",
      "Devuelve texto, no un entero. La anchura incluye el signo.",
    ],
  },
  "set-add": {
    de: [
      "Fügt ein einzelnes Element ohne Duplikate zur Menge hinzu.",
      "Das Element muss hashbar sein; eine Liste ist es nicht. Gibt None zurück.",
    ],
    fr: [
      "Ajoute un élément à l’ensemble sans créer de doublon.",
      "L’élément doit être hachable ; une liste ne l’est pas. Renvoie None.",
    ],
    es: [
      "Añade un elemento al conjunto sin crear duplicados.",
      "El elemento debe admitir hash; una lista no lo admite. Devuelve None.",
    ],
  },
  "set-remove": {
    de: [
      "Entfernt ein Element oder löst KeyError aus, wenn es fehlt.",
      "Verwende discard, wenn das Fehlen eines Elements normal ist.",
    ],
    fr: [
      "Retire un élément ou lève KeyError s’il est absent.",
      "Utilise discard si l’absence de l’élément est normale.",
    ],
    es: [
      "Elimina un elemento o lanza KeyError si no existe.",
      "Usa discard si es normal que el elemento no exista.",
    ],
  },
  "set-discard": {
    de: [
      "Entfernt ein vorhandenes Element, ohne bei dessen Fehlen einen Fehler auszulösen.",
      "Gibt immer None zurück, unabhängig davon, ob etwas entfernt wurde.",
    ],
    fr: [
      "Retire un élément présent sans erreur s’il est absent.",
      "Renvoie toujours None, qu’un élément ait été retiré ou non.",
    ],
    es: [
      "Elimina un elemento si existe, sin error si está ausente.",
      "Siempre devuelve None, se haya eliminado un elemento o no.",
    ],
  },
  "set-pop": {
    de: [
      "Entfernt und liefert ein beliebiges Element der Menge.",
      "Keine garantierte Zufallsauswahl. Eine leere Menge löst KeyError aus.",
    ],
    fr: [
      "Retire et renvoie un élément arbitraire de l’ensemble.",
      "Ce n’est pas un tirage aléatoire garanti. Un ensemble vide provoque KeyError.",
    ],
    es: [
      "Elimina y devuelve un elemento arbitrario del conjunto.",
      "No garantiza una selección aleatoria. Un conjunto vacío provoca KeyError.",
    ],
  },
  "set-clear": {
    de: [
      "Entfernt alle Elemente aus derselben Menge.",
      "Andere Referenzen sehen die Änderung ebenfalls. Gibt None zurück.",
    ],
    fr: [
      "Retire tous les éléments du même ensemble.",
      "Les autres références voient aussi le changement. Renvoie None.",
    ],
    es: [
      "Elimina todos los elementos del mismo conjunto.",
      "Las otras referencias también ven el cambio. Devuelve None.",
    ],
  },
  "set-copy": {
    de: [
      "Erstellt eine flache Kopie der Menge.",
      "Die Menge ist neu, die Elementobjekte werden nicht kopiert.",
    ],
    fr: [
      "Crée une copie superficielle de l’ensemble.",
      "L’ensemble est nouveau, mais les objets qu’il contient ne sont pas copiés.",
    ],
    es: [
      "Crea una copia superficial del conjunto.",
      "El conjunto es nuevo, pero los objetos que contiene no se copian.",
    ],
  },
  "set-update": {
    de: [
      "Fügt die Elemente iterierbarer Objekte zur vorhandenen Menge hinzu.",
      "Eine Zeichenkette liefert einzelne Zeichen. Für eine neue Menge verwende union.",
    ],
    fr: [
      "Ajoute les éléments d’itérables à l’ensemble existant.",
      "Une chaîne fournit ses caractères séparément. Pour un nouvel ensemble, utilise union.",
    ],
    es: [
      "Añade los elementos de iterables al conjunto existente.",
      "Una cadena aporta caracteres por separado. Para un conjunto nuevo, usa union.",
    ],
  },
  "set-union": {
    de: [
      "Sammelt alle eindeutigen Elemente der Eingaben in einer neuen Menge.",
      "Das Original bleibt unverändert. Anders als der Operator | akzeptiert die Methode beliebige iterierbare Objekte.",
    ],
    fr: [
      "Rassemble tous les éléments uniques des entrées dans un nouvel ensemble.",
      "L’original reste intact. Contrairement à l’opérateur |, la méthode accepte tout itérable.",
    ],
    es: [
      "Reúne todos los elementos únicos de las entradas en un conjunto nuevo.",
      "El original no cambia. A diferencia del operador |, el método acepta cualquier iterable.",
    ],
  },
  "set-intersection": {
    de: [
      "Liefert eine neue Menge mit den Elementen, die in allen Eingaben vorkommen.",
      "Das Original bleibt unverändert. Ohne gemeinsame Elemente entsteht eine leere Menge.",
    ],
    fr: [
      "Renvoie un nouvel ensemble des éléments présents dans toutes les entrées.",
      "L’original reste inchangé. Sans élément commun, le résultat est un ensemble vide.",
    ],
    es: [
      "Devuelve un conjunto nuevo con los elementos presentes en todas las entradas.",
      "El original no cambia. Sin elementos comunes, el resultado es un conjunto vacío.",
    ],
  },
  "set-difference": {
    de: [
      "Liefert eine neue Menge mit Elementen, die in den anderen Eingaben fehlen.",
      "Die Richtung zählt: a.difference(b) und b.difference(a) können verschieden sein.",
    ],
    fr: [
      "Renvoie un nouvel ensemble des éléments absents des autres entrées.",
      "Le sens compte : a.difference(b) et b.difference(a) peuvent différer.",
    ],
    es: [
      "Devuelve un conjunto nuevo con los elementos ausentes de las otras entradas.",
      "La dirección importa: a.difference(b) y b.difference(a) pueden ser distintos.",
    ],
  },
  "set-issubset": {
    de: [
      "Prüft, ob jedes eigene Element in der anderen Eingabe enthalten ist.",
      "Gleiche Mengen ergeben ebenfalls True. Für eine echte Teilmenge verwende <.",
    ],
    fr: [
      "Vérifie que chaque élément de cet ensemble est présent dans l’autre entrée.",
      "Des ensembles égaux donnent aussi True. Pour un sous-ensemble strict, utilise <.",
    ],
    es: [
      "Comprueba si cada elemento propio está presente en la otra entrada.",
      "Los conjuntos iguales también dan True. Para un subconjunto propio, usa <.",
    ],
  },
  "set-issuperset": {
    de: [
      "Prüft, ob diese Menge alle Elemente der anderen Eingabe enthält.",
      "Die Gegenrichtung von issubset. Gleiche Mengen sind eingeschlossen.",
    ],
    fr: [
      "Vérifie que cet ensemble contient tous les éléments de l’autre entrée.",
      "C’est le sens inverse de issubset. Les ensembles égaux sont inclus.",
    ],
    es: [
      "Comprueba si este conjunto contiene todos los elementos de la otra entrada.",
      "Es la relación inversa de issubset. Incluye conjuntos iguales.",
    ],
  },
  "set-isdisjoint": {
    de: [
      "Liefert True, wenn zwei Gruppen keine gemeinsamen Elemente haben.",
      "True bedeutet eine leere Schnittmenge, nicht unbedingt zwei leere Mengen.",
    ],
    fr: [
      "Renvoie True si les deux groupes n’ont aucun élément commun.",
      "True signifie que l’intersection est vide, pas nécessairement les deux ensembles.",
    ],
    es: [
      "Devuelve True si los dos grupos no tienen elementos comunes.",
      "True significa que la intersección está vacía, no necesariamente ambos conjuntos.",
    ],
  },
  "set-symmetric_difference": {
    de: [
      "Liefert Elemente, die in genau einer der beiden Mengen vorkommen.",
      "Doppelte Werte im iterierbaren Objekt schalten die Zugehörigkeit nicht wiederholt um.",
    ],
    fr: [
      "Renvoie les éléments présents dans exactement un des deux ensembles.",
      "Les doublons de l’itérable ne basculent pas l’appartenance à chaque occurrence.",
    ],
    es: [
      "Devuelve los elementos presentes en exactamente uno de los dos conjuntos.",
      "Los duplicados del iterable no alternan la pertenencia en cada aparición.",
    ],
  },
  "set-symmetric_difference_update": {
    de: [
      "Ersetzt diese Menge durch Elemente, die in genau einer der beiden Eingaben vorkommen.",
      "Ändert die ursprüngliche Menge und gibt None zurück.",
    ],
    fr: [
      "Remplace cet ensemble par les éléments présents dans exactement une des deux entrées.",
      "Modifie l’ensemble d’origine et renvoie None.",
    ],
    es: [
      "Reemplaza este conjunto por los elementos presentes en exactamente una de las dos entradas.",
      "Modifica el conjunto original y devuelve None.",
    ],
  },
  "set-difference_update": {
    de: [
      "Entfernt Elemente, die in einer der anderen Eingaben vorkommen.",
      "Fehlende Werte werden ignoriert. Die ursprüngliche Menge wird verändert.",
    ],
    fr: [
      "Retire les éléments présents dans l’une des autres entrées.",
      "Les valeurs absentes sont ignorées. L’ensemble d’origine est modifié.",
    ],
    es: [
      "Elimina los elementos presentes en alguna de las otras entradas.",
      "Ignora los valores ausentes. Modifica el conjunto original.",
    ],
  },
  "set-intersection_update": {
    de: [
      "Behält nur Elemente, die in allen anderen Eingaben vorkommen.",
      "Gibt None zurück. Verwende intersection für eine separate Ergebnismenge.",
    ],
    fr: [
      "Ne conserve que les éléments présents dans toutes les autres entrées.",
      "Renvoie None. Utilise intersection pour obtenir un ensemble distinct.",
    ],
    es: [
      "Conserva solo los elementos presentes en todas las otras entradas.",
      "Devuelve None. Usa intersection para obtener un conjunto separado.",
    ],
  },
  "tuple-count": {
    de: [
      "Zählt die Elemente des Tupels, die dem angegebenen Wert gleichen.",
      "Ohne Treffer ist das Ergebnis 0. Das unveränderliche Tupel wird nur gelesen.",
    ],
    fr: [
      "Compte les éléments du tuple égaux à la valeur indiquée.",
      "Sans correspondance, renvoie 0. Le tuple immuable est seulement lu.",
    ],
    es: [
      "Cuenta los elementos de la tupla iguales al valor indicado.",
      "Sin coincidencias devuelve 0. Solo lee la tupla inmutable.",
    ],
  },
  "tuple-index": {
    de: [
      "Liefert die erste Position eines Werts im Tupel.",
      "Fehlt der Wert, entsteht ValueError. Bei Wiederholungen wird nur die erste Position geliefert.",
    ],
    fr: [
      "Renvoie la première position d’une valeur dans le tuple.",
      "Lève ValueError si la valeur manque. En cas de doublons, seule la première position est renvoyée.",
    ],
    es: [
      "Devuelve la primera posición de un valor en la tupla.",
      "Lanza ValueError si falta el valor. Con duplicados solo devuelve la primera posición.",
    ],
  },
};

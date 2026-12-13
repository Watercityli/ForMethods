import { getMethodById } from "@/lib/methods";
type Side = {
  id?: string;
  title: string;
  en: string;
  tr: string;
  code: string;
};
export const comparisons: { id: string; sides: [Side, Side] }[] = [
  {
    id: "append-extend",
    sides: [
      {
        id: "list-append",
        title: "append()",
        en: "Add one object, even if that object is another list.",
        tr: "Başka bir liste olsa bile tek bir nesne eklemek için.",
        code: "items = [1, 2]\nitems.append([3, 4])\nprint(items)",
      },
      {
        id: "list-extend",
        title: "extend()",
        en: "Add every item from an iterable to the same list.",
        tr: "Bir iterable içindeki elemanları tek tek eklemek için.",
        code: "items = [1, 2]\nitems.extend([3, 4])\nprint(items)",
      },
    ],
  },
  {
    id: "remove-pop",
    sides: [
      {
        id: "list-remove",
        title: "remove()",
        en: "You know the value to remove. Returns None.",
        tr: "Silinecek değeri biliyorsan. None döndürür.",
        code: "items = [10, 20, 30]\nprint(items.remove(20))\nprint(items)",
      },
      {
        id: "list-pop",
        title: "pop()",
        en: "You know the position, or want the last value. Returns the removed item.",
        tr: "Konumu biliyorsan veya son elemanı istiyorsan. Silinen elemanı döndürür.",
        code: "items = [10, 20, 30]\nprint(items.pop())\nprint(items)",
      },
    ],
  },
  {
    id: "sort-sorted",
    sides: [
      {
        id: "list-sort",
        title: "list.sort()",
        en: "Reorder the existing list. Returns None.",
        tr: "Mevcut listeyi sıralamak için. None döndürür.",
        code: "items = [3, 1, 2]\nprint(items.sort())\nprint(items)",
      },
      {
        title: "sorted()",
        en: "A built-in function: create a new sorted list from any iterable.",
        tr: "Yerleşik fonksiyon: bir iterable nesnesinden yeni sıralı liste oluşturur.",
        code: "items = [3, 1, 2]\nprint(sorted(items))\nprint(items)",
      },
    ],
  },
  {
    id: "find-index",
    sides: [
      {
        id: "str-find",
        title: "find()",
        en: "A missing match is expected. Check for -1.",
        tr: "Eşleşme bulunmaması olağansa. -1 sonucunu kontrol et.",
        code: 'print("hello".find("z"))',
      },
      {
        id: "str-index",
        title: "index()",
        en: "Absence is an error: raises ValueError.",
        tr: "Bulunamaması hataysa: ValueError oluşturur.",
        code: 'try:\n    print("hello".index("z"))\nexcept ValueError as error:\n    print(type(error).__name__, error)',
      },
    ],
  },
  {
    id: "get-brackets",
    sides: [
      {
        id: "dict-get",
        title: "get()",
        en: "Read optional data with a fallback; never inserts.",
        tr: "İsteğe bağlı veriyi varsayılanla oku; ekleme yapmaz.",
        code: 'data = {}\nprint(data.get("name", "Guest"))',
      },
      {
        title: "d[key]",
        en: "Subscription syntax, not a method. A missing key raises KeyError.",
        tr: "Metot değil, indeksleme sözdizimidir. Eksik anahtar KeyError oluşturur.",
        code: 'data = {}\ntry:\n    print(data["name"])\nexcept KeyError as error:\n    print(type(error).__name__, error)',
      },
    ],
  },
  {
    id: "get-setdefault",
    sides: [
      {
        id: "dict-get",
        title: "get()",
        en: "Read a value without inserting a missing key.",
        tr: "Eksik anahtarı eklemeden değer okumak için.",
        code: 'data = {}\nprint(data.get("items", []))\nprint(data)',
      },
      {
        id: "dict-setdefault",
        title: "setdefault()",
        en: "Insert a default if absent, then return the stored value.",
        tr: "Eksikse varsayılanı eklemek ve kayıtlı değeri almak için.",
        code: 'data = {}\ndata.setdefault("items", []).append(1)\nprint(data)',
      },
    ],
  },
  {
    id: "remove-discard",
    sides: [
      {
        id: "set-remove",
        title: "set.remove()",
        en: "The value must exist; otherwise KeyError.",
        tr: "Eleman bulunmalı; yoksa KeyError oluşur.",
        code: "values = {1, 2}\ntry:\n    values.remove(3)\nexcept KeyError as error:\n    print(type(error).__name__, error)",
      },
      {
        id: "set-discard",
        title: "set.discard()",
        en: "Ensure a value is absent, whether it existed or not.",
        tr: "Eleman bulunsa da bulunmasa da sonuçta kümede olmamasını sağlamak için.",
        code: "values = {1, 2}\nvalues.discard(3)\nprint(sorted(values))",
      },
    ],
  },
  {
    id: "split-partition",
    sides: [
      {
        id: "str-split",
        title: "split()",
        en: "Get a list of pieces; separators are omitted.",
        tr: "Ayırıcıları içermeyen bir parça listesi almak için.",
        code: 'print("name=Ada=admin".split("="))',
      },
      {
        id: "str-partition",
        title: "partition()",
        en: "Get exactly three parts around the first separator, including it.",
        tr: "İlk ayırıcı dahil, tam üç parça almak için.",
        code: 'print("name=Ada=admin".partition("="))',
      },
    ],
  },
  {
    id: "lower-casefold",
    sides: [
      {
        id: "str-lower",
        title: "lower()",
        en: "Convert text to lowercase for presentation.",
        tr: "Metni küçük harfli göstermek için.",
        code: 'print("Straße".lower())',
      },
      {
        id: "str-casefold",
        title: "casefold()",
        en: "Normalize for Unicode caseless matching; not locale-specific.",
        tr: "Unicode harf ayrımı olmadan eşleştirme için; dile özgü değildir.",
        code: 'print("Straße".casefold())\nprint("Straße".casefold() == "STRASSE".casefold())',
      },
    ],
  },
];
for (const comparison of comparisons)
  for (const side of comparison.sides)
    if (side.id && !getMethodById(side.id))
      throw new Error(`Broken comparison: ${side.id}`);

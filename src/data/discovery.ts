export const intents = [
  { id: "list-append", en: "add item to list", tr: "listeye eleman ekle" },
  {
    id: "list-extend",
    en: "add multiple items",
    tr: "listeye birden çok eleman ekle",
  },
  { id: "list-pop", en: "remove last item", tr: "son elemanı sil" },
  {
    id: "dict-get",
    en: "dictionary safe access",
    tr: "sözlükten güvenli değer al",
  },
  { id: "str-split", en: "split text", tr: "metni parçalara ayır" },
  {
    id: "set-discard",
    en: "remove item without error",
    tr: "hata vermeden eleman sil",
  },
  {
    id: "str-find",
    en: "search text without error",
    tr: "metinde hata vermeden ara",
  },
];
export const families = {
  add: [
    "list-append",
    "list-extend",
    "list-insert",
    "set-add",
    "set-update",
    "dict-update",
  ],
  remove: [
    "list-remove",
    "list-pop",
    "list-clear",
    "dict-pop",
    "set-remove",
    "set-discard",
  ],
  text: [
    "str-strip",
    "str-lstrip",
    "str-rstrip",
    "str-removeprefix",
    "str-removesuffix",
    "str-casefold",
  ],
  find: ["list-index", "tuple-index", "str-find", "str-index", "dict-get"],
  relationships: [
    "set-issubset",
    "set-issuperset",
    "set-isdisjoint",
    "set-intersection",
    "set-difference",
    "set-symmetric_difference",
  ],
};

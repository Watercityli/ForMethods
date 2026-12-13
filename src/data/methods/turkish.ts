// Educational translations keyed by the shared method identity.
const rows: [string, string, string][] = [
  [
    "list-append",
    "Listenin sonuna tek bir nesne ekler. Listeyi yerinde değiştirir ve None döndürür.",
    "Bir liste eklerseniz elemanları açılmaz; iç içe liste oluşur. Birden çok eleman için extend kullanın.",
  ],
  [
    "list-extend",
    "Bir iterable nesnesindeki elemanları listenin sonuna tek tek ekler.",
    "Metin de iterable olduğundan karakterleri ayrı ayrı eklenir. Sonuç None olur.",
  ],
  [
    "list-insert",
    "Belirtilen konumun önüne tek bir eleman ekler.",
    "Sondan önceki bir konuma eklemek, sonraki elemanların kaydırılmasını gerektirir.",
  ],
  [
    "list-remove",
    "Verilen değere eşit olan ilk elemanı siler.",
    "Değer listede yoksa ValueError oluşur. Konuma göre silmek için pop kullanın.",
  ],
  [
    "list-pop",
    "Belirtilen konumdaki elemanı siler ve döndürür. Varsayılan olarak son elemanı alır.",
    "Boş listede veya geçersiz konumda IndexError oluşur. remove değerle, pop konumla çalışır.",
  ],
  [
    "list-sort",
    "Listeyi yerinde sıralar; None döndürür.",
    "Sonucu listeye atamayın. Yeni bir sıralı liste için yerleşik sorted fonksiyonunu kullanın. Sıralama kararlıdır.",
  ],
  [
    "list-index",
    "Bir değerin ilk bulunduğu konumu döndürür.",
    "Değer yoksa ValueError oluşur. start ve stop arama aralığını sınırlar; sonuç özgün listenin konumudur.",
  ],
  [
    "list-count",
    "Verilen değere eşit elemanların sayısını döndürür.",
    "Değer bulunmazsa sıfır döner. Eşitlik kullanıldığı için True ile 1 eşleşir.",
  ],
  [
    "list-reverse",
    "Listenin mevcut sırasını yerinde tersine çevirir.",
    "Sıralama yapmaz; yalnızca sırayı ters çevirir. Dönüş değeri None olur.",
  ],
  [
    "list-clear",
    "Aynı liste nesnesini koruyarak tüm elemanları siler.",
    "Listeye başka değişkenler de bağlıysa onlar da boş listeyi görür. Yeni liste atamak aynı işlem değildir.",
  ],
  [
    "list-copy",
    "Listenin yüzeysel kopyasını oluşturur.",
    "Dış liste yenidir; iç içe değiştirilebilir nesneler paylaşılır. Bu, derin kopya değildir.",
  ],
  [
    "dict-get",
    "Anahtar varsa değerini, yoksa varsayılan değeri döndürür. Sözlüğe ekleme yapmaz.",
    "Varsayılan değer None olur. Kayıtlı None ile eksik anahtarı ayırmak için özel bir sentinel nesnesi kullanın.",
  ],
  [
    "dict-keys",
    "Sözlüğün anahtarlarını gösteren dinamik bir görünüm döndürür.",
    "Sözlük değişince görünüm de değişir. Sabit bir kopya için list(data.keys()) kullanın.",
  ],
  [
    "dict-values",
    "Sözlüğün değerlerini gösteren dinamik bir görünüm döndürür.",
    "Bu bir liste veya küme değildir. Sözlükte sonradan yapılan değişiklikleri yansıtır.",
  ],
  [
    "dict-items",
    "Anahtar ve değer çiftlerini gösteren dinamik bir görünüm döndürür.",
    "for key, value in data.items() ile çiftleri açabilirsiniz. Gezinirken sözlüğün boyutunu değiştirmeyin.",
  ],
  [
    "dict-update",
    "Başka bir eşlemeden veya çiftlerden gelen verilerle sözlüğü yerinde günceller.",
    "Var olan anahtarların değerleri üzerine yazılır. Metot None döndürür.",
  ],
  [
    "dict-setdefault",
    "Anahtarın değerini döndürür; anahtar yoksa varsayılanı ekler ve döndürür.",
    "get metodundan farklı olarak eksik anahtarı oluşturur. Varsayılan ifade, anahtar zaten varken de değerlendirilir.",
  ],
  [
    "dict-pop",
    "Anahtarı siler ve ona bağlı değeri döndürür.",
    "Anahtar yoksa ve varsayılan verilmemişse KeyError oluşur. Varsayılan değer sözlüğe eklenmez.",
  ],
  [
    "dict-popitem",
    "En son eklenen anahtar-değer çiftini siler ve tuple olarak döndürür.",
    "Boş sözlükte KeyError oluşur. Son giren ilk çıkar davranışı Python 3.7 ve sonrasında garantilidir.",
  ],
  [
    "dict-clear",
    "Sözlükteki tüm kayıtları yerinde siler.",
    "Sözlüğe bağlı diğer değişkenler de boş sözlüğü görür. None döndürür.",
  ],
  [
    "dict-copy",
    "Sözlüğün yüzeysel kopyasını oluşturur.",
    "İç içe listeler gibi değiştirilebilir değerler paylaşılır. Kopyadaki üst düzey anahtarlar bağımsızdır.",
  ],
  [
    "str-split",
    "Metni ayırıcıya göre böler ve parçaları liste olarak döndürür.",
    "Ayırıcı verilmezse ardışık boşluklar birleştirilir. Açık bir ayırıcı verildiğinde boş parçalar korunur; boş ayırıcı ValueError oluşturur.",
  ],
  [
    "str-strip",
    "Metnin iki ucundaki boşlukları veya belirtilen karakterleri kaldırır.",
    "chars bir ön ek veya son ek değil, karakter kümesidir. Metnin ortasındaki karakterler korunur.",
  ],
  [
    "str-lstrip",
    "Metnin sol ucundaki boşlukları veya belirtilen karakterleri kaldırır.",
    "Tam bir ön eki kaldırmak için removeprefix kullanın; lstrip karakterleri tek tek eşleştirir.",
  ],
  [
    "str-rstrip",
    "Metnin sağ ucundaki boşlukları veya belirtilen karakterleri kaldırır.",
    "Tam bir son eki kaldırmak için removesuffix kullanın; rstrip karakter kümesiyle çalışır.",
  ],
  [
    "str-lower",
    "Metnin Unicode kurallarına göre küçük harfli halini döndürür.",
    "Özgün metin değişmez. Dile özgü Türkçe I/ı kurallarını uygulamaz; genel Unicode dönüşümü yapar.",
  ],
  [
    "str-upper",
    "Metnin Unicode kurallarına göre büyük harfli halini döndürür.",
    "Dile özgü Türkçe i/İ dönüşümünü uygulamaz. Bazı karakterler birden çok karaktere dönüşebilir.",
  ],
  [
    "str-replace",
    "Metindeki eşleşmeleri yeni metinle değiştirerek sonucu döndürür.",
    "Özgün metin değişmez. Düzenli ifade değil, tam metin eşleşmesi kullanır.",
  ],
  [
    "str-find",
    "Alt metnin ilk bulunduğu konumu, yoksa -1 döndürür.",
    "Sonucu doğrudan bool gibi kullanmayın: 0 geçerli konumdur, -1 ise bulunamadı demektir.",
  ],
  [
    "str-index",
    "Alt metnin ilk bulunduğu konumu döndürür; yoksa ValueError oluşturur.",
    "Bulunamama durumu olağansa find kullanın. Sadece varlığını denetlemek için in daha açıktır.",
  ],
  [
    "str-startswith",
    "Metnin belirtilen ön ekle başlayıp başlamadığını denetler.",
    "Birden çok ön ek için tuple verebilirsiniz. Düzenli ifade kullanmaz.",
  ],
  [
    "str-endswith",
    "Metnin belirtilen son ekle bitip bitmediğini denetler.",
    "Birden çok son ek için tuple verebilirsiniz. Büyük/küçük harf ayrımı vardır.",
  ],
  [
    "str-join",
    "Metin parçalarını, aralarına ayırıcı koyarak birleştirir.",
    "Metot ayırıcı üzerinde çağrılır. Tüm elemanlar str olmalıdır; sayıları önce dönüştürün.",
  ],
  [
    "str-partition",
    "İlk ayırıcının etrafından bölerek üç parçalı tuple döndürür.",
    "Sonuç her zaman üç parçadır. Ayırıcı yoksa (özgün_metin, '', '') döndürür.",
  ],
  [
    "str-title",
    "Sözcüklerin ilk harfini büyütüp kalan harflerini küçültür.",
    "Dilbilgisel başlık düzenleme yapmaz. Kesme işareti yeni sözcük sınırı sayılabilir.",
  ],
  [
    "str-capitalize",
    "İlk karakteri başlık biçimine, kalan harfleri küçük harfe dönüştürür.",
    "Her sözcüğü ayrı ayrı büyütmez. Özgün metin değişmez.",
  ],
  [
    "str-count",
    "Alt metnin birbiriyle örtüşmeyen tekrarlarının sayısını döndürür.",
    "Örtüşen eşleşmeler sayılmaz. Boş alt metin, karakterler arasındaki sınırları da sayar.",
  ],
  [
    "set-add",
    "Kümeye tek bir eleman ekler; tekrar oluşturmadan yerinde değiştirir.",
    "Eleman hashlenebilir olmalıdır; liste eklenemez. Metot None döndürür.",
  ],
  [
    "set-remove",
    "Verilen elemanı kümeden siler; yoksa KeyError oluşturur.",
    "Elemanın bulunmaması olağansa discard kullanın.",
  ],
  [
    "set-discard",
    "Verilen elemanı varsa kümeden siler; yoksa hata vermez.",
    "Silme gerçekleşse de gerçekleşmese de None döndürür.",
  ],
  [
    "set-pop",
    "Kümeden herhangi bir elemanı siler ve döndürür.",
    "Rastgele seçim garantisi yoktur. Boş kümede KeyError oluşur.",
  ],
  [
    "set-clear",
    "Kümenin tüm elemanlarını yerinde siler.",
    "Kümeye bağlı diğer değişkenler de değişikliği görür. None döndürür.",
  ],
  [
    "set-copy",
    "Kümenin yüzeysel kopyasını oluşturur.",
    "Yeni bir küme oluşur; eleman nesneleri kopyalanmaz.",
  ],
  [
    "set-update",
    "Iterable nesnelerindeki elemanları mevcut kümeye ekler.",
    "Metin verirseniz karakterler ayrı ayrı eklenir. Yeni küme için union kullanın.",
  ],
  [
    "set-union",
    "Tüm girdilerdeki benzersiz elemanları yeni kümede toplar.",
    "Özgün küme değişmez. | operatöründen farklı olarak metot herhangi bir iterable kabul eder.",
  ],
  [
    "set-intersection",
    "Tüm girdilerde ortak bulunan elemanları yeni kümede toplar.",
    "Özgün küme değişmez. Ortak eleman yoksa boş küme döner.",
  ],
  [
    "set-difference",
    "Diğer girdilerde bulunmayan elemanları yeni kümede toplar.",
    "İşlemin yönü önemlidir: a.difference(b) ile b.difference(a) farklı olabilir.",
  ],
  [
    "set-issubset",
    "Kümedeki her elemanın diğer girdide bulunup bulunmadığını denetler.",
    "Eşit kümeler için de True döner. Gerçek alt küme için < operatörünü kullanın.",
  ],
  [
    "set-issuperset",
    "Diğer girdideki tüm elemanların bu kümede bulunup bulunmadığını denetler.",
    "issubset ile aynı ilişkiye karşı yönden bakar. Eşit kümeler de kapsanır.",
  ],
  [
    "set-isdisjoint",
    "İki grubun ortak elemanı yoksa True döndürür.",
    "True, kümelerin boş olduğunu değil, kesişimlerinin boş olduğunu belirtir.",
  ],
  [
    "tuple-count",
    "Tuple içindeki verilen değere eşit elemanların sayısını döndürür.",
    "Değer bulunmazsa sıfır döner. Tuple değiştirilemez; bu işlem yalnızca okur.",
  ],
  [
    "tuple-index",
    "Tuple içinde değerin ilk bulunduğu konumu döndürür.",
    "Değer yoksa ValueError oluşur. Tekrarlanan değerlerin yalnızca ilk konumu döner.",
  ],
];
export const turkishMethods = Object.fromEntries(
  rows.map(([id, summary, note]) => [
    id,
    { summary, description: summary, gotchas: [note] },
  ]),
);

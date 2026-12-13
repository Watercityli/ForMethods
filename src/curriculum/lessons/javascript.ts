import { bi } from "@/lib/reference";
import type { CurriculumLesson } from "../types";
import { programming } from "./javascript/programming";
import { values } from "./javascript/values";
import { control } from "./javascript/control";
import { functions } from "./javascript/functions";
import { sequences } from "./javascript/sequences";
import { objects } from "./javascript/objects";
import { collections } from "./javascript/collections";
import { errors } from "./javascript/errors";
import { iteration } from "./javascript/iteration";
import { asynchronous } from "./javascript/asynchronous";
import { modules } from "./javascript/modules";
import { browser } from "./javascript/browser";
import { advanced } from "./javascript/advanced";

const existingLessons: CurriculumLesson[] = [
  {
    id: "javascript:foundations:let-const", technology: "javascript", category: "foundations", slug: "let-const",
    type: "syntax", difficulty: "beginner", order: 1,
    title: bi("Variables with let and const", "let ve const ile değişkenler"),
    summary: bi("Name values and choose whether a binding should be reassigned.", "Değerlere ad verin ve bağın yeniden atanıp atanmayacağını seçin."),
    what: bi("A variable binding associates a name with a value. let permits later assignment to the same name. const requires an initial value and prevents reassignment of that binding. Both are block-scoped: a name declared inside a pair of braces is available within that block.", "Değişken bağı bir adı değerle ilişkilendirir. let aynı ada sonradan atama yapılmasına izin verir. const başlangıç değeri ister ve bağın yeniden atanmasını engeller. İkisi de blok kapsamlıdır: süslü parantez içinde bildirilen ad o blokta kullanılabilir."),
    why: bi("Names make changing values such as scores and quantities readable. Choosing const for a value you do not reassign documents your intent and lets an accidental reassignment fail immediately. Use let when your algorithm actually updates the binding.", "Adlar puan ve adet gibi değişen değerleri okunabilir yapar. Yeniden atamadığınız bir değer için const seçmek amacınızı belgeler ve yanlış yeniden atamanın hemen hata vermesini sağlar. Algoritmanız bağı gerçekten güncelliyorsa let kullanın."),
    how: bi("Declare before reading: let score = 10; then score = score + 3; evaluates the old value before assigning the result. const protects the binding, not the contents of an object or array. A const array can still receive new items through push(). Reading let or const before its declaration raises ReferenceError.", "Okumadan önce bildirin: let score = 10; ardından score = score + 3; eski değeri hesaplayıp sonucu atar. const nesnenin veya dizinin içeriğini değil bağı korur. const dizisine push() ile eleman eklenebilir. let veya const bildiriminden önce okumak ReferenceError üretir."),
    syntax: "const name = expression;\nlet changingName = expression;\nchangingName = anotherExpression;",
    commonMistakes: [
      bi("const does not freeze an object. Mutating its properties and reassigning the variable are different operations.", "const nesneyi dondurmaz. Özelliklerini değiştirmek ile değişkeni yeniden atamak farklı işlemlerdir."),
      bi("A const declaration needs an initializer. Use let for a binding whose initial value is assigned later.", "const bildirimi başlangıç değeri ister. İlk değeri daha sonra atanan bağ için let kullanın."),
      bi("Names are case-sensitive: score and Score are different identifiers. Prefer one consistent naming style.", "Adlar büyük/küçük harfe duyarlıdır: score ve Score farklı tanımlayıcılardır. Tutarlı bir adlandırma tarzı seçin."),
    ],
    prerequisites: ["javascript:programming:scripts-and-strict"], related: ["javascript:foundations:primitive-types", "javascript:foundations:basic-operators", "javascript:array:push", "javascript:object:freeze"],
    keywords: ["let", "const", "variable", "assignment", "block scope", "değişken", "atama", "blok kapsamı"],
    examples: [
      { id: "changing-score", title: bi("Update a score", "Puanı güncelleyin"),
        explanation: bi("The player name is not reassigned, so it uses const. The score changes, so it uses let. console.log sends the values to the existing Worker’s captured output.", "Oyuncu adı yeniden atanmaz; bu nedenle const kullanılır. Puan değişir ve let kullanır. console.log değerleri mevcut Worker’ın yakaladığı çıktıya gönderir."),
        code: "const player = 'Ada';\nlet score = 10;\nconsole.log(player, score);\nscore = score + 3;\nconsole.log(player, score);", runtime: "native-worker", executable: true,
        expectedOutput: { kind: "stdout", value: "Ada 10\nAda 13" } },
      { id: "const-array", title: bi("Change a const array’s contents", "const dizisinin içeriğini değiştirin"),
        explanation: bi("push changes the same array rather than assigning a different array to tasks. const permits this mutation. The try/catch demonstrates that replacing the binding is a TypeError without stopping the rest of the example.", "push tasks adına farklı dizi atamak yerine aynı diziyi değiştirir. const bu değişime izin verir. try/catch, örneğin kalanını durdurmadan bağı değiştirmenin TypeError olduğunu gösterir."),
        code: "const tasks = ['learn'];\ntasks.push('try');\nconsole.log(tasks);\ntry {\n  tasks = ['build'];\n} catch (error) {\n  console.log(error.name);\n}\nconsole.log(tasks);", runtime: "native-worker", executable: true,
        expectedOutput: { kind: "stdout", value: '["learn", "try"]\nTypeError\n["learn", "try"]' } },
    ],
  },
  {
    id: "javascript:foundations:primitive-types", technology: "javascript", category: "foundations", slug: "primitive-types",
    type: "concept", difficulty: "beginner", order: 2,
    title: bi("Primitive value types", "İlkel değer türleri"),
    summary: bi("Recognize number, string, boolean, undefined, null, bigint, and symbol values.", "number, string, boolean, undefined, null, bigint ve symbol değerlerini tanıyın."),
    what: bi("JavaScript has seven primitive types: number, string, boolean, undefined, null, bigint, and symbol. Primitive values are immutable. number represents both ordinary integers and floating-point values; bigint represents integers of arbitrary precision. Arrays and ordinary objects are not primitives.", "JavaScript’te yedi ilkel tür bulunur: number, string, boolean, undefined, null, bigint ve symbol. İlkel değerler değişmezdir. number hem sıradan tamsayıları hem kayan noktalı değerleri; bigint ise isteğe bağlı hassasiyette tamsayıları temsil eder. Diziler ve sıradan nesneler ilkel değildir."),
    why: bi("The type of a value changes the meaning of an operation. For example, + can add numbers or join text. Checking values before calculation prevents a displayed digit from being mistaken for a numeric value. Distinguishing null from undefined also makes missing data easier to explain.", "Değerin türü işlemin anlamını değiştirir. Örneğin + sayıları toplar veya metin birleştirir. Hesap öncesinde değerleri denetlemek görünen bir rakamın sayısal değer sanılmasını önler. null ile undefined ayrımı eksik veriyi açıklamayı da kolaylaştırır."),
    how: bi("typeof reports most types directly, but typeof null is the historical result 'object'; check value === null explicitly. A declared variable without an assigned value is undefined. Number(text) performs an explicit conversion and may produce NaN for invalid input. BigInt literals end with n and cannot be mixed with number in ordinary arithmetic without conversion.", "typeof çoğu türü doğrudan bildirir; ancak typeof null tarihsel olarak 'object' sonucunu verir. null için value === null denetimi yapın. Değer atanmamış bildirilen değişken undefined olur. Number(text) açık dönüşüm yapar ve geçersiz girdide NaN üretebilir. BigInt sabitleri n ile biter; sıradan aritmetikte dönüşüm olmadan number ile karıştırılamaz."),
    syntax: "typeof value\nvalue === null\nNumber(text)\n123n",
    commonMistakes: [
      bi("typeof null does not mean null is an ordinary object. Use strict comparison with null for an absence check.", "typeof null sonucu null’un sıradan nesne olduğu anlamına gelmez. Yokluk denetiminde null ile sıkı karşılaştırma yapın."),
      bi("NaN is a number-type value, but NaN === NaN is false. Number.isNaN(value) is the explicit check for this failed numeric result.", "NaN number türündedir, fakat NaN === NaN false olur. Başarısız sayısal sonuç için açık denetim Number.isNaN(value) şeklindedir."),
      bi("A primitive binding can be reassigned with let, but that does not mutate the old primitive value.", "İlkel değere bağlı ad let ile yeniden atanabilir; bu eski ilkel değeri değiştirmez."),
    ],
    prerequisites: ["javascript:foundations:let-const"], related: ["javascript:foundations:let-const", "javascript:foundations:basic-operators", "javascript:array:includes"],
    keywords: ["primitive", "typeof", "number", "string", "boolean", "undefined", "null", "bigint", "symbol", "ilkel", "veri türü", "dönüşüm"],
    examples: [
      { id: "inspect-primitives", title: bi("Inspect all seven primitives", "Yedi ilkel türü inceleyin"),
        explanation: bi("typeof shows each representation, including null’s special historical result. The last strict comparison proves the value is null instead of relying on typeof.", "typeof her temsili ve null’un özel tarihsel sonucunu gösterir. Son sıkı karşılaştırma typeof’a güvenmek yerine değerin null olduğunu doğrular."),
        code: "console.log(typeof 12);\nconsole.log(typeof '12');\nconsole.log(typeof true);\nconsole.log(typeof undefined);\nconsole.log(typeof null);\nconsole.log(typeof 12n);\nconsole.log(typeof Symbol('id'));\nconsole.log(null === null);", runtime: "native-worker", executable: true,
        expectedOutput: { kind: "stdout", value: "number\nstring\nboolean\nundefined\nobject\nbigint\nsymbol\ntrue" } },
      { id: "explicit-number", title: bi("Convert and validate a quantity", "Adedi dönüştürün ve doğrulayın"),
        explanation: bi("Explicit conversion turns the text '3' into a number before addition. Invalid text becomes NaN, which is detected with Number.isNaN instead of compared to itself.", "Açık dönüşüm toplama öncesinde '3' metnini sayıya çevirir. Geçersiz metin NaN olur; kendiyle karşılaştırmak yerine Number.isNaN ile saptanır."),
        code: "const text = '3';\nconsole.log(text + 2);\nconsole.log(Number(text) + 2);\nconst invalid = Number('three');\nconsole.log(Number.isNaN(invalid));", runtime: "native-worker", executable: true,
        expectedOutput: { kind: "stdout", value: "32\n5\ntrue" } },
    ],
  },
  {
    id: "javascript:foundations:basic-operators", technology: "javascript", category: "foundations", slug: "basic-operators",
    type: "syntax", difficulty: "beginner", order: 3,
    title: bi("Basic operators and expressions", "Temel işleçler ve ifadeler"),
    summary: bi("Calculate, compare, and combine conditions using explicit value types.", "Açık değer türleri kullanarak hesaplayın, karşılaştırın ve koşulları birleştirin."),
    what: bi("An operator combines values into an expression. +, -, *, /, and % perform arithmetic on number values; === compares values without coercion; > and <= compare order; &&, ||, and ! express logical conditions. Assignment = stores an expression result and is distinct from a comparison.", "İşleç, değerleri bir ifadede birleştirir. +, -, *, / ve % number değerleriyle aritmetik yapar; === tür dönüştürmeden karşılaştırır; > ve <= sıra karşılaştırır; &&, || ve ! mantıksal koşulları ifade eder. Atama = ifadenin sonucunu saklar ve karşılaştırmadan farklıdır."),
    why: bi("Expressions turn named data into decisions and useful results. A total combines a price and quantity; an eligibility condition combines a minimum age and an active membership. Parentheses and explicit conversions make the intended rules clear to the next reader.", "İfadeler adlandırılmış veriyi kararlara ve yararlı sonuçlara dönüştürür. Toplam fiyat ile adedi; uygunluk koşulu asgari yaş ile etkin üyeliği birleştirir. Parantezler ve açık dönüşümler amaçlanan kuralları sonraki okuyucu için belirginleştirir."),
    how: bi("Multiplication and division bind more tightly than addition and subtraction. Use parentheses to choose another grouping. / can produce a fractional number; % gives a remainder, not a percentage. Prefer === and !== for comparisons. Logical operators short-circuit and return operands, so a general a && b expression does not always produce a boolean; the examples below deliberately use boolean conditions.", "Çarpma ve bölme toplama ve çıkarmadan önce bağlanır. Farklı gruplama için parantez kullanın. / kesirli sayı üretebilir; % yüzde değil kalanı verir. Karşılaştırmada === ve !== tercih edin. Mantıksal işleçler kısa devre yapar ve operand döndürür; genel a && b ifadesi her zaman boolean üretmez. Aşağıdaki örnekler bilinçli olarak boolean koşullar kullanır."),
    syntax: "(price + fee) * quantity\nvalue === expected\nconditionA && conditionB",
    commonMistakes: [
      bi("The + operator joins text if a string is involved. Convert numeric text before calculating instead of relying on coercion.", "İşleme metin katılırsa + metin birleştirir. Tür zorlamasına güvenmek yerine hesap öncesinde sayısal metni dönüştürün."),
      bi("= assigns a value; === compares. Confusing them can change data while a condition is being evaluated.", "= değer atar; === karşılaştırır. Karıştırmak, koşul değerlendirilirken veriyi değiştirebilir."),
      bi("Floating-point arithmetic can be approximate. For example 0.1 + 0.2 is not exactly 0.3; do not treat strict equality as a general decimal-tolerance check.", "Kayan noktalı aritmetik yaklaşık olabilir. Örneğin 0.1 + 0.2 tam olarak 0.3 değildir; sıkı eşitliği genel ondalık tolerans denetimi saymayın."),
    ],
    prerequisites: ["javascript:foundations:let-const", "javascript:foundations:primitive-types"], related: ["javascript:foundations:primitive-types", "javascript:math:round", "javascript:array:filter"],
    keywords: ["operator", "expression", "arithmetic", "comparison", "strict equality", "işleç", "operatör", "ifade", "karşılaştırma", "mantık"],
    examples: [
      { id: "group-arithmetic", title: bi("Group arithmetic deliberately", "Aritmetiği bilinçli gruplayın"),
        explanation: bi("The first expression multiplies before adding. The second groups the addition first. Division can produce a fractional value, and remainder tells how much is left after whole-number division.", "İlk ifade toplamadan önce çarpar. İkincisi önce toplamayı gruplar. Bölme kesirli değer üretebilir; kalan ise tamsayılı bölmeden artanı gösterir."),
        code: "console.log(2 + 3 * 4);\nconsole.log((2 + 3) * 4);\nconsole.log(7 / 2);\nconsole.log(7 % 2);\nconsole.log(3 === '3');", runtime: "native-worker", executable: true,
        expectedOutput: { kind: "stdout", value: "14\n20\n3.5\n1\nfalse" } },
      { id: "eligibility", title: bi("Combine an eligibility rule", "Uygunluk kuralını birleştirin"),
        explanation: bi("The comparisons produce booleans, then && requires both conditions. Reassigning membership changes the combined result. ! explicitly reverses a boolean condition.", "Karşılaştırmalar boolean üretir; && iki koşulu da gerektirir. Üyeliğin yeniden atanması birleşik sonucu değiştirir. ! boolean koşulu açıkça ters çevirir."),
        code: "const age = 20;\nlet activeMember = true;\nconsole.log(age >= 18 && activeMember);\nactiveMember = false;\nconsole.log(age >= 18 && activeMember);\nconsole.log(!activeMember);", runtime: "native-worker", executable: true,
        expectedOutput: { kind: "stdout", value: "true\nfalse\ntrue" } },
    ],
  },
];

const authored = [
  ...programming, ...values, ...control, ...functions, ...sequences,
  ...objects, ...collections, ...errors, ...iteration, ...asynchronous,
  ...modules, ...browser, ...advanced,
];
const identities = new Map([
  ...existingLessons.map(lesson => [lesson.slug, lesson.id] as const),
  ...authored.map(lesson => [lesson.slug, `javascript:${lesson.category}:${lesson.slug}`] as const),
]);
if (identities.size !== existingLessons.length + authored.length) throw new Error("Duplicate JavaScript lesson slug");
const resolve = (identity: string) => {
  if (identity.startsWith("javascript:")) return identity;
  const id = identities.get(identity);
  if (!id) throw new Error(`Unresolved JavaScript lesson relationship: ${identity}`);
  return id;
};

import { applyPractices } from "../practice/authoring";
import { javascriptPractices } from "../practice/javascript";
// Source order preserves the three original lesson objects. Published navigation
// comes exclusively from the explicitly authored, interleaved Learn plan.
export const JAVASCRIPT_LESSONS: CurriculumLesson[] = applyPractices([
  ...existingLessons,
  ...authored.map(({ requires, links, ...lesson }, index): CurriculumLesson => ({
    ...lesson, id: identities.get(lesson.slug)!, technology: "javascript", type: "concept", order: index + 100,
    prerequisites: requires.map(resolve), related: [...new Set([...requires, ...(links ?? [])].map(resolve))],
    examples: lesson.examples.map((example, exampleIndex) => ({ ...example, id: `${lesson.slug}-${exampleIndex + 1}` })),
  })),
], javascriptPractices);

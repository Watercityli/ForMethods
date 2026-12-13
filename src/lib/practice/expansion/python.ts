import type { PracticeContract } from "../types";
import {behavior} from "./helpers";
export const expansion:Record<string,PracticeContract>={
 "python:dict:dictionary-basics":behavior("Guest\nFalse",["profile == {'name': 'Ada'}", "Keep the profile unchanged without a nickname key.", "profile değişmesin ve nickname anahtarı eklenmesin."]),
 "python:modules:structured-data":behavior('{"item": "tea", "quantity": 3}',["order == {'item': 'tea', 'quantity': 3} and type(order['quantity']) is int", "Quantity must be a JSON-compatible integer in the updated record.", "Güncellenen kayıtta quantity, JSON uyumlu tamsayı olmalı."]),
 "python:advanced:closures-decorators":behavior("15",["callable(offset(0)) and offset(0)(7) == 7 and offset(-4)(2) == -2 and offset(8)(-3) == 5", "The returned functions must apply their own captured offsets.", "Dönen fonksiyonlar kendi yakaladıkları ofseti uygulamalı."],["(lambda a,b: a(1)==3 and b(1)==10 and a(0)==2)(offset(2), offset(9))", "Different factories must keep independent captured state.", "Farklı fabrikalar bağımsız yakalanmış durum tutmalı."]),
 "python:modules:math-random":behavior("True",["close_total(0.1,0.2,0.3) is True and close_total(1,2,4) is False and close_total(-2,2,0) is True and close_total(0,0,0.01) is False", "Check rounding, unequal totals, negatives and a near-zero mismatch.", "Yuvarlama, farklı toplam, negatifler ve sıfıra yakın farkı denetleyin."]),
 "python:modules:dates-iteration":behavior("2024-02-29",["next_day('2024-02-28') == '2024-02-29' and next_day('2024-02-29') == '2024-03-01' and next_day('2023-12-31') == '2024-01-01'", "Advance one calendar day across leap-day and year boundaries.", "Artık gün ve yıl sınırlarında bir takvim günü ilerleyin."]),
 "python:exceptions:raising":{version:1,kind:"behavior",output:{expected:"15"},checks:[
  {expression:"total_price(1)==5 and total_price(4)==20",label:{en:"Return five times each positive count.",tr:"Her pozitif sayının beş katını döndürün."}},
  ...[0,-1,-10].map(n=>({expression:`total_price(${n})`,raises:"ValueError" as const,label:{en:`Reject count ${n} with ValueError.`,tr:`${n} sayısını ValueError ile reddedin.`}})),
 ]},
};

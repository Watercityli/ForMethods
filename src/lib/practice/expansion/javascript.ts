import type { PracticeContract } from "../types";
import {behavior,output} from "./helpers";
export const expansion:Record<string,PracticeContract>={
 "javascript:programming:first-output":output("I can code!"),
 "javascript:programming:javascript-and-hosts":output("9"),
 "javascript:functions:parameters-and-defaults":behavior("12",["multiply(6)===12 && multiply(0)===0 && multiply(-3)===-6 && multiply(4,3)===12 && multiply(8,0)===0", "Check omitted, explicit and zero factors on different inputs.", "Farklı girdilerde atlanan, açık ve sıfır çarpanlarını denetleyin."]),
 "javascript:functions:closures":behavior("1 2 1",["(()=>{const x=makeCounter(),y=makeCounter();return typeof x==='function' && x()===1 && x()===2 && y()===1 && x()===3 && y()===2;})()", "New counters must advance independently.", "Yeni sayaçlar bağımsız ilerlemeli."]),
 "javascript:functions:callbacks-and-higher-order":behavior("12",["(()=>{let calls=0;const result=applyTwice(n=>{calls++;return n+3;},-1);return result===5 && calls===2 && applyTwice(n=>n*3,2)===18;})()", "Call the supplied callback twice and compose its results.", "Verilen geri çağırımı iki kez çağırıp sonuçlarını birleştirin."]),
 "javascript:foundations:primitive-types":behavior("number\nstring\nfalse",["typeof quantity==='number' && quantity===7 && typeof label==='string' && label==='7'", "Keep numeric and textual values distinct.", "Sayısal ve metinsel değerleri ayırın."]),
 "javascript:foundations:basic-operators":behavior("20\n2",["adults===2 && children===3 && groups===4 && total===(adults+children)*groups", "Preserve the quantities and the grouped total.", "Miktarları ve gruplanmış toplamı koruyun."]),
};

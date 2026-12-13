import type { PracticeContract } from "../types";
export const expansion:Record<string,PracticeContract>={
 "cpp:io:words-and-lines":{version:1,kind:"stdin",cases:[{input:"New York\n",output:{expected:"New York"}},{input:"green tea\n",output:{expected:"green tea"}},{input:"\n",output:{expected:""}},{input:"  spaced city  \n",output:{expected:"  spaced city  "}}]},
 "cpp:io:input-recovery":{version:1,kind:"stdin",cases:[{input:"2 3 4",output:{expected:"9"}},{input:"",output:{expected:"0"}},{input:"-4 0 7\n-3",output:{expected:"0"}}]},
 "cpp:io:mixed-input":{version:1,kind:"stdin",cases:[{input:"2\ngreen tea\n",output:{expected:"2: green tea"}},{input:"7\nred beans\n",output:{expected:"7: red beans"}},{input:"0\nwater\n",output:{expected:"0: water"}}]},
};

import type { PracticeContract } from "../types";
import {declarations} from "./helpers";
export const expansion:Record<string,PracticeContract>={
 "css:foundations:colors-and-backgrounds":declarations("<p>Open on Friday.</p>","p",{"color":"white","background-color":"navy"}),
 "css:foundations:text-size-spacing":declarations("<p>A readable notice.</p>","p",{"font-size":"24px","padding":"16px","border":"2px solid navy"}),
 "css:typography:font-stacks-loading":declarations('<p class="demo">A small idea needs room to breathe.</p>',".demo",{"font-family":"system-ui, sans-serif"}),
 "css:typography:type-rhythm":declarations('<p class="demo">A small idea needs room to breathe.</p>',".demo",{"font-size":"20px","line-height":"1.6"}),
 "css:typography:spacing-decoration":declarations('<p class="demo">A small idea needs room to breathe.</p>',".demo",{"text-align":"center","text-decoration":"underline"}),
 "css:foundations:html-targets":declarations("<h1>Seed notes</h1><p>Water daily.</p>","h1",{"color":"navy"}),
};

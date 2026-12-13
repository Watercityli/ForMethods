import type { Technology } from "@/lib/technologies";
import type { HomeConfigFactory } from "../technology-home-model";
import { pythonHomeConfig } from "./python";
import { cppHomeConfig } from "./cpp";
import { javascriptHomeConfig } from "./javascript";
import { csharpHomeConfig } from "./csharp";
import { htmlHomeConfig } from "./html";
import { cssHomeConfig } from "./css";

export const homeConfigurations: Record<Technology, HomeConfigFactory> = {
  python: pythonHomeConfig,
  cpp: cppHomeConfig,
  javascript: javascriptHomeConfig,
  csharp: csharpHomeConfig,
  html: htmlHomeConfig,
  css: cssHomeConfig,
};

import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ResumeFontFamily } from "@/types/resume";

const fontCssCache = new Map<string, string>();

async function readFontBase64(relativePath: string): Promise<string> {
  const fullPath = path.join(process.cwd(), "public", "fonts", relativePath);
  const buffer = await readFile(fullPath);
  return buffer.toString("base64");
}

async function buildCairoFace(): Promise<string> {
  const b64 = await readFontBase64("cairo/Cairo-Variable.ttf");
  return `@font-face {
    font-family: 'Cairo';
    src: url('data:font/ttf;base64,${b64}') format('truetype');
    font-weight: 200 1000;
    font-style: normal;
    font-display: block;
  }`;
}

async function buildTajawalFaces(): Promise<string> {
  const [regular, medium, bold] = await Promise.all([
    readFontBase64("tajawal/Tajawal-Regular.ttf"),
    readFontBase64("tajawal/Tajawal-Medium.ttf"),
    readFontBase64("tajawal/Tajawal-Bold.ttf"),
  ]);

  return `
  @font-face {
    font-family: 'Tajawal';
    src: url('data:font/ttf;base64,${regular}') format('truetype');
    font-weight: 400;
    font-style: normal;
    font-display: block;
  }
  @font-face {
    font-family: 'Tajawal';
    src: url('data:font/ttf;base64,${medium}') format('truetype');
    font-weight: 500;
    font-style: normal;
    font-display: block;
  }
  @font-face {
    font-family: 'Tajawal';
    src: url('data:font/ttf;base64,${bold}') format('truetype');
    font-weight: 700;
    font-style: normal;
    font-display: block;
  }`;
}

async function buildNotoSansArabicFace(): Promise<string> {
  const [noto, cairo] = await Promise.all([
    readFontBase64("noto-sans-arabic/NotoSansArabic-Variable.ttf"),
    buildCairoFace(),
  ]);

  return `
  @font-face {
    font-family: 'Noto Sans Arabic';
    src: url('data:font/ttf;base64,${noto}') format('truetype');
    font-weight: 100 900;
    font-style: normal;
    font-display: block;
  }
  ${cairo}`;
}

export async function getEmbeddedFontFacesCss(
  fontFamily: ResumeFontFamily
): Promise<string> {
  const cached = fontCssCache.get(fontFamily);
  if (cached) return cached;

  let css: string;
  if (fontFamily === "Tajawal") {
    css = await buildTajawalFaces();
  } else if (fontFamily === "Noto Sans Arabic") {
    css = await buildNotoSansArabicFace();
  } else {
    css = await buildCairoFace();
  }

  fontCssCache.set(fontFamily, css);
  return css;
}

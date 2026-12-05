import { existsSync } from "node:fs";
import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";
import { isSafePublicHttpsUrl } from "@/lib/validation";

function resolveLocalChromeExecutable(): string {
  const envPath = process.env.CHROME_EXECUTABLE_PATH?.trim();
  if (envPath && existsSync(envPath)) {
    return envPath;
  }

  const candidates =
    process.platform === "win32"
      ? [
          "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
          "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
          "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
          "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
        ]
      : process.platform === "darwin"
        ? [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
          ]
        : [
            "/usr/bin/chromium",
            "/usr/bin/chromium-browser",
            "/usr/bin/google-chrome",
          ];

  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) {
    throw new Error(
      "No local Chrome or Edge executable found. Set CHROME_EXECUTABLE_PATH in .env.local."
    );
  }
  return found;
}

export async function generatePdfFromHtml(html: string): Promise<Buffer> {
  const isServerlessLinux =
    Boolean(process.env.VERCEL) ||
    Boolean(process.env.NETLIFY) ||
    process.platform === "linux";

  if (isServerlessLinux) {
    // Skip SwiftShader WebGL inflation for faster cold starts on Netlify/Vercel Functions
    chromium.setGraphicsMode = false;
  }

  const executablePath = isServerlessLinux
    ? await chromium.executablePath()
    : resolveLocalChromeExecutable();

  const browser = await puppeteer.launch({
    args: isServerlessLinux
      ? chromium.args
      : ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"],
    defaultViewport: { width: 794, height: 1123 },
    executablePath,
    headless: true,
  });

  try {
    const page = await browser.newPage();

    // Prevent SSRF: only allow data: URIs and validated public HTTPS images
    await page.setRequestInterception(true);
    page.on("request", (req) => {
      const url = req.url();
      if (url.startsWith("data:") || url === "about:blank") {
        void req.continue();
        return;
      }
      if (req.resourceType() === "image" && isSafePublicHttpsUrl(url)) {
        void req.continue();
        return;
      }
      void req.abort();
    });

    await page.setContent(html, {
      waitUntil: "load",
      timeout: 20000,
    });

    await page.evaluate(async () => {
      await document.fonts.ready;
      const images = Array.from(document.querySelectorAll("img"));
      await Promise.all(
        images.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                img.addEventListener("load", () => resolve(), { once: true });
                img.addEventListener("error", () => resolve(), { once: true });
              })
        )
      );
    });

    const pdfUint8 = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });

    return Buffer.from(pdfUint8);
  } finally {
    await browser.close();
  }
}

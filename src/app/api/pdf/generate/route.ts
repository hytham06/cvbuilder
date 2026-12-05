import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { hasActiveProSubscription } from "@/lib/supabase/profile";
import {
  normalizeResumeContent,
  normalizeResumeStyle,
} from "@/lib/resume/normalize";
import { renderResumeHtml } from "@/lib/pdf/render-html";
import { generatePdfFromHtml } from "@/lib/pdf/browser";
import { checkRateLimit } from "@/lib/rate-limit";
import { isValidUuid } from "@/lib/validation";
import type { ProfileRow, ResumeRow } from "@/types/database";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const burstLimit = checkRateLimit(`pdf:${user.id}`, 5, 60_000);
    if (!burstLimit.allowed) {
      return NextResponse.json(
        { error: "Too many PDF export requests. Please wait a moment." },
        {
          status: 429,
          headers: { "Retry-After": String(burstLimit.retryAfterSeconds) },
        }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      resumeId?: unknown;
    };

    const resumeId =
      typeof body.resumeId === "string" ? body.resumeId.trim() : "";
    if (!resumeId || !isValidUuid(resumeId)) {
      return NextResponse.json(
        { error: "Valid resumeId is required" },
        { status: 400 }
      );
    }

    const [{ data: resumeData, error: resumeError }, { data: profileData }] =
      await Promise.all([
        supabase
          .from("resumes")
          .select("*")
          .eq("id", resumeId)
          .eq("user_id", user.id)
          .maybeSingle(),
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      ]);

    if (resumeError) {
      return NextResponse.json(
        { error: resumeError.message },
        { status: 500 }
      );
    }

    if (!resumeData) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    const profile = (profileData ?? null) as ProfileRow | null;
    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const isPro = hasActiveProSubscription(profile);
    const hasPaidCredit = profile.paid_download_credits > 0;
    const hasFreeCredit = profile.free_downloads_remaining > 0;

    if (!isPro && !hasPaidCredit && !hasFreeCredit) {
      return NextResponse.json(
        {
          error: "Insufficient download credits",
          code: "INSUFFICIENT_CREDITS",
        },
        { status: 402 }
      );
    }

    const showWatermark = !isPro && !hasPaidCredit;
    const resume = resumeData as ResumeRow;
    const normalizedContent = normalizeResumeContent(resume.content);
    const normalizedStyle = normalizeResumeStyle(resume.style);

    let html = await renderResumeHtml({
      template: resume.template,
      content: normalizedContent,
      style: normalizedStyle,
      showWatermark,
    });

    let pdfBuffer = await generatePdfFromHtml(html);

    const { data: tier, error: rpcError } = await supabase.rpc(
      "consume_download_credit",
      { p_user_id: user.id }
    );

    if (rpcError) {
      return NextResponse.json({ error: rpcError.message }, { status: 500 });
    }

    if (tier === "insufficient_credits") {
      return NextResponse.json(
        {
          error: "Insufficient download credits",
          code: "INSUFFICIENT_CREDITS",
        },
        { status: 402 }
      );
    }

    // Guard against concurrent credit consumption: if this request ended up consuming
    // a free watermarked credit while rendered without watermark, re-render with watermark.
    if (tier === "free_watermarked" && !showWatermark) {
      html = await renderResumeHtml({
        template: resume.template,
        content: normalizedContent,
        style: normalizedStyle,
        showWatermark: true,
      });
      pdfBuffer = await generatePdfFromHtml(html);
    }

    const safeTitle = resume.title.trim() || "resume";
    const asciiFallback =
      safeTitle.replace(/[^\x20-\x7E]/g, "").replace(/["\\/]/g, "_") ||
      "resume";
    const encodedUtf8 = encodeURIComponent(`${safeTitle}.pdf`);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${asciiFallback}.pdf"; filename*=UTF-8''${encodedUtf8}`,
        "Cache-Control": "no-store",
        "X-CVBuilder-Tier": String(tier ?? "unknown"),
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

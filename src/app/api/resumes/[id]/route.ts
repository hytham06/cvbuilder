import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isValidTemplate } from "@/lib/resumes/defaults";
import {
  normalizeResumeContent,
  normalizeResumeStyle,
} from "@/lib/resume/normalize";
import { isValidUuid } from "@/lib/validation";
import type { ResumeContent, ResumeStyle } from "@/types/resume";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid resume ID" }, { status: 400 });
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  return NextResponse.json({ resume: data });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid resume ID" }, { status: 400 });
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    title?: unknown;
    template?: unknown;
    content?: unknown;
    style?: unknown;
  };

  const updates: {
    title?: string;
    template?: "arabic-rtl" | "english-ltr" | "bilingual";
    content?: ResumeContent;
    style?: ResumeStyle;
  } = {};

  if (typeof body.title === "string") {
    const trimmed = body.title.trim();
    if (!trimmed) {
      return NextResponse.json(
        { error: "Title cannot be empty" },
        { status: 400 }
      );
    }
    updates.title = trimmed.slice(0, 120);
  }

  if (body.template !== undefined) {
    if (!isValidTemplate(body.template)) {
      return NextResponse.json({ error: "Invalid template" }, { status: 400 });
    }
    updates.template = body.template;
  }

  if (
    body.content !== undefined &&
    typeof body.content === "object" &&
    body.content !== null
  ) {
    const serialized = JSON.stringify(body.content);
    if (serialized.length > 200_000) {
      return NextResponse.json(
        { error: "Resume content payload is too large" },
        { status: 413 }
      );
    }
    updates.content = normalizeResumeContent(body.content);
  }

  if (
    body.style !== undefined &&
    typeof body.style === "object" &&
    body.style !== null
  ) {
    updates.style = normalizeResumeStyle(body.style);
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid fields to update" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("resumes")
    .update(updates)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  return NextResponse.json({ resume: data });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid resume ID" }, { status: 400 });
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabase
    .from("resumes")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

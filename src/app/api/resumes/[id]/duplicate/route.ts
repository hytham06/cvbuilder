import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/validation";

export async function POST(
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

  const { data: source, error: fetchError } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!source) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    titlePrefix?: unknown;
  };
  const prefix =
    typeof body.titlePrefix === "string" && body.titlePrefix.trim().length > 0
      ? body.titlePrefix
      : "نسخة من ";

  const duplicatedTitle = `${prefix}${source.title}`.slice(0, 120);

  const { data: created, error: insertError } = await supabase
    .from("resumes")
    .insert({
      user_id: user.id,
      title: duplicatedTitle,
      template: source.template,
      content: source.content,
      style: source.style,
    })
    .select("*")
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  return NextResponse.json({ resume: created }, { status: 201 });
}

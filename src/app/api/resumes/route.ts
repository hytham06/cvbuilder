import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  createDefaultResumeContent,
  createDefaultResumeStyle,
  isValidTemplate,
} from "@/lib/resumes/defaults";

export async function GET() {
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
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ resumes: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { count: resumeCount } = await supabase
    .from("resumes")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  if ((resumeCount ?? 0) >= 50) {
    return NextResponse.json(
      { error: "Maximum resume limit (50) reached for this account" },
      { status: 429 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    title?: unknown;
    template?: unknown;
  };

  const title =
    typeof body.title === "string" && body.title.trim().length > 0
      ? body.title.trim().slice(0, 120)
      : "سيرتي الذاتية";

  const template = isValidTemplate(body.template)
    ? body.template
    : "arabic-rtl";

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  const { data, error } = await supabase
    .from("resumes")
    .insert({
      user_id: user.id,
      title,
      template,
      content: createDefaultResumeContent({
        fullName: profile?.full_name ?? null,
        email: profile?.email ?? user.email ?? null,
      }),
      style: createDefaultResumeStyle(),
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ resume: data }, { status: 201 });
}

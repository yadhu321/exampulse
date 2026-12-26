import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { password, type, action, id, data } = body;

    // Server-side only ADMIN_PIN check (never falls back to "2026")
    const adminPin = process.env.ADMIN_PIN || process.env.NEXT_PUBLIC_ADMIN_PIN;
    if (!adminPin || password !== adminPin) {
      return NextResponse.json(
        { error: "Invalid Admin PIN." },
        { status: 401 }
      );
    }

    // 1. EXAMS (Add / Update Stage / Delete)
    if (type === "exam") {
      if (action === "update_stage") {
        const { error } = await supabaseAdmin
          .from("exams")
          .update({
            current_stage: data.current_stage,
            stage_note_en: data.stage_note_en,
            stage_note_ml: data.stage_note_ml,
          })
          .eq("id", id);

        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ success: true, message: "Stage updated!" });
      }

      if (action === "delete") {
        const { error } = await supabaseAdmin.from("exams").delete().eq("id", id);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ success: true, message: "Exam deleted!" });
      }

      const { error } = await supabaseAdmin.from("exams").insert([data]);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ success: true, message: "New Exam Published Successfully!" });
    }

    // 2. PYQ PAPERS
    if (type === "pyq") {
      const { error } = await supabaseAdmin.from("pyq_papers").insert([
        {
          title: data.title,
          exam_name: data.exam_name,
          category: data.category,
          year: Number(data.year),
          language: data.language,
          pdf_url: data.pdf_url,
          answer_key_url: data.answer_key_url || null,
        },
      ]);

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ success: true, message: "PYQ paper added successfully!" });
    }

    // 3. STUDY MATERIALS (BOOKS)
    if (type === "book") {
      const { error } = await supabaseAdmin.from("study_materials").insert([
        {
          title: data.title,
          subject: data.subject,
          category: data.category,
          material_type: data.material_type,
          language: data.language,
          author_or_source: data.author_or_source || null,
          pdf_url: data.pdf_url,
        },
      ]);

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ success: true, message: "Study material added successfully!" });
    }

    return NextResponse.json({ error: "Invalid request type." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Failed to process request." },
      { status: 500 }
    );
  }
}
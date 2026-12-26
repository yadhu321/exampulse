import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

export const instant = false;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { data: exam } = await supabase
    .from('exams')
    .select('title_en, title_ml, board, stage_note_en, last_date')
    .eq('id', id)
    .single();

  if (!exam) return { title: 'Exam Not Found | ExamPulse' };

  return {
    title: `${exam.title_en} | ExamPulse`,
    description:
      exam.stage_note_en ||
      `Last Date: ${exam.last_date || 'Check notification'} - ${exam.board}`,
    openGraph: {
      title: exam.title_en,
      description: `Apply before ${exam.last_date || 'closing soon'}. Verified update on ExamPulse.`,
      url: `https://exampulse-five.vercel.app/exam/${id}`,
      type: 'article',
    },
  };
}

export default async function ExamDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: exam, error } = await supabase
    .from('exams')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !exam) {
    notFound();
  }

  const pageUrl = `https://exampulse-five.vercel.app/exam/${exam.id}`;
  const shareText = encodeURIComponent(
    `\u{1F4E2} *${exam.title_en}*\n` +
      (exam.last_date ? `\u{1F4C5} Last Date: ${exam.last_date}\n` : '') +
      `\nFull details & apply link:\n${pageUrl}`
  );

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="inline-block mb-6 text-sm text-cyan-400 hover:underline"
        >
          ← Back to all exams
        </Link>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8 shadow-xl">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {exam.board && (
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                {exam.board}
              </span>
            )}
            {exam.category_no && (
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {exam.category_no}
              </span>
            )}
            {exam.last_date && (
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                Last Date: {exam.last_date}
              </span>
            )}
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
            {exam.title_en}
          </h1>
          {exam.title_ml && (
            <p className="text-lg text-slate-300 mb-3">{exam.title_ml}</p>
          )}
          {exam.stage_note_en && (
            <p className="text-sm text-cyan-300 mb-6">{exam.stage_note_en}</p>
          )}

          {Array.isArray(exam.highlights_en) && exam.highlights_en.length > 0 && (
            <section className="mb-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400 mb-2">
                Overview
              </h2>
              <ul className="list-disc list-inside space-y-1.5 text-slate-200 leading-relaxed">
                {exam.highlights_en.map((item: string, idx: number) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {Array.isArray(exam.highlights_ml) && exam.highlights_ml.length > 0 && (
            <section className="mb-6 p-4 rounded-xl bg-slate-800/70 border border-slate-700">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-cyan-300 mb-2">
                മലയാളം സംഗ്രഹം
              </h2>
              <ul className="list-disc list-inside space-y-1.5 text-slate-100 leading-relaxed">
                {exam.highlights_ml.map((item: string, idx: number) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            {exam.apply_url && (
              <a
                href={exam.apply_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold transition"
              >
                Apply / Official Notification ↗
              </a>
            )}
            <a
              href={`https://wa.me/?text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 text-center px-5 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold transition"
            >
              Share on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
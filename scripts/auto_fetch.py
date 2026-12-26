import os
import json
import uuid
import feedparser
import requests
from dotenv import load_dotenv
from groq import Groq
from supabase import create_client, Client

# Load environment variables from .env.local
load_dotenv(".env.local")

SUPABASE_URL = os.getenv("SUPABASE_URL") or os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not all([SUPABASE_URL, SUPABASE_SERVICE_KEY, GROQ_API_KEY]):
    raise ValueError("Missing SUPABASE_URL, SUPABASE_SERVICE_KEY, or GROQ_API_KEY in .env.local")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
groq_api_key = os.environ.get("GROQ_API_KEY", "").strip()
groq_client = Groq(api_key=groq_api_key)

def get_active_groq_model():
    try:
        models = groq_client.models.list().data
        available = [m.id for m in models]
        for preferred in ["llama-3.3-70b-versatile", "openai/gpt-oss-20b", "llama-3.1-8b-instant"]:
            if preferred in available:
                return preferred
    except Exception as e:
        print(f"Model list check skipped ({e}), using fallback model.")
    return "llama-3.3-70b-versatile"

ACTIVE_MODEL = get_active_groq_model()
print(f"Using Groq Model: {ACTIVE_MODEL}")

TELEGRAM_BOT_TOKEN = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
TELEGRAM_CHAT_ID = os.environ.get("TELEGRAM_CHAT_ID", "").strip()

def send_telegram_alert(exam_data):
    if not TELEGRAM_BOT_TOKEN or not TELEGRAM_CHAT_ID:
        return
    title_ml = exam_data.get("title_ml") or exam_data.get("title_en", "New Exam Notification")
    board = exam_data.get("board", "Govt Exam")
    last_date = exam_data.get("last_date") or "Check notification"
    quals = exam_data.get("qualifications") or []
    qual_str = ", ".join(quals) if isinstance(quals, list) and quals else "See Details"
    exam_id = exam_data.get("id", "")
    link = f"https://exampulse-five.vercel.app/exam/{exam_id}" if exam_id else "https://exampulse-five.vercel.app"

    message = (
        f"📢 <b>{title_ml}</b>\n\n"
        f"🏛 <b>Board:</b> {board}\n"
        f"🎓 <b>Qualification:</b> {qual_str}\n"
        f"⏳ <b>Last Date:</b> {last_date}\n\n"
        f"👉 <b>Full Details & Apply Link:</b>\n"
        f"{link}"
    )
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    try:
        requests.post(url, json={
            "chat_id": TELEGRAM_CHAT_ID,
            "text": message,
            "parse_mode": "HTML",
            "disable_web_page_preview": False
        }, timeout=10)
    except Exception as e:
        print(f"Telegram post failed: {e}")

# Reliable public job/exam RSS feeds
RSS_FEEDS = [
    {"url": "https://www.freejobalert.com/feed/", "default_region": "All India"},
    {"url": "https://www.indgovtjobs.in/feeds/posts/default?alt=rss", "default_region": "All India"},
    {"url": "https://www.freejobalert.com/kerala-government-jobs/feed/", "default_region": "Kerala"},
    {"url": "https://www.keralapsc.gov.in/rss.xml", "default_region": "Kerala"},
    {"url": "https://www.freejobalert.com/ssc-jobs/feed/", "default_region": "All India"},
    {"url": "https://www.freejobalert.com/bank-jobs/feed/", "default_region": "All India"},
    {"url": "https://www.freejobalert.com/railway-jobs/feed/", "default_region": "All India"},
    {"url": "https://www.freejobalert.com/upsc-jobs/feed/", "default_region": "All India"},
]

SYSTEM_PROMPT = """
You are an expert Indian & Kerala Government Exam data extractor for the ExamPulse portal.
Extract structured exam notification details strictly from the given title and summary.
DO NOT guess or estimate dates or age limits. If a value is not explicitly mentioned, return null.
Return ONLY valid JSON matching this exact schema (no markdown, no explanation):
{
  "is_valid_exam": true,
  "board": "Kerala PSC | SSC | UPSC | RRB | IBPS | State Govt",
  "region": "Kerala | All India",
  "title_en": "Clean English Post Title",
  "title_ml": "Natural Malayalam translation of Post Title",
  "category_no": "Category or Advt No if mentioned, else 'Latest Notification'",
  "qualifications": ["SSLC", "+2", "Degree", "PG"],
  "min_age": null,
  "max_age_general": null,
  "age_cutoff_date": null,
  "salary": "Salary scale if mentioned, else 'As per Govt Norms'",
  "vacancies": "Number of posts or 'Check notification'",
  "last_date": "YYYY-MM-DD strictly if explicitly mentioned, else null",
  "current_stage": 2,
  "stage_note_en": "Online Application Open",
  "stage_note_ml": "ഓൺലൈൻ അപേക്ഷകൾ സ്വീകരിക്കുന്നു",
  "highlights_en": ["Key highlight 1", "Key highlight 2"],
  "highlights_ml": ["പ്രധാന വിവരം 1", "പ്രധാന വിവരം 2"]
}
Stage mapping for "current_stage" (integer 1-6):
1 = Notification Released
2 = Apply Open
3 = Confirmation Open
4 = Hall Ticket
5 = Exam Date
6 = Rank List
If the entry is NOT a job/exam recruitment notification (e.g., general news or answer key blog spam), set "is_valid_exam": false.
"""

def generate_exam_id(title: str, link: str) -> str:
    raw = f"{title.strip().lower()}_{link.strip()}"
    return str(uuid.uuid5(uuid.NAMESPACE_URL, raw))

def parse_with_groq(title: str, summary: str, link: str):
    user_content = f"Title: {title}\nSummary: {summary[:1000]}\nLink: {link}"
    try:
        response = groq_client.chat.completions.create(
            model=ACTIVE_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content},
            ],
            temperature=0.1,
            response_format={"type": "json_object"},
        )
        data = json.loads(response.choices[0].message.content)
        if not data.get("is_valid_exam"):
            return None
        return data
    except Exception as e:
        print(f"Groq parsing error for '{title}': {e}")
        return None

def safe_int(value):
    try:
        return int(value) if value is not None else None
    except (ValueError, TypeError):
        return None

def sync_exams():
    inserted_count = 0
    for feed_info in RSS_FEEDS:
        print(f"Fetching feed: {feed_info['url']}...")
        feed = feedparser.parse(feed_info["url"])

        for entry in feed.entries[:5]:
            title = entry.get("title", "")
            summary = entry.get("summary", "")
            link = entry.get("link", "")
            exam_id = generate_exam_id(title, link)

            existing = supabase.table("exams").select("id").eq("id", exam_id).execute()
            if existing.data:
                print(f"Skipping existing: {title[:50]}")
                continue

            parsed = parse_with_groq(title, summary, link)
            if not parsed:
                continue

            min_age = safe_int(parsed.get("min_age"))
            max_age_general = safe_int(parsed.get("max_age_general"))
            current_stage = safe_int(parsed.get("current_stage")) or 2

            record = {
                "id": exam_id,
                "board": parsed.get("board", "Govt Board"),
                "region": parsed.get("region", feed_info["default_region"]),
                "state": parsed.get("region", feed_info["default_region"]),
                "title_en": parsed.get("title_en", title),
                "title_ml": parsed.get("title_ml", title),
                "category_no": parsed.get("category_no", "Latest Notification"),
                "qualifications": parsed.get("qualifications", []),
                "min_age": min_age,
                "max_age": max_age_general,
                "max_age_general": max_age_general,
                "cutoff_date": parsed.get("age_cutoff_date"),
                "age_cutoff_date": parsed.get("age_cutoff_date"),
                "salary": parsed.get("salary", "As per norms"),
                "vacancies": str(parsed.get("vacancies", "Check notification")),
                "last_date": parsed.get("last_date"),
                "gender": "All",
                "current_stage": current_stage,
                "stage": f"{current_stage}. Apply Open" if current_stage == 2 else f"Stage {current_stage}",
                "stage_note_en": parsed.get("stage_note_en", "Check notification"),
                "stage_note_ml": parsed.get("stage_note_ml", "വിജ്ഞാപനം പരിശോധിക്കുക"),
                "official_url": link,
                "apply_url": link,
                "highlights_en": parsed.get("highlights_en", []),
                "highlights_ml": parsed.get("highlights_ml", []),
            }

            try:
                supabase.table("exams").insert(record).execute()
                send_telegram_alert(record)
                inserted_count += 1
                print(f"✅ Published: {record['title_en']}")
            except Exception as db_err:
                print(f"❌ DB Insert Error for '{title}': {db_err}")

    print(f"\nSync complete! {inserted_count} new exams published.")

if __name__ == "__main__":
    sync_exams()
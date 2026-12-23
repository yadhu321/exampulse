import os
import json
from datetime import date, timedelta
import feedparser
from groq import Groq
from supabase import create_client

GROQ_API_KEY = os.environ["GROQ_API_KEY"]
SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_KEY"]

groq_client = Groq(api_key=GROQ_API_KEY)
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

today_str = date.today().isoformat()

FEEDS = [
    # --- STATE (Kerala & India) ---
    ("State", "Kerala", "The Hindu Kerala", "https://www.thehindu.com/news/national/kerala/feeder/default.rss"),
    ("State", "Kerala", "Times of India Kochi", "https://timesofindia.indiatimes.com/rssfeeds/1898272.cms"),
    
    # --- NATIONAL (India) ---
    ("National", "", "The Hindu National", "https://www.thehindu.com/news/national/feeder/default.rss"),
    ("National", "", "The Indian Express", "https://indianexpress.com/section/india/feed/"),
    ("National", "", "Times of India India", "https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms"),
    ("National", "", "NDTV India", "https://feeds.feedburner.com/ndtvnews-india-news"),

    # --- INTERNATIONAL (World) ---
    ("International", "", "The Hindu World", "https://www.thehindu.com/news/international/feeder/default.rss"),
    ("International", "", "BBC World", "http://feeds.bbci.co.uk/news/world/rss.xml"),
    ("International", "", "Al Jazeera", "https://www.aljazeera.com/xml/rss/all.xml"),
    ("International", "", "Indian Express World", "https://indianexpress.com/section/world/feed/"),
]

# ഇതിനകം Supabase-ൽ ഉള്ള URL-കൾ എടുക്കുക
existing = supabase.table("current_affairs").select("source_url").execute()
existing_urls = {row["source_url"] for row in (existing.data or []) if row.get("source_url")}

raw_articles = []
for category, state_name, source_name, feed_url in FEEDS:
    feed = feedparser.parse(feed_url)
    added = 0
    for entry in feed.entries:
        if entry.link in existing_urls:
            continue
        raw_articles.append({
            "category": category,
            "state_name": state_name,
            "source": source_name,
            "source_url": entry.link,
            "headline": entry.title,
            "description": getattr(entry, "summary", "")[:300],
        })
        added += 1
        if added >= 1:  # ഓരോ വിഭാഗത്തിൽ നിന്നും പരമാവധി 1 പുതിയ വാർത്തകൾ
            break

if not raw_articles:
    print("No new articles to insert.")
    raise SystemExit(0)

# 2. Groq AI-യോട് മലയാളത്തിലും ഇംഗ്ലീഷിലും ചെറിയ summary തയ്യാറാക്കാൻ പറയുക
prompt = f"""
You are creating concise exam-oriented current affairs for Indian government exam aspirants (PSC, SSC, Banking, UPSC).
Below are {len(raw_articles)} real news articles as JSON. For EACH article, return an object with:
- "index" (matching its position 0 to {len(raw_articles)-1})
- "title_en" (short exam headline in English)
- "title_ml" (short exam headline in Malayalam)
- "summary_en" (1-2 concise sentences in English, under 25 words)
- "summary_ml" (1-2 concise sentences in Malayalam, under 25 words)

Return ONLY a valid JSON array. No markdown, no extra text.

Articles:
{json.dumps(raw_articles, ensure_ascii=False)}
"""

response = groq_client.chat.completions.create(
    model="openai/gpt-oss-120b",
    messages=[{"role": "user", "content": prompt}],
    temperature=0.3,
    max_tokens=4096,
)

raw_text = response.choices[0].message.content.strip()
if raw_text.startswith("```"):
    raw_text = raw_text.split("```")[1]
    if raw_text.startswith("json"):
        raw_text = raw_text[4:]
raw_text = raw_text.strip()

summaries = json.loads(raw_text)

# 3. യഥാർത്ഥ URL-ഉം AI summary-യും ചേർത്ത് rows ഉണ്ടാക്കുക
rows = []
for s in summaries:
    idx = s["index"]
    orig = raw_articles[idx]
    rows.append({
        "date": today_str,
        "category": orig["category"],
        "state_name": orig["state_name"] or None,
        "title_en": s["title_en"],
        "title_ml": s["title_ml"],
        "summary_en": s["summary_en"],
        "summary_ml": s["summary_ml"],
        "source": orig["source"],
        "source_url": orig["source_url"],
    })

# 4. Supabase-ൽ ഇൻസെർട്ട് ചെയ്യുക
supabase.table("current_affairs").insert(rows).execute()
print(f"Inserted {len(rows)} real GK items with exact URLs for {today_str}.")

# 5. 5 ദിവസത്തിലധികം പഴയവ Supabase-ൽ നിന്ന് ഓട്ടോമാറ്റിക്കായി ഡിലീറ്റ് ചെയ്യുക
cutoff_date = (date.today() - timedelta(days=5)).isoformat()
supabase.table("current_affairs").delete().lt("date", cutoff_date).execute()
print(f"Deleted current affairs older than {cutoff_date}.")
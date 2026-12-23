import os
import json
from datetime import date
from groq import Groq
from supabase import create_client

GROQ_API_KEY = os.environ["GROQ_API_KEY"]
SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_KEY"]

groq_client = Groq(api_key=GROQ_API_KEY)
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

today_str = date.today().isoformat()

prompt = f"""
Generate 6 important, exam-oriented Current Affairs items for Indian government exam aspirants (State PSC, SSC, Banking, UPSC) for the date {today_str}.

Use ONLY these 3 exact categories:
- "State" (2 items: one about Kerala and one about another Indian state like Gujarat, Tamil Nadu, Maharashtra, etc. Include "state_name")
- "National" (2 items: major Indian news, science/aviation, policies, economy)
- "International" (2 items: global summits, international treaties, environment/wildlife, foreign relations)

Return ONLY a valid JSON array of 6 objects with this exact structure:
[
  {{
    "category": "State",
    "state_name": "Kerala",
    "title_en": "Short headline in English",
    "title_ml": "Short headline in Malayalam",
    "summary_en": "2 concise exam-focused sentences in English.",
    "summary_ml": "2 concise exam-focused sentences in Malayalam.",
    "source": "PIB / The Hindu / PRD Kerala",
    "source_url": "https://pib.gov.in"
  }}
]
For "National" and "International", set "state_name" to "".
Do not include markdown formatting or extra text outside the JSON array.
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

items = json.loads(raw_text)

rows = []
for item in items:
    rows.append({
        "date": today_str,
        "category": item["category"],
        "state_name": item.get("state_name", "") or None,
        "title_en": item["title_en"],
        "title_ml": item["title_ml"],
        "summary_en": item["summary_en"],
        "summary_ml": item["summary_ml"],
        "source": item.get("source", "PIB / News"),
        "source_url": item.get("source_url", ""),
    })

supabase.table("current_affairs").insert(rows).execute()
print(f"Inserted {len(rows)} categorized GK items for {today_str}.")
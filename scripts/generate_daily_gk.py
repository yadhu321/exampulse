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
Generate 5 important, exam-oriented Current Affairs items for Kerala PSC, SSC, and Banking aspirants for the date {today_str}.
Cover one item each from these exact categories: Kerala, India, World, Sports, Economy.

Return ONLY a valid JSON array of 5 objects with this exact structure:
[
  {{
    "category": "Kerala",
    "title_en": "Short headline in English",
    "title_ml": "Short headline in Malayalam",
    "summary_en": "2 concise exam-focused sentences in English.",
    "summary_ml": "2 concise exam-focused sentences in Malayalam."
  }}
]
Do not include markdown formatting or extra text outside the JSON array.
"""

# Auto-pick the first available chat model from your Groq account
available_models = [m.id for m in groq_client.models.list().data]
print("Available Groq models:", available_models)

model_id = next(
    (m for m in available_models if "llama" in m.lower() or "mixtral" in m.lower() or "gemma" in m.lower() or "qwen" in m.lower()),
    available_models[0],
)
print("Using model:", model_id)

response = groq_client.chat.completions.create(
    model="openai/gpt-oss-120b",
    messages=[{"role": "user", "content": prompt}],
    temperature=0.4,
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
        "title_en": item["title_en"],
        "title_ml": item["title_ml"],
        "summary_en": item["summary_en"],
        "summary_ml": item["summary_ml"],
    })

result = supabase.table("current_affairs").insert(rows).execute()
print(f"Inserted {len(rows)} GK items for {today_str}.")
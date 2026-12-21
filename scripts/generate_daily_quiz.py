import os
import json
import random
from datetime import date
import requests

GROQ_API_KEY = os.environ["GROQ_API_KEY"]
SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_KEY"]

def get_recent_questions(limit=150):
    url = f"{SUPABASE_URL}/rest/v1/daily_quiz?select=question&order=quiz_date.desc&limit={limit}"
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
    }
    res = requests.get(url, headers=headers, timeout=30)
    if res.status_code == 200:
        return [row["question"].strip() for row in res.json()]
    return []

def generate_questions(existing_questions):
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }

    avoid_block = ""
    if existing_questions:
        formatted = "\n".join(f"- {q}" for q in existing_questions[:100])
        avoid_block = f"\n\nCRITICAL: Do NOT repeat or closely paraphrase any of these previously asked questions:\n{formatted}"

    prompt = (
        "Generate 5 completely unique, accurate multiple-choice GK questions suitable for "
        "Kerala PSC, SSC, and Indian Banking exams. Mix Polity, Geography, Kerala GK, Science, History, and Current Affairs. "
        "Return ONLY a valid JSON object with a key 'questions' containing an array of 5 items. "
        "Each item must have: 'question' (string), 'options' (array of 4 strings), "
        "'correct_index' (integer 0-3), 'explanation' (short string), 'category' (string)."
        f"{avoid_block}"
    )

    payload = {
        "model": "openai/gpt-oss-120b",
        "messages": [{"role": "user", "content": prompt}],
        "response_format": {"type": "json_object"},
        "temperature": 0.8
    }

    res = requests.post(url, headers=headers, json=payload, timeout=30)
    if not res.ok:
       print("Groq Error:", res.text)
    res.raise_for_status()

    content = res.json()["choices"][0]["message"]["content"]
    return json.loads(content)["questions"]

def insert_to_supabase(questions, existing_questions):
    existing_lower = {q.lower() for q in existing_questions}
    today = date.today().isoformat()

    rows = []
    for q in questions:
        options = q["options"]
        correct_answer = options[q["correct_index"]]
        random.shuffle(options)
        q["options"] = options
        q["correct_index"] = options.index(correct_answer)

        text = q["question"].strip()
        if text.lower() in existing_lower:
            print(f"Skipping duplicate: {text}")
            continue
        rows.append({
            "quiz_date": today,
            "question": text,
            "options": q["options"],
            "correct_index": q["correct_index"],
            "explanation": q.get("explanation", ""),
            "category": q.get("category", "GK")
        })
        existing_lower.add(text.lower())

    if not rows:
        print("No new unique questions to insert.")
        return

    url = f"{SUPABASE_URL}/rest/v1/daily_quiz"
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
    }
    res = requests.post(url, headers=headers, json=rows, timeout=30)
    res.raise_for_status()
    print(f"Inserted {len(rows)} unique questions for {today}")

if __name__ == "__main__":
    existing = get_recent_questions()
    qs = generate_questions(existing)
    insert_to_supabase(qs, existing)
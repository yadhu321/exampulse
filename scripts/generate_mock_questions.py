import os
import json
import random
import requests

GROQ_API_KEY = os.environ["GROQ_API_KEY"]
SUPABASE_URL = os.environ["SUPABASE_URL"].rstrip("/")
SUPABASE_SERVICE_KEY = os.environ["SUPABASE_SERVICE_KEY"]

MODEL = "openai/gpt-oss-120b"

EXAM_PROMPTS = {
    "Kerala PSC": "Generate 10 Kerala PSC exam-level multiple-choice questions covering Kerala History, Indian Polity, Geography, General Science, and Current Affairs.",
    "SSC": "Generate 10 SSC CGL/CHSL exam-level multiple-choice questions covering General Awareness, Quantitative Aptitude concepts, Reasoning, and English Grammar.",
    "Banking": "Generate 10 IBPS/SBI PO exam-level multiple-choice questions covering Banking Awareness, Financial Awareness, Quantitative concepts, and Reasoning.",
}


def generate_questions_for_exam(exam_type: str, prompt_text: str):
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json",
    }
    system_prompt = (
        "You are an exam question generator. Return ONLY a valid JSON array of 10 objects. "
        "Each object must have keys: "
        "'subject' (string, e.g. GK, Polity, Quant, Reasoning, English, Banking), "
        "'question' (string), "
        "'options' (array of 4 distinct strings), "
        "'correct_index' (integer 0-3), "
        "'explanation' (short 1-2 sentence string). "
        "Do not wrap in markdown code blocks."
    )
    payload = {
        "model": MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt_text},
        ],
        "temperature": 0.7,
    }
    res = requests.post(url, headers=headers, json=payload, timeout=60)
    res.raise_for_status()
    content = res.json()["choices"][0]["message"]["content"].strip()

    # Strip accidental markdown fences if present
    if content.startswith("```"):
        content = content.split("```")[1]
        if content.startswith("json"):
            content = content[4:]
    return json.loads(content.strip())


def insert_to_supabase(exam_type: str, questions: list):
    url = f"{SUPABASE_URL}/rest/v1/mock_questions"
    headers = {
        "apikey": SUPABASE_SERVICE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=minimal",
    }

    rows = []
    for q in questions:
        options = q["options"]
        correct_answer = options[q["correct_index"]]
        random.shuffle(options)
        correct_index = options.index(correct_answer)

        rows.append({
            "exam_type": exam_type,
            "subject": q.get("subject", "General"),
            "question": q["question"].strip(),
            "options": options,
            "correct_index": correct_index,
            "explanation": q.get("explanation", "").strip(),
        })

    res = requests.post(url, headers=headers, json=rows, timeout=30)
    res.raise_for_status()
    print(f"Inserted {len(rows)} questions for {exam_type}")


if __name__ == "__main__":
    for exam_type, prompt in EXAM_PROMPTS.items():
        print(f"Generating questions for {exam_type}...")
        qs = generate_questions_for_exam(exam_type, prompt)
        insert_to_supabase(exam_type, qs)
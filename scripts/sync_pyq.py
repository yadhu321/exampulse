import os
import re
from urllib.parse import urljoin
import requests
from bs4 import BeautifulSoup
from supabase import create_client

SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_KEY"]
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

existing = supabase.table("pyq_papers").select("pdf_url").execute()
existing_urls = {row["pdf_url"] for row in (existing.data or []) if row.get("pdf_url")}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
}

EXCLUDED_KEYWORDS = [
    "telugu", "kannada", "tamil", "hindi", "urdu", "sanskrit", "arabic",
    "bengali", "marathi", "gujarati", "punjabi", "odia", "assamese",
    "syllabus", "notification", "corrigendum", "addendum", "instructions",
    "rank list", "short list", "probability list", "interview", "hall ticket",
    "timetable", "time table", "calendar", "amendment"
]

def is_clean_paper(text: str, url: str) -> bool:
    combined = f"{text} {url}".lower()
    return not any(word in combined for word in EXCLUDED_KEYWORDS)

# 1. Kerala PSC Scraper
def scrape_kerala_psc():
    url = "https://www.keralapsc.gov.in/previous-question-papers"
    rows = []
    try:
        res = requests.get(url, headers=HEADERS, timeout=25)
        res.raise_for_status()
    except Exception as e:
        print(f"[Kerala PSC] Error: {e}")
        return rows

    soup = BeautifulSoup(res.text, "html.parser")
    for tr in soup.find_all("tr"):
        row_text = tr.get_text(" ", strip=True)
        if not row_text or not is_clean_paper(row_text, ""):
            continue

        qp_url, ak_url = None, None
        for a in tr.find_all("a", href=True):
            href = a["href"]
            if ".pdf" not in href.lower():
                continue
            full_url = urljoin(url, href)
            link_text = a.get_text(" ", strip=True).lower()
            if "answer" in link_text or "key" in link_text or "key" in full_url.lower():
                ak_url = full_url
            elif not qp_url:
                qp_url = full_url

        if qp_url and qp_url not in existing_urls and is_clean_paper(row_text, qp_url):
            clean_title = re.sub(
                r"(?i)(download|pdf|click here|question paper|answer key|provisional|final)",
                "",
                re.sub(r"\s+", " ", row_text).strip()
            ).strip(" -|:,")
            if len(clean_title) < 6:
                clean_title = "Kerala PSC Question Paper"

            year_match = re.search(r"(20\d{2})", row_text) or re.search(r"(20\d{2})", qp_url)
            year = int(year_match.group(1)) if year_match else 2026
            language = "Malayalam" if "malayalam" in row_text.lower() else "English"

            rows.append({
                "title": clean_title[:140],
                "exam_name": "Kerala PSC",
                "category": "Kerala PSC",
                "year": year,
                "language": language,
                "pdf_url": qp_url,
                "answer_key_url": ak_url,
            })
            existing_urls.add(qp_url)
        if len(rows) >= 10:
            break
    print(f"[Kerala PSC] Found {len(rows)} new papers.")
    return rows

# 2. UPSC Scraper
def scrape_upsc():
    url = "https://upsc.gov.in/examinations/previous-question-papers"
    rows = []
    try:
        res = requests.get(url, headers=HEADERS, timeout=25)
        res.raise_for_status()
    except Exception as e:
        print(f"[UPSC] Error: {e}")
        return rows

    soup = BeautifulSoup(res.text, "html.parser")
    for a in soup.find_all("a", href=True):
        href = a["href"]
        if ".pdf" not in href.lower():
            continue

        full_url = urljoin(url, href)
        if full_url in existing_urls:
            continue

        title = a.get_text(" ", strip=True)
        if not title or len(title) < 5 or not is_clean_paper(title, full_url):
            continue

        year_match = re.search(r"(20\d{2})", title) or re.search(r"(20\d{2})", full_url)
        year = int(year_match.group(1)) if year_match else 2026

        rows.append({
            "title": title[:140],
            "exam_name": "UPSC",
            "category": "UPSC",
            "year": year,
            "language": "English",
            "pdf_url": full_url,
            "answer_key_url": None,
        })
        existing_urls.add(full_url)
        if len(rows) >= 10:
            break
    print(f"[UPSC] Found {len(rows)} new papers.")
    return rows

if __name__ == "__main__":
    all_new_papers = []
    all_new_papers.extend(scrape_kerala_psc())
    all_new_papers.extend(scrape_upsc())

    if all_new_papers:
        supabase.table("pyq_papers").insert(all_new_papers).execute()
        print(f"Total inserted: {len(all_new_papers)} new PYQ papers.")
    else:
        print("No new PYQ papers found.")
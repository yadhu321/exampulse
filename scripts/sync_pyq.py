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
    for word in EXCLUDED_KEYWORDS:
        if word in combined:
            return False
    return True

def scrape_kerala_psc():
    url = "https://www.keralapsc.gov.in/previous-question-papers"
    rows_to_insert = []

    try:
        res = requests.get(url, headers=HEADERS, timeout=25)
        res.raise_for_status()
        print(f"Fetched page successfully (status {res.status_code}, length {len(res.text)})")
    except Exception as e:
        print(f"Error fetching Kerala PSC page: {e}")
        return rows_to_insert

    soup = BeautifulSoup(res.text, "html.parser")
    table_rows = soup.find_all("tr")
    print(f"Found {len(table_rows)} table rows.")

    for tr in table_rows:
        pdf_links = tr.find_all("a", href=True)
        qp_url = None
        ak_url = None
        row_text = tr.get_text(" ", strip=True)

        if not row_text or not is_clean_paper(row_text, ""):
            continue

        for a in pdf_links:
            href = a["href"]
            if ".pdf" not in href.lower():
                continue
            full_url = urljoin(url, href)
            link_text = a.get_text(" ", strip=True).lower()

            if "answer" in link_text or "key" in link_text or "key" in full_url.lower():
                ak_url = full_url
            else:
                if not qp_url:
                    qp_url = full_url

        if qp_url and qp_url not in existing_urls and is_clean_paper(row_text, qp_url):
            clean_title = re.sub(r"\s+", " ", row_text).strip()
            clean_title = re.sub(
                r"(?i)(download|pdf|click here|question paper|answer key|provisional|final)",
                "",
                clean_title
            ).strip(" -|:,")
            if len(clean_title) < 6:
                clean_title = "Kerala PSC Question Paper"

            year_match = re.search(r"(20\d{2})", row_text) or re.search(r"(20\d{2})", qp_url)
            year = int(year_match.group(1)) if year_match else 2026
            language = "Malayalam" if "malayalam" in row_text.lower() else "English"

            rows_to_insert.append({
                "title": clean_title[:140],
                "exam_name": "Kerala PSC",
                "category": "Kerala PSC",
                "year": year,
                "language": language,
                "pdf_url": qp_url,
                "answer_key_url": ak_url,  # ഉണ്ട് എങ്കിൽ ലിങ്ക്, ഇല്ലെങ്കിൽ None
            })
            existing_urls.add(qp_url)

        if len(rows_to_insert) >= 15:
            break

    return rows_to_insert

if __name__ == "__main__":
    new_papers = scrape_kerala_psc()
    if new_papers:
        supabase.table("pyq_papers").insert(new_papers).execute()
        print(f"Inserted {len(new_papers)} clean PYQ papers.")
    else:
        print("No new matching PYQ papers found.")
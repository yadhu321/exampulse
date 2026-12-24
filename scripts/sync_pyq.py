import os
import re
from urllib.parse import urljoin
import requests
from bs4 import BeautifulSoup
from supabase import create_client

SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_KEY"]
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# ഇതിനകം Supabase-ൽ ഉള്ള PDF ലിങ്കുകൾ എടുക്കുക (Duplicate വരാതിരിക്കാൻ)
existing = supabase.table("pyq_papers").select("pdf_url").execute()
existing_urls = {row["pdf_url"] for row in (existing.data or []) if row.get("pdf_url")}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
}

def scrape_kerala_psc():
    url = "https://www.keralapsc.gov.in/previous-question-papers"
    rows_to_insert = []

    try:
        res = requests.get(url, headers=HEADERS, timeout=20)
        res.raise_for_status()
    except Exception as e:
        print(f"Error fetching Kerala PSC page: {e}")
        return rows_to_insert

    soup = BeautifulSoup(res.text, "html.parser")

    # പേജിലെ എല്ലാ PDF ലിങ്കുകളും പരിശോധിക്കുക
    for link in soup.find_all("a", href=True):
        href = link["href"]
        if ".pdf" not in href.lower():
            continue

        full_url = urljoin(url, href)
        if full_url in existing_urls:
            continue

        title = link.get_text(strip=True)
        if not title or len(title) < 4:
            continue

        # ടൈറ്റിലിലോ URL-ലോ നിന്ന് വർഷം കണ്ടുപിടിക്കുക (ഉദാ: 2024, 2025)
        year_match = re.search(r"(20\d{2})", title) or re.search(r"(20\d{2})", full_url)
        year = int(year_match.group(1)) if year_match else 2025

        rows_to_insert.append({
            "title": title[:150],
            "exam_name": "Kerala PSC",
            "category": "Kerala PSC",
            "year": year,
            "language": "Bilingual",
            "pdf_url": full_url,
            "answer_key_url": None,  # ആൻസർ കീ വേറെ പേജിൽ ആണെങ്കിൽ പിന്നീട് ലിങ്ക് ചെയ്യാം
        })
        existing_urls.add(full_url)

        if len(rows_to_insert) >= 15:  # ഒരു തവണ പരമാവധി 15 പുതിയ പേപ്പറുകൾ
            break

    return rows_to_insert

if __name__ == "__main__":
    new_papers = scrape_kerala_psc()
    if new_papers:
        supabase.table("pyq_papers").insert(new_papers).execute()
        print(f"Inserted {len(new_papers)} new PYQ papers.")
    else:
        print("No new PYQ papers found.")
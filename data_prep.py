"""
Lightweight data cleaning layer, inspired by IBM Data Prep Kit's approach
(deduplication + normalization), applied at hackathon scale to our buyer
and waste data before it's embedded and searched by the RAG layer.
"""
import re

def normalize_text(text: str) -> str:
    """Strip whitespace and collapse repeated spaces/newlines."""
    if not text:
        return ""
    return re.sub(r"\s+", " ", text).strip()

def normalize_category(category: str) -> str:
    """Standardize category naming so records with different spellings
    still match correctly during retrieval."""
    if not category:
        return "other"
    c = category.strip().lower()
    synonyms = {
        "cotton": "textile", "fabric": "textile", "cloth": "textile",
        "aluminium": "metal", "aluminum": "metal", "steel": "metal", "iron": "metal",
        "plastic": "plastic", "pet": "plastic", "polymer": "plastic",
    }
    return synonyms.get(c, c)

def dedupe_buyers(buyers: list) -> list:
    """Removes exact duplicate buyer records (same name + location) so the
    same buyer isn't retrieved or matched twice."""
    seen = set()
    deduped = []
    for b in buyers:
        key = (normalize_text(b.name).lower(), normalize_text(b.location).lower())
        if key not in seen:
            seen.add(key)
            deduped.append(b)
    return deduped

def clean_waste_description(description: str) -> str:
    """Cleans a raw waste description before it's classified or embedded."""
    return normalize_text(description)
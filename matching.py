import json
from ai_client import chat
from vector_store import retrieve_top_buyers

AMBIGUOUS_TERMS = {
    "spent grain": "Is this wet spent grain (fresh from brewing) or dried? This affects transport and shelf life.",
    "scrap metal": "What type of metal is this — aluminium, steel, copper, or mixed?",
    "fabric scraps": "Is this pre-consumer (factory offcuts) or post-consumer (used) fabric?",
    "food waste": "Is this raw/unprocessed food waste or cooked/prepared food waste?",
    "wood waste": "Is this treated wood (painted, varnished, pressure-treated) or untreated/raw wood?",
    "packaging": "What type of packaging is this — plastic, cardboard, or mixed materials?",
}

def check_ambiguity(description: str):
    text = description.lower()
    for term, question in AMBIGUOUS_TERMS.items():
        if term in text:
            return question
    return None


def classify_and_flag(description: str):
    """Gen AI layer (Granite/Groq): classifies waste instead of keyword matching."""
    system_prompt = (
        "You are a waste classification assistant for TradeScrap, a circular economy "
        "marketplace. Classify the described factory waste. Respond with STRICT JSON only, "
        "no extra text, no markdown fences, in this exact shape: "
        '{"category": "textile|metal|plastic|organic|wood|other", '
        '"is_hazardous": true|false, "confidence": 0.0}'
    )
    try:
        raw = chat(system_prompt, description, max_tokens=100)
        raw = raw.strip().strip("`").replace("json\n", "").strip()
        data = json.loads(raw)
        category = data.get("category", "other")
        is_hazardous = bool(data.get("is_hazardous", False))
        confidence = float(data.get("confidence", 0.8))
        return category, is_hazardous, confidence
    except Exception:
        return "other", False, 0.5


def generate_reasoning(waste, buyer, distance_km, benefit_inr, co2_avoided):
    """Gen AI layer: explains the match in plain language."""
    system_prompt = (
        "You explain waste-to-buyer matches on TradeScrap in 1-2 short, friendly sentences "
        "for a small factory owner. No jargon, no bullet points, just plain language."
    )
    user_prompt = (
        f"Waste: {waste.description} (category: {waste.category}). "
        f"Buyer: {buyer.name}, {distance_km:.0f} km away. "
        f"Estimated benefit: ₹{benefit_inr:.0f}, CO2 avoided: {co2_avoided:.0f} kg."
    )
    try:
        return chat(system_prompt, user_prompt, max_tokens=120)
    except Exception:
        return (
            f"Matched because {buyer.name} accepts '{waste.category}' waste and is "
            f"{distance_km:.0f} km away, saving an estimated ₹{benefit_inr:.0f}."
        )


def run_matching(waste, db):
    import models
    from geopy.distance import geodesic

    all_buyers = db.query(models.Buyer).all()

    # RAG retrieval: semantically ranks candidate buyers instead of an
    # exact category string filter.
    candidate_buyers = retrieve_top_buyers(waste.description, all_buyers, category=waste.category)

    for buyer in candidate_buyers:
        distance_km = 20
        if waste.lat and waste.lng and buyer.lat and buyer.lng:
            distance_km = geodesic((waste.lat, waste.lng), (buyer.lat, buyer.lng)).km

        category_confidence = 0.9
        distance_score = max(0, 1 - distance_km / 100)
        match_score = round((0.7 * category_confidence + 0.3 * distance_score) * 100, 1)

        benefit_inr = waste.quantity_kg * 24
        co2_avoided = waste.quantity_kg * 0.7

        reasoning = generate_reasoning(waste, buyer, distance_km, benefit_inr, co2_avoided)

        match = models.Match(
            waste_id=waste.id, buyer_id=buyer.id, match_score=match_score,
            benefit_inr=benefit_inr, co2_avoided_kg=co2_avoided,
            distance_km=distance_km, reasoning=reasoning,
        )
        db.add(match)
    db.commit()
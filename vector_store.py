from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from data_prep import dedupe_buyers

def retrieve_top_buyers(waste_description: str, buyers: list, category: str = "", top_k: int = 5):
    """RAG retrieval: finds buyers whose profile is closest to the waste
    description + its classified category, instead of requiring an exact
    category string match."""
    if not buyers:
        return []

    buyers = dedupe_buyers(buyers)

    # Repeat the category so it carries more weight than the free-text
    # description alone — this is what makes retrieval reliable even when
    # the raw wording shares no vocabulary with the buyer's profile.
    query_text = f"{waste_description} {category} {category} {category}"

    corpus = [query_text] + [
        f"{b.name} accepts {b.accepted_categories} {b.accepted_categories} waste, located in {b.location}"
        for b in buyers
    ]

    vectorizer = TfidfVectorizer(stop_words="english")
    tfidf_matrix = vectorizer.fit_transform(corpus)

    similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()
    ranked = sorted(zip(buyers, similarities), key=lambda pair: pair[1], reverse=True)

    return [buyer for buyer, score in ranked[:top_k] if score > 0]
import os
from dotenv import load_dotenv

load_dotenv()
PROVIDER = os.getenv("AI_PROVIDER", "watsonx").lower()

def chat(system_prompt: str, user_prompt: str, max_tokens: int = 400) -> str:
    """Single entry point for the Gen AI layer. Everything else in the app calls this."""
    if PROVIDER == "watsonx":
        return _watsonx_chat(system_prompt, user_prompt, max_tokens)
    return _groq_chat(system_prompt, user_prompt, max_tokens)

def _watsonx_chat(system_prompt, user_prompt, max_tokens):
    from ibm_watsonx_ai import Credentials
    from ibm_watsonx_ai.foundation_models import ModelInference

    credentials = Credentials(
        url=os.getenv("WATSONX_URL"),
        api_key=os.getenv("WATSONX_API_KEY"),
    )
    model = ModelInference(
        model_id="ibm/granite-3-3-8b-instruct",
        credentials=credentials,
        project_id=os.getenv("WATSONX_PROJECT_ID"),
        params={"max_new_tokens": max_tokens, "temperature": 0.2},
    )
    response = model.chat(messages=[
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt},
    ])
    return response["choices"][0]["message"]["content"].strip()

def _groq_chat(system_prompt, user_prompt, max_tokens):
    from groq import Groq
    client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        max_tokens=max_tokens,
        temperature=0.2,
    )
    return response.choices[0].message.content.strip()
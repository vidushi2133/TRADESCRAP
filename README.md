# ♻️ TradeScrap

### Turning industrial waste into something useful.

TradeScrap is a B2B marketplace that helps industries find other businesses that can actually use their waste.

The basic idea is pretty simple:

**What is waste for one company could be a raw material for another.**

We built TradeScrap to make that connection easier using AI.

---

## 💡 Why did we build this?

Industries produce a huge amount of waste every day — textile scraps, metal waste, plastic, wood, and many other materials.

The problem is that finding someone who can reuse a particular type of waste isn't always easy. A company might have hundreds of kilograms of usable material but no idea who might want it.

At the same time, another business might be looking for exactly that material.

So we thought:

**What if there was a platform that could connect them?**

That's where TradeScrap came from.

---

## 🚀 What does TradeScrap do?

A waste producer can simply list what they have.

For example:

> "I have 200 kg of cotton scraps and some metal shavings."

Instead of making the user manually figure everything out, our system uses AI to understand the description, classify the waste and find potential buyers.

The platform also looks at the location of the businesses and gives a match score along with an explanation of why the buyer was recommended.

---

## 🤖 Where does AI come in?

We use **IBM Granite through IBM watsonx.ai** for the AI part of the project.

Some of the things AI helps us with are:

- Understanding natural-language waste descriptions
- Classifying different types of waste
- Detecting potentially hazardous materials
- Giving confidence information for classifications
- Explaining why a particular buyer is a good match

For finding buyers, we use a RAG-based retrieval approach with **TF-IDF and cosine similarity**.

Basically, we compare the waste description with buyer requirements and find the ones that are the most relevant.

---

## 🎙️ You can also describe your waste using voice

Instead of typing everything, users can use voice input.

We use **Whisper** to convert the speech into text, which is then sent through the same classification and matching process.

---

## ⚠️ What about hazardous waste?

This was something we didn't want to ignore.

If the system detects potentially hazardous material, it doesn't simply send it to a random buyer.

Instead, it flags the listing for **human review**.

This gives the platform an extra safety layer and prevents potentially unsafe materials from being automatically matched.

---

## 📍 Matching isn't only about the material

A buyer might be a perfect match for some waste, but if they're extremely far away, the match may not be very practical.

So TradeScrap also considers **location** while generating matches.

We use GeoPy for location-based calculations.

The final recommendation considers things like:

- What the waste is
- What the buyer is looking for
- How similar the requirements are
- Where the businesses are located

---

## 📊 Impact tracking

We wanted the platform to show that reusing waste isn't just good for the environment — it can also have economic value.

TradeScrap tracks estimated:

- ♻️ Waste diverted
- 🌱 CO₂ avoided
- 💰 Economic value generated
- 🤝 Successful matches

These numbers can help users understand the potential impact of their transactions.

---

## 🛠️ Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- React Leaflet
- Recharts
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic

### AI
- IBM Granite 3.3 8B Instruct
- IBM watsonx.ai
- RAG-based retrieval
- TF-IDF
- Cosine Similarity
- OpenAI Whisper

### Other
- GeoPy
- REST APIs
- Git & GitHub

---

## 🔄 How it works

```text
User lists industrial waste
          ↓
Text / Voice input
          ↓
AI understands the waste
          ↓
Waste classification
          ↓
Hazard check
          ↓
Find relevant buyers
          ↓
Consider location
          ↓
Generate match score
          ↓
Explain the recommendation
          ↓
Track environmental + economic impact

# 🛡️ Raksha AI — Autonomous Emergency Command Center

Raksha AI is an autonomous, AI-powered emergency dispatch system designed for India. It handles live incoming phone calls from citizens in distress, processes their speech in real-time across multiple Indian languages, determines urgency, plots their exact location, and autonomously manages the dispatch flow using a **4-Agent LLM Orchestration Pipeline**—all visualized on a premium SaaS-level frontend dashboard.

## 🚀 Core Intellectual Property

### The 4-Agent Brain (`backend/agents/`)
Rather than relying on a single prompt, Raksha AI routes incoming Twilio transcriptions through four specialized, concurrent AI agents powered by **Google Gemini 2.5 Flash Lite**:

1. **Perception Agent:** Extracts distress score (0-100), critical keywords, emotion, and spoken language (Hindi, English, Hinglish, Kannada).
2. **Context Agent:** Uses LLMs to extract locations and geocodes them into precise lat/long coordinates via OpenStreetMap Nominatim.
3. **Reasoning Agent:** Determines the ultimate priority (CRITICAL, HIGH, MEDIUM, LOW) and generates dynamic conversation scripts in the caller's vernacular language.
4. **Orchestrator Agent:** Manages **Confidence-Gated Logic**:
   - **> 0.90 (Green Gate):** Auto-dispatch / Highly confident AI response.
   - **0.60 - 0.90 (Yellow Gate):** Ask clarifying questions to increase confidence.
   - **< 0.60 (Red Gate):** Immediate escalation to human supervisor.

### Hardware Integration: Raksha Pendant
A discreet, wearable pendant designed for immediate distress signaling. Pressing the pendant instantly triggers the emergency pipeline (escalating via the Red Gate protocol) and broadcasts precise GPS coordinates directly to the dashboard, completely bypassing the need to speak. *(See the `/Hardware` folder for 3D designs and schematics).*

---

## 🛠️ Setup Instructions

### 1. Prerequisites
- Python 3.12+
- Node.js 18+
- [ngrok](https://ngrok.com/) (for routing Twilio webhooks)
- A Twilio Account & Phone Number

### 2. Backend Setup
1. Navigate to the backend directory: `cd backend`
2. Create a virtual environment and install dependencies: `pip install -r requirements.txt`
3. Configure your `.env` file with your API keys (Twilio, Google Gemini SDK). *(See `.env.txt` for template)*
4. Start the server: `uvicorn main:app --reload --port 8000`

### 3. Frontend Setup
1. Navigate to the frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the Vite development server: `npm run dev`
4. Access the dashboard at `http://localhost:5173`

---

## 🧪 Testing & Demonstration

### Option A: Real Live Call (Twilio)
Our dedicated Twilio demo number is **`+1 754 256 2315`**. You can call this number directly to experience the AI emergency dispatch system in real-time.
1. Expose your local backend using ngrok: `ngrok http 8000`
2. In your Twilio Console, set your phone number's webhook to point to `https://<your-ngrok-url>.ngrok.io/api/webhook/voice`.
3. Call **`+1 754 256 2315`** and speak in English, Hindi, or Hinglish.
4. Watch the frontend dashboard map your location and update in real-time instantly.

### Option B: Fast Simulation (Terminal)
To quickly simulate incoming emergency requests to test the 4-Agent pipeline without a Twilio call:
1. Open a new terminal in the `backend` folder.
2. Run the simulation script: `python test_webhook_8001.py`
3. This sends an artificial payload to the webhook, which the agents will process and immediately push to the UI via WebSockets.

---

## 🏛️ Modern Tech Stack
- **Frontend:** React 18 (Vite), Tailwind CSS, Framer Motion (Animations), React-Leaflet (OSM mapping), Recharts.
- **Backend:** FastAPI (Python), SQLAlchemy (SQLite/PostgreSQL), WebSockets (Real-time sync).
- **AI Engine:** Google Gemini SDK (`gemini-2.5-flash-lite` for zero-latency).
- **Telephony:** Native Twilio Voice API (`<Gather>` and `<Say>`).
- **Geolocation:** OpenStreetMap (OSM) Nominatim API.

---

**Government of India**
🇮🇳 *Raksha • Suraksha • Nyay*

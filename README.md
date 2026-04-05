# 🏛️ Show-Me Assistant (Missouri DMV Chatbot)

An intelligent, autonomous virtual assistant designed to help Missouri residents navigate complex Department of Revenue (MoDOR) requirements. From identifying Real ID documents to mapping local DMV branches and deciphering emissions testing rules across specific counties, this bot relies on **live web agent capabilities** to ensure no stale data ever hits the user.

## ✨ Features

- **Google Search Grounding**: The backend intercepts user queries and autonomously browses `site:dor.mo.gov` to verify facts against the live Missouri government website instantly before generating a response.
- **Dynamic Google Maps**: Generates smart redirect links to local licensing offices based on the user's city or zip code.
- **Paced Chat UX**: Utilizes a custom React Markdown Typewriter effect alongside a bouncy CSS loading indicator to organically pace reading speeds and prevent "walls of text."
- **Smart Edge-Cases**: Instructed to hunt for hidden exemptions (e.g., Gateway Vehicle Inspection Program requirements in St. Louis) during complex registration queries.
- **Zero-Cost Unit Tests**: Implements a highly robust mock of the Google API using Vitest, guaranteeing offline, unmetered React UI and Express API testing.

## 🏗️ Technical Stack

- **Frontend**: React 19, Vite, Lucide React (Icons), React Markdown
- **Backend API**: Node.js, Express, CORS
- **Generative AI**: `@google/generative-ai` SDK (`gemini-2.5-flash`)
- **Testing framework**: Vitest, React Testing Library, Supertest, JSDOM

## 🚀 Getting Started

### 1. Installation Environment
Ensure you have Node.js (>v20) installed.
```bash
# Clone the repository
git clone [...]
cd mo-dmv-bot

# Install dependencies (ensure node_modules is clean)
npm install
```

### 2. Environment Configuration
Create a `.env` file inside the `server/` directory and bind your Google Gemini API key:
```env
# /server/.env
GEMINI_API_KEY="AIzaSy..."
```
*(Ensure your API token has standard search/grounding quotas enabled; Tier 1 billing is recommended for unthrottled Web Agent queries!)*

### 3. Run the Dual Stack

The architecture requires both the Vite Hot-Reloading UI and the Express Backend active simultaneously.

**Terminal 1: Vite Frontend**
```bash
npm run dev
# The UI compiles instantly and maps to http://localhost:5173 
```

**Terminal 2: Express Backend**
```bash
npm run server
# The backend handles LLM orchestration at localhost:3000
```

## 🧪 Running Unit Tests

The testing suite utilizes `Vitest` bound with `JSDOM` and `Supertest` to simulate user interactions and express routing without hitting live Google quotas.

```bash
# Run the test suite once
npm test -- --run

# Or launch it in interactive watch-mode
npm test
```

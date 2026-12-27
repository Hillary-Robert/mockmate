# MockMate

**Free AI interview practice.** MockMate asks realistic questions for the job you want, then gives honest, structured feedback on every answer.

🔗 **Live demo:** [trymockmate.vercel.app](https://trymockmate.vercel.app)

![MockMate screenshot](docs/screenshot.png)

## Features

- **Tailored questions:** paste a job posting and get questions based on the actual role, skills and duties
- **Instant feedback:** a score out of 10, strengths, improvements and a STAR structure check
- **Stronger answer:** an improved version of your answer that uses only facts you gave, with placeholders for missing details
- **Follow-up questions:** the AI digs deeper into your answer, like a real interviewer
- **Voice answers:** speak your answer with the 🎤 button (Chrome, Edge, Safari)
- **Session summary:** average score, best and weakest answers, and one click to retry weak ones
- **Answer helpers:** a timer, word count, length guidance and ⌘/Ctrl + Enter to submit
- **History:** all your answers and feedback saved in your browser
- **Bring your own key:** optionally use your own free Groq API key

## Tech stack

| Area | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| AI | [Groq API](https://groq.com) with `openai/gpt-oss-120b` |
| Voice | Web Speech API |
| Storage | Browser `localStorage` |
| Hosting | Vercel |

## How it works

```
Browser (React UI)
   │  POST /api/questions   (role, job posting, type, count)
   │  POST /api/feedback    (question, answer, mode)
   ▼
Next.js API routes  ──►  Groq API (LLM)
   (API key stays on the server)
```

The Groq API key is only used in server-side API routes, so it's never exposed in the browser.

## Getting started

### Prerequisites

- Node.js 20.9 or newer
- A free Groq API key from [console.groq.com](https://console.groq.com)

### Setup

```bash
git clone https://github.com/Hillary-Robert/mockmate.git
cd mockmate
npm install
cp .env.example .env.local
```

Add your key to `.env.local`:

```bash
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b
```

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```
app/
  api/
    questions/route.ts   # Generates interview questions
    feedback/route.ts    # Scores answers and asks follow-ups
  layout.tsx             # Root layout, font, metadata
  page.tsx               # Main page with tabs
  globals.css            # Tailwind and theme
components/              # UI components (SetupForm, PracticeSession, etc.)
hooks/
  useSpeechRecognition.ts  # Voice input hook
lib/
  groq.ts                # Server-side Groq API helper
  api.ts                 # Client-side fetch helpers
  storage.ts             # localStorage helpers
  types.ts               # Shared TypeScript types
```

## Privacy

- Your answers and history are stored **only in your browser** (`localStorage`). There's no database.
- Answers are sent to the Groq API to generate feedback.
- Voice input uses your browser's speech recognition. In Chrome, audio is processed by Google's servers.

## Roadmap

- [ ] Rate limiting on API routes
- [ ] Dark mode
- [ ] Export answers to PDF
- [ ] Progress tracking over time

## Author

Built by **Hillary Robert**. [GitHub](https://github.com/Hillary-Robert)

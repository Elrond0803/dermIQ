# DermIQ – IBM Powered Facial Skin Analysis

An AI-powered facial skin analysis platform built with React + Vite, styled with the IBM Carbon design language, and powered by the Anthropic (Claude) API acting as IBM Watson Visual Recognition.

---

## Features

- **Facial Upload** – drag-and-drop or click to upload any facial photo
- **Watson Skin Analysis** – AI detects blemishes, blackheads, dark circles, pits, eye bags, hyperpigmentation, fine lines, open pores, and more
- **Beauty Score** – overall score out of 100 with a letter grade, plus 6 sub-metrics (hydration, radiance, clarity, texture, tone evenness, pore visibility)
- **Condition Tags** – detected skin issues tagged by severity (high / med / low) and facial zone — click any to instantly ask Watson about it
- **Watson Chatbot** – recommends real skincare products at Budget / Mid-range / Luxury price points
- **IBM Carbon Dark UI** – IBM Plex fonts, Carbon design tokens throughout

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Add your API key

Copy the example env file and fill in your key:

```bash
cp .env.example .env
```

Open `.env` and replace the placeholder:

```
VITE_ANTHROPIC_API_KEY=sk-ant-...your-key-here...
```

Get your key at: https://console.anthropic.com

### 3. Start the dev server

```bash
npm run dev
```

The app opens automatically at **http://localhost:3000**

---

## Project Structure

```
dermiq/
├── public/
│   └── index.html
├── src/
│   ├── api/
│   │   └── watson.js          # Anthropic API calls (skin analysis + chat)
│   ├── components/
│   │   ├── Header.jsx          # Top navigation bar
│   │   ├── Header.module.css
│   │   ├── UploadZone.jsx      # Drag-and-drop image upload
│   │   ├── UploadZone.module.css
│   │   ├── ImagePreview.jsx    # Preview with scan overlay
│   │   ├── ImagePreview.module.css
│   │   ├── AnalysisResults.jsx # Score, metrics, issue tags, report
│   │   ├── AnalysisResults.module.css
│   │   ├── ChatPanel.jsx       # Watson chatbot + product recommendations
│   │   └── ChatPanel.module.css
│   ├── styles/
│   │   └── global.css          # CSS variables, animations, base styles
│   ├── App.jsx                 # Root component + state management
│   ├── App.module.css
│   └── main.jsx                # React entry point
├── .env.example                # Template for environment variables
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

---

## Build for Production

```bash
npm run build
```

Output goes to `dist/`. Serve with any static host (Netlify, Vercel, GitHub Pages).

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Framework   | React 18                            |
| Build tool  | Vite 5                              |
| Styling     | CSS Modules + IBM Plex fonts        |
| AI Vision   | Anthropic Claude (claude-sonnet-4)  |
| AI Chat     | Anthropic Claude (claude-sonnet-4)  |
| Design      | IBM Carbon Design Language          |

---

## Notes

- The app calls the Anthropic API **directly from the browser** using `anthropic-dangerous-direct-browser-access: true`. This is fine for local development but for production you should proxy the request through your own backend to keep the API key secret.
- Image data is converted to base64 and sent directly to the API — nothing is stored on any server.

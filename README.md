# 💬 RAG Frontend — React + Vite + Tailwind + Streaming Chat UI

This is the frontend for the **RAG Chat with PDF** system.  
It allows users to:

- Upload PDFs  
- Chat with documents  
- Get streamed responses from backend  
- See typing animation  
- Modern UI with avatars, animations, mobile responsiveness  

Backend repo:  
👉 https://github.com/pranil22/rag-backend

---

## 🚀 Features

### 🖼 UI / UX
- ChatGPT-style clean UI  
- Typing animation for LLM messages  
- PDF upload UI (draggable)  
- Auto-scroll to latest message  
- Enter-to-send behavior  
- Floating send button  
- Avatars for user & bot  
- Dark mode removed (light theme only)  
- Fully mobile responsive  

### 🔌 API Integration
- Uses **streaming fetch** for LLM responses  
- Works with FastAPI → Railway backend  
- Uses environment variable `VITE_API_BASE`  

---

## 📁 Project Structure

```
src/
│
├── components/
│   ├── ChatBox.tsx        # Chat UI, streaming, avatars, typing animation
│   ├── FileUpload.tsx     # PDF upload UI
│
├── pages/
│   ├── Upload.tsx         # Upload → Chat screen
│
├── api/
│   └── index.ts           # API base URL
│
├── types/
│   └── chat.ts            # Chat message & API types
│
├── App.tsx
├── main.tsx
└── index.css
```

---

## ⚙️ Installation (Local Development)

### 1️⃣ Clone the repo

```bash
git clone repo-link cd frontend
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Create `.env` file

```
VITE_API_BASE=http://localhost:8000
```

### 4️⃣ Run development server

```bash
npm run dev
```

Frontend → http://localhost:5173

---

## 🧪 PDF Upload & Chat Flow

### 1. Upload PDF  
Component: `FileUpload.tsx`

- Sends POST `/upload` to backend  
- Receives `docId`

### 2. Start Chat  
Component: `ChatBox.tsx`

- Uses `/chat`  
- Streams tokens with:

```ts
const reader = response.body?.getReader();
```

- Displays each streamed token in real-time  
- Typing animation  

---

## 🐳 Docker Support (Optional)

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

EXPOSE 4173
CMD ["npm", "run", "preview"]
```

Build:

```bash
docker build -t rag-frontend .
```

Run:

```bash
docker run -p 4173:4173 rag-frontend
```

---

## 🚀 Deploy to Vercel (Recommended)

### 1. Add environment variable in Vercel

```
VITE_API_BASE=https://your-backend.up.railway.app
```

### 2. Deploy

```bash
vercel
```

---

## 🔌 Environment Variables

| Variable | Description |
|---------|-------------|
| `VITE_API_BASE` | Backend URL (local or deployed) |

---

## 🔧 Troubleshooting

### ❌ Chat disappears  
Make sure to pass props correctly:

```tsx
<ChatBox
  docId={docInfo.docId}
  messages={messages}
  onMessagesChange={setMessages}
/>
```

### ❌ Streaming not working  
Backend must return:

```python
return StreamingResponse(rag_answer(query), media_type="text/plain")
```

### ❌ CORS errors  
Backend should allow your Vercel domain.

---

## 📜 License

MIT License — free to use and modify.

---

## 🙌 Credits

Built with ❤️ using React, Vite, Tailwind, and Gemini.

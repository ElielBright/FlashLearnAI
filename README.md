# ⚡ FlashLearnAI

**FlashLearnAI** is an intelligent, privacy-first web application that automatically generates high-quality study flashcards directly from your lecture slides, documents, and notes. Built on top of **Next.js**, **LangChain**, and **Ollama**, it runs its AI models entirely locally—meaning your data never leaves your machine.

---

## ✨ Features

- 🧠 **100% Local AI Processing:** Uses [Ollama](https://ollama.ai/) to run state-of-the-art open-source models (`qwen2.5:3b` for generation, `nomic-embed-text` for embeddings) locally. No API keys needed.
- 📄 **Multi-Format Document Support:** Upload PDFs, Word documents, PowerPoint presentations, and more.
- 🎯 **Intelligent Topic Mapping:** Automatically uses a RAG (Retrieval-Augmented Generation) pipeline to extract major themes and generate context-accurate flashcards.
- 📇 **Multiple Export Options:**
  - **Anki (.txt):** Ready to be imported directly into Anki.
  - **Printable HTML:** A gorgeous, self-contained offline web page that lets you flip cards, use keyboard shortcuts, and study anywhere without an internet connection.
  - **JSON:** For developers or other custom integrations.
- 🎨 **Modern, Beautiful UI:** Built with **Tailwind CSS**, **Framer Motion**, and **Base UI** for a sleek, responsive, and engaging user experience.

---

## 🛠️ Tech Stack

- **Framework:** Next.js (App Router), React 19
- **Styling:** Tailwind CSS, Framer Motion, Shadcn UI
- **AI & RAG:** LangChain, ChromaDB
- **Local LLM Server:** Ollama
- **Document Parsing:** PDF-Parse, Mammoth, OfficeParser

---

## 🚀 Getting Started

### Prerequisites

1. **Node.js** (v18 or higher)
2. **Ollama**: Download and install from [ollama.ai](https://ollama.ai/).

### 1. Set Up Local AI Models

Once Ollama is installed, you need to pull the required models. Open your terminal and run:

```bash
# Pull the language model used for generating flashcards
ollama pull qwen2.5:3b

# Pull the embedding model used for document understanding
ollama pull nomic-embed-text
```

*Note: Ensure the Ollama background service is running before starting the app.*

### 2. Clone the Repository

```bash
git clone https://github.com/yourusername/flash-learn-ai.git
cd flash-learn-ai
```

### 3. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## 📖 How It Works

1. **Upload:** You upload a document (PDF, Docx, Pptx).
2. **Extraction:** The app extracts raw text from your files.
3. **Chunking & Embedding:** LangChain chunks the text and uses `nomic-embed-text` to create embeddings.
4. **Topic Extraction:** `qwen2.5:3b` reads the document map and pulls out 3-6 major themes.
5. **Generation:** For each theme, the app retrieves the most relevant text chunks and prompts the AI to generate high-quality, non-repetitive flashcards.
6. **Export:** Choose your preferred export format and start studying!

---

## 🤝 Contributing

We welcome contributions to make FlashLearnAI even better! 

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 🙏 Acknowledgements

- [Next.js](https://nextjs.org/)
- [Ollama](https://ollama.ai/)
- [LangChain](https://js.langchain.com/)
- [Tailwind CSS](https://tailwindcss.com/)

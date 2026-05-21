# Legal Counsel AI

An enterprise-grade, production-ready AI agent workspace designed for corporate contract negotiation, risk mitigation analysis, and human-in-the-loop legal redlining. Built on an asynchronous graph architecture using LangGraph.js and a highly polished, responsive 3-pane Notion-inspired system interface.

<p align="center">
  <video src="https://github.com/user-attachments/assets/03e43c53-610c-4aa9-bd4c-a3ab0062e705" width="100%" controls></video>
</p>

*Complete agent workflow: contract parsing → automatic liability risk detection → human-in-the-loop redline generation → cryptographic/interactive diff verification → persistent session synchronization*

[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js)](https://nextjs.org/)
[![LangGraph](https://img.shields.io/badge/LangGraph.js-1.2-green?logo=langchain)](https://langchain-ai.github.io/langgraphjs/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-blue?logo=postgresql)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.16-2D3748?logo=prisma)](https://www.prisma.io/)

---

## Technical Architecture and Refactoring Overview

Legal Counsel AI abstracts complex multi-agent orchestration into a high-fidelity workspace. The core system architecture maps a strict division of labor between transactional edge servers, persistent storage layers, and modern UI compilation rules.

### Frontend Architecture (The 3-Pane Ecosystem)
The layout has been entirely rebuilt into an isolated three-pane split-screen panel system designed to minimize cognitive load during contract reviews:
- **Pane 1: Sidebar Channel Controller (260px)**: Manages state histories, lists past contract records, and exposes optimized CRUD controls for managing thread records natively. Supports inline Notion-style active renaming fields directly within the navigation view.
- **Pane 2: Document Core & Metadata Dashboard (Flexible)**: Displays the primary contract file content being analyzed. Features an integrated top calling module that instantly summarizes primary legal metrics (such as Governing Law, Limitation of Liability Caps, and Indemnification balances) to allow immediate evaluation.
- **Pane 3: AI Counsel Streaming Node (450px)**: Hosts the real-time interaction workflow. It uses a custom interface layer to limit text layouts to 450px wide, allowing clear parsing of technical explanations and structured action triggers without disrupting the central file view.

### Advanced Tool Interaction and GitHub-Style Diff Viewer
Rather than outputting unstructured text tokens or raw JSON blocks into a chat interface, the interactive system hooks explicitly check for human authorization gates (`human_approval`). 

When an agent requests permission to apply a liability shift or redline edit, the UI component intercepts the operation payload. It renders a clean code-diff block displaying deleted or original terms in soft red strikethrough styling and the proposed protective legal text in soft green.

### Backend and Memory State Engine
- **Graph State Loop**: Built with LangGraph.js to enforce explicit processing branches. The agent can trigger external tools (like search, compliance parsing, or database queries) but hits an immutable safety boundary whenever finalizing data states or accepting liability modifications.
- **Relational Integrity**: Backed by a PostgreSQL database synchronized via Prisma ORM. Models use strict `onDelete: Cascade` rules to ensure that removing a contract thread cleanly purges dependent messages, tool records, and session data, maintaining clean schema hygiene.

---

## Core System Features

### Human-in-the-Loop Tool Approval Interlocks
- Halts execution automatically before executing critical modifications.
- Offers interactive parameters allowing developers or users to accept, deny, or alter inputs before committing changes to the state.
- Supports selective auto-approval switches for safe, lower-priority operations.

### Dynamic Tool Orchestration via Model Context Protocol (MCP)
- Implements the complete standard for Model Context Protocol integration.
- Supports both standard input/output (stdio) and HTTP network execution layers.
- Exposes runtime configurations to attach external compliance databases or file-system paths dynamically via the UI without modifying underlying files.

### Multimodal Document and File Processing
- Supports full processing for images, dense text, and legal PDF assets.
- Integrates with S3-compatible cloud engines (MinIO for isolated development, AWS S3 or Cloudflare R2 for production deployments).
- Handles server-side processing to transform data objects into optimized payloads for LLM parsing.

### Real-time Streaming Performance
- Employs Server-Sent Events (SSE) to facilitate instant text streaming.
- Employs React Query for optimistic local UI re-renders, preventing loading flickering across navigations.
- Complete fallback protections that intercept hydration warnings and schema discrepancies gracefully.

---

## Quick Start Installation Guide

### Prerequisites
- Node.js 18+ and pnpm (or pnpm v10.33.0 compatibility)
- Docker (for executing native PostgreSQL and MinIO microservices)
- Valid API credentials for OpenAI, Anthropic, or Google AI models

### 1. Repository Setup
```bash
git clone [https://github.com/RAKSHEDHA/agentailor.git](https://github.com/RAKSHEDHA/agentailor.git)
cd agentailor
npm install --legacy-peer-deps

```

### 2. Environment Configuration

Create a `.env.local` file in the root path:

```env
# Database Connections
DATABASE_URL="postgresql://user:password@localhost:5434/agent_db"

# LLM Providers Activation
OPENAI_API_KEY="sk-proj-..."
GOOGLE_API_KEY="AIzaSy..."
ANTHROPIC_API_KEY="sk-ant-..."

# Default Application Control
DEFAULT_MODEL="gpt-4o-mini"

```

### 3. Initialize Background Infrastructure Services

```bash
docker compose up -d

```

### 4. Sync Database Schema Frameworks

```bash
npx prisma db push

```

### 5. Start Local Development Environment

```bash
npm run dev

```

Open your browser and navigate to `http://localhost:3000` to interact with the platform.

---

## Detailed Directory and File Matrix

```
src/
├── app/                 # Next.js App Router Tree
│   ├── api/             # Secure API Routes (SSE Stream, Uploads, Thread CRUD)
│   └── thread/          # Parametrized Thread Route Controllers
├── components/          # React Workspace UI Layout Core
│   ├── ui/              # Primitive Layout Elements (Scroll-Area, Buttons)
│   ├── AIMessage.tsx    # Renders Markdown & Toggles Tool Calls
│   ├── Sidebar.tsx      # Handles Thread Navigation and Inline Edits
│   ├── Thread.tsx       # State Orchestrator connecting useChatThread hooks
│   └── ToolCallDisplay.tsx # Intercepts approval payloads and renders the Diff Viewer
├── hooks/               # State Lifecycle Hooks (useChatThread, useThreads)
├── contexts/            # Context Layers (ThreadContext, UISettingsContext)
├── lib/                 # Base Integrations (Prisma Client, LangGraph Configs)
└── types/               # Type Definitions (MessageResponse, ToolApprovalCallbacks)

```

---

## Learning and Structural References

### Model Context Protocol

* Protocol Specification: https://spec.modelcontextprotocol.io/
* Official Community Tool Repositories: https://github.com/modelcontextprotocol/servers

### State Machines and Frameworks

* LangGraph.js Engine Documents: https://langchain-ai.github.io/langgraphjs/
* Prisma Schema References: https://www.prisma.io/docs

---

## License

This software workspace is distributed under the conditions of the MIT License. See the full [LICENSE](https://www.google.com/search?q=LICENSE) text file inside the project directory for details.

---

## Production Optimization and Contact

If you want to integrate this enterprise agentic system blueprint within your operations or look into specific latency enhancements, architecture parameters, or advanced RAG graphs:

Connect on LinkedIn: [Rakshedha](https://www.google.com/search?q=https://www.linkedin.com/in/rakshedha)

```

```
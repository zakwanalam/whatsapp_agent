# WhatsApp Lead Qualification Agent

Minimal scaffold to receive WhatsApp messages (via WATI -> n8n), qualify leads, and return structured JSON for automation.

Quick start

1. Install dependencies

```bash
cd whatsapp_agent
npm install
```

2. Run locally

```bash
cp .env.example .env
# set env vars
npm run dev
```

Endpoints

- `POST /webhook` — receives messages from n8n (forwarded from WATI). Returns structured JSON `{ success, lead }`.

What the scaffold does

- `src/index.js` — Express server with `/webhook` endpoint.
- `src/qualifier.js` — simple rule-based qualifier (replace with LangChain/LangGraph + OpenAI later).

n8n configuration (high level)

1. WATI -> n8n
  - Configure WATI to send incoming messages to an n8n HTTP Webhook node.
  - Use the default WATI webhook payload; no transformation required for this scaffold.

2. n8n workflow
  - Node: `Webhook` (receive from WATI)
  - Node: `HTTP Request` (POST) -> forward payload to your agent's `/webhook` endpoint (e.g., `https://your-host.example.com/webhook`).
    - Method: POST
    - Body Content Type: JSON
    - Body: use the incoming webhook JSON (no changes) or map necessary fields (`messages[0]`, `from`, `text`).
  - Node: `IF` (optional) -> check `response.body.lead.qualified`.
    - If true: Node: `HTTP Request` -> Create ClickUp task (see below).
    - If true: Node: `HTTP Request` -> Send confirmation message back to customer via WATI API.
    - If false: Node: `Set` or `HTTP Request` -> optionally escalate to human or send qualifying questions.

3. ClickUp task creation (n8n HTTP Request node)
  - URL: `https://api.clickup.com/api/v2/list/{{LIST_ID}}/task`
  - Method: POST
  - Headers: `Authorization: {{CLICKUP_TOKEN}}`, `Content-Type: application/json`
  - Body example:

```json
{
  "name": "New lead from WhatsApp - {{ $json["lead"]["id"] }}",
  "description": "Lead details:\nPhone: {{ $json["lead"]["contact"]["phone"] }}\nEmail: {{ $json["lead"]["contact"]["email"] }}\nMessage: {{ $json["lead"]["text"] }}",
  "assignees": [],
  "status": "open"
}
```

4. Send message via WATI (n8n HTTP Request)
  - Use WATI API to send a WhatsApp message back confirming receipt or next steps.

Notes & next steps

- Replace `src/qualifier.js` with a LangChain prompt that calls the LLM and does RAG with pgvector.
- Add persistence: store leads and conversations in PostgreSQL.
- Add LangGraph workflow integration to orchestrate Agents.

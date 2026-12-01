# HORIZON AI starter

A minimal Node.js backend for the first HORIZON AI deployment.

## Endpoints

- `GET /` - service status
- `GET /health` - database and AI configuration health
- `POST /api/research` - sends a research question to Anthropic Claude

Example request:

```bash
curl -X POST https://YOUR-SERVICE.onrender.com/api/research \
  -H "Content-Type: application/json" \
  -d '{"question":"Explain the major drivers shaping humanity in 2050."}'
```

## Render deployment

1. Push this repository to GitHub.
2. In Render, choose **New +** then **Web Service** and connect `horizon-ai`.
3. Use `npm install` as Build Command and `npm start` as Start Command.
4. Add environment variables in Render:
   - `ANTHROPIC_API_KEY`: your active Anthropic API key
   - `DATABASE_URL`: the **Internal Database URL** from the Render PostgreSQL page
   - `ANTHROPIC_MODEL`: `claude-3-5-sonnet-latest`
5. Deploy. Check `/health`.

Never put API keys in GitHub, source files, screenshots, or messages. Add them only in Render's Environment settings.

## Database note

The first version verifies the PostgreSQL connection. It does not yet create research tables or persist conversations. Those are the next implementation step after the service is live.

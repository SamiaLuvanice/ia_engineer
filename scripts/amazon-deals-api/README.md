# Amazon Deals API (Playwright)

Small local service that renders `https://www.amazon.com.br/deals` in Chromium and returns structured JSON for n8n.

## Run

```powershell
cd scripts/amazon-deals-api
npm install
npm start
```

Endpoints:

- `GET http://127.0.0.1:3456/health`
- `GET http://127.0.0.1:3456/amazon-deals`

The n8n workflow **Amazon Deals BR** calls `http://host.docker.internal:3456/amazon-deals` (Docker Desktop → host).

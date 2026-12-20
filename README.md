# AgriVision AI

Farm helper in English and Tamil: crop disease check from a photo, fertilizer calculator and farming questions, weather and irrigation tips, and mandi prices.

## Run it
1. Install Node.js 18 or newer from https://nodejs.org
2. Unzip, then double-click `start.bat` (Windows) or run `./start.sh` (Mac/Linux)
3. Open http://localhost:3000

## Add your free keys
Open the `.env` file (created on first start), paste the keys, save and restart.

| Feature | Needs |
|---|---|
| Weather, fertilizer calculator | nothing |
| Crop disease scan, questions | `GROQ_API_KEY` from https://console.groq.com/keys |
| Market prices | `DATA_GOV_API_KEY` from https://data.gov.in |

Never share `.env` or upload it to GitHub.

## Open on your phone
Set `HOST=0.0.0.0` in `.env`, restart, and open `http://YOUR-PC-IP:3000` on a phone on the same Wi-Fi.
Use only a trusted network: there is no login. "Use my location" needs HTTPS on phones, so search by town.

## Good to know
- Disease results are AI estimates, not a lab diagnosis. The confidence label is the model's own judgement.
- AI runs on Groq (`qwen/qwen3.8-27b`). Submitted photos and questions are sent to Groq.
- Groq's free plan limits requests and tokens per minute and per day, so wait a moment if you hit the limit.
- Fertilizer doses are TNAU general recommendations for Tamil Nadu.
- Open-Meteo's free service is for non-commercial use.
- Before putting this online for the public, add login, HTTPS and stronger rate limits.

## Test
`npm test`

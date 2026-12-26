# 15D Weather Intelligence

Central weather-data Worker for 15D Wings applications, including Charter Operators (OCC) and Sub-72.

## Runtime
- Cloudflare Worker: `15d-weather-intelligence`
- Entry point: `worker.js`
- Wrangler configuration: root-level `wrangler.toml`
- General weather: Google Weather API
- Aviation observations and forecasts: AviationWeather.gov METAR/TAF

## Endpoints

### Health
`GET /v1/health`

Reports Worker availability and whether the Google Weather API credential is configured.

### Point weather
`GET /v1/point?lat=<latitude>&lon=<longitude>&icao=<ICAO>`

Returns normalised general weather, aviation METAR/TAF data when an ICAO station is supplied, source freshness, and explicit limitations.

## Required GitHub Actions secrets
Configure these under **Settings → Secrets and variables → Actions**:
- `CLOUDFLARE_API_TOKEN` — token permitted to deploy Workers and manage Worker secrets.
- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare account ID.
- `GOOGLE_WEATHER_API_KEY` — Google Weather API key.

Never commit provider credentials.

## Deployment
Pushes to `main` that modify Worker source/configuration or the deployment workflow trigger deployment. Manual production deployment requires typing `DEPLOY`.

The workflow deploys using the root-level `wrangler.toml` and installs the Google API credential as a Worker secret. Because the Worker is intentionally not exposed on `workers.dev`, consumers should verify `/v1/health` through their Cloudflare service binding.

## Consumer integration
Consumers should use a Cloudflare service binding named `WEATHER_INTELLIGENCE` pointing to the exact Worker name `15d-weather-intelligence`. Preserve the existing `/v1/point` response contract during consumer migration.

## Aviation limitations
METAR and TAF are station products and do not describe the complete en-route atmosphere. General weather is not an approved aviation weather briefing or dispatch release. This service does not determine flight-level turbulence, wind shear, icing, NOTAM impact, or aircraft-specific dispatch suitability. Missing or stale provider data must never be interpreted as favourable conditions.

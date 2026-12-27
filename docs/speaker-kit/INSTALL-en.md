# Smart Speaker Skill — Install Guide (English)

> The only thing you ever type: your API token, once.

1. **Get your token**: email contact@culture-of-china.com (name + intended use) — this is your activation certificate, issued within 24 hours, shown once. Trial = 10 calls/day for 7 days; commercial $9.9 / 30 days (2,000/day).
2. **Register a free developer account**: developer.amazon.com (Alexa) or console.actions.google.com (Google).
3. **Create a skill**: Create Skill → name it (recommended: *Chinese Fortune* or *Chinese Culture*) → Custom type → pick your language.
4. **Paste the skeleton**: copy the ~40-line webhook skeleton from the kit into any free cloud function (e.g., Cloudflare Workers).
5. **Paste your token once** into the environment variable. Done.
6. **Skill description**: "entertainment & cultural learning, AI assistant".
7. **Submit for certification** (usually 1–3 days).
8. **Talk**: "Alexa, open Chinese Fortune — today's hexagram".

> Upgrades happen server-side automatically; check https://www.culture-of-china.com/api/speaker-version for skeleton updates.
> Activation: the skeleton is freely downloadable, but a signed token is required to activate it.
> Support: contact@culture-of-china.com

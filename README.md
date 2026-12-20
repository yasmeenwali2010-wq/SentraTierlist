# Sentra Tierlist

MCTiers-style Minecraft PvP tier list. Gamemodes: Axe, Crystal, Sword, Mace, Nethpot, SMP, UHC, Diapot.

## Repo layout

```
index.html            the website
package.json
api/_lib.js           tiers, points, titles, Redis client
api/tier-update.js    POST: the Discord bot sends results here
api/players.js        GET: the website reads rankings from here
bot/bot.js            optional: your own bot with a /tier command
bot/.env.example
```

Put `index.html` and `package.json` in the repo root and the three files in `api/` in the `api/` folder.
Do not put `bot/` on Vercel; it runs somewhere else (step 5).

## 1. Deploy (Vercel + GitHub)

1. Push everything to your GitHub repo.
2. Vercel -> Project -> Settings -> Environment Variables.
3. Add `TIER_SECRET` with a long random value (for example 32+ random characters).
4. Check the Upstash Redis integration added `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`
   (or `KV_REST_API_URL` and `KV_REST_API_TOKEN`). Either pair works.
5. Redeploy: Deployments -> latest -> Redeploy. Variables only apply to new deployments.

## 2. Test the API

```
curl -X POST https://YOUR-SITE.vercel.app/api/tier-update \
  -H "Authorization: Bearer YOUR_TIER_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"player":"Notch","gamemode":"sword","tier":"HT3","region":"EU"}'
```

Expected: `{"ok":true,...}`. Open the site; Notch appears in Overall and Sword.
Errors: 401 = wrong secret, 500 = `TIER_SECRET` missing or redeploy needed.

Accepted fields (aliases work): `player`/`username`/`ign`, `gamemode`/`mode`/`kit`, `tier`/`rank`/`result`, `region`.
Tiers: HT1-HT5, LT1-LT5, or `none` to remove. Secret can be sent as `Authorization: Bearer`, `x-api-key`, `x-tier-secret`, or a `secret` field in the body.

## 3. Connect the Discord bot you already use

In your Discord server, run the bot's `/connect-website` setup and enter:

- Website URL / endpoint: `https://YOUR-SITE.vercel.app/api/tier-update`
- Secret / API key: the exact `TIER_SECRET` value

Then submit a test result with `/rp`. If the site does not update, check Vercel -> Logs for the request.
If the bot sends different field names than the ones above, send me the sample JSON it posts and I will map it.

## 4. Or use your own bot (bot/bot.js)

1. https://discord.com/developers/applications -> New Application -> name it Sentra Tierlist.
2. Bot tab -> Reset Token -> copy it into `DISCORD_TOKEN`. Application ID goes in `CLIENT_ID`.
3. OAuth2 -> URL Generator: scopes `bot` and `applications.commands`, permission Send Messages and Embed Links. Open the URL and add the bot to your server.
4. Discord settings -> Advanced -> Developer Mode on. Right-click your server for `GUILD_ID`, right-click the tester role for `TESTER_ROLE_ID`.
5. Copy `.env.example` to `.env`, fill it in.
6. `cd bot && npm init -y && npm i discord.js` then run with `node --env-file=.env bot.js` (Node 20+).
7. In Discord: `/tier player:Notch gamemode:sword tier:HT3 region:EU`.

The bot must stay running 24/7. Free or cheap options: Railway, Render, Fly.io, or a VPS.
Vercel cannot host it because it only runs short functions.

## Points and titles

HT1 60, LT1 44, HT2 28, LT2 16, HT3 10, LT3 6, HT4 4, LT4 3, HT5 2, LT5 1.
Titles: Combat Master 400+, Combat Ace 250+, Combat Specialist 100+, Combat Cadet 50+, Combat Novice 10+, Rookie below that.
Edit them in `api/_lib.js`.

## Rename the site

The name appears in the `<title>` and logo in `index.html`. Add a custom domain in Vercel -> Settings -> Domains.

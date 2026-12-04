# CommitX Public API & SVG Reference

## Dynamic SVG Cards

All routes return `image/svg+xml; charset=utf-8` with `Cache-Control: public, max-age=300, s-maxage=900, stale-while-revalidate=1800`.

- `GET /api/card/[username]` (`?type=stats|streak|...`)
- `GET /api/streak/[username]`
- `GET /api/contributions/[username]`
- `GET /api/coding-dna/[username]`
- `GET /api/repositories/[username]`
- `GET /api/achievements/[username]`
- `GET /api/galaxy/[username]`
- `GET /api/growth/[username]`
- `GET /api/v1/cards/[username]/[cardType]`

Query Parameters:
- `theme`: `obsidian | cobalt | daylight | aurora | amber | monochrome`
- `accent`: 6-character hex string (e.g. `3B82F6`)
- `year`: `2008..2030`
- `compact`: `true | false`
- `hide_border`: `true | false`
- `show_icons`: `true | false`

## Versioned REST API (v1)

- `GET /api/v1/users/{username}/stats`
- `GET /api/v1/users/{username}/streak`
- `GET /api/v1/users/{username}/languages`
- `GET /api/v1/users/{username}/achievements`
- `GET /api/v1/users/{username}/repositories?limit=25&cursor=0`

Rate limits: 30 req/min anonymous; 300 req/min with an active `x-api-key` header.

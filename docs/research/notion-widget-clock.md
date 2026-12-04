# Notion widget research: a clock inside a Notion page

Access date for all sources: 2026-12-03. Primary sources only; anything not confirmed at a primary source is marked **UNVERIFIED**.

## TL;DR

- **Mechanism:** a Notion "widget" is a normal web page you host yourself and paste into a page as an `/embed` block. Notion shows it in an iframe. There is no Notion API that renders custom UI inside a page.
- **Recommendation:** build the clock as one static `index.html` (HTML, CSS and JS, no backend). Pass config in the query string (`?tz=…&h12=1&theme=dark`). Host it on Cloudflare Pages (free, unlimited static requests, `_headers` support). Paste the URL via `/embed`.
- **Newer option (2026):** Notion now has an `/html` block that renders an uploaded `.html` file in a sandboxed iframe inside Notion. It is worth trying for personal use. Its sandbox limits are not documented (UNVERIFIED), so URL-embed stays the main path.
- **Do not host a paid product on GitHub Pages.** Its terms forbid SaaS use.
- **Business later:** URL-param config scales to many users with no backend. Add a backend only when you need accounts or payments.

---

## 1. Mechanism for custom widgets in Notion today

### 1.1 `/embed` block (the main path)

- Notion says you can embed online content by typing `/embed` and pasting a URL. Source: [Embeds, bookmarks & link mentions](https://www.notion.com/help/embed-and-connect-other-apps).
- Notion renders embeds through the Iframely service, which covers "over 1,900 domains". Iframely and the embedded app may receive the viewer's IP address. Same source.
- The help page says "pretty much any online content can be embedded". It is not limited to the 1,900 domains. Same source.
- Paste the page URL (it should start with `https`), not an `<iframe …>` snippet. Same source.
- If a site refuses to be embedded, you get a "Failed to Load" error. Same source.
- If the embed does not look right, the help page says you can choose "Paste as bookmark" instead. Same source.
- Embeds that need login to an external site do not work in the Notion desktop or mobile apps. Same source.
- The API object for this block is `embed`, with a `url` field. Source: [Block reference, Embed](https://developers.notion.com/reference/block.md#embed).

### 1.2 What the embedded page must allow (X-Frame-Options / CSP)

- A page can be framed unless it sends restrictions. MDN: if `X-Frame-Options` is not sent and no other mechanism (such as CSP `frame-ancestors`) restricts embedding, the browser allows embedding. Source: [MDN X-Frame-Options](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options).
- `DENY` and `SAMEORIGIN` block framing by Notion. Same source.
- CSP `frame-ancestors` is the modern replacement and is more flexible. Sources: [MDN X-Frame-Options note](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options), [MDN frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors).
- For your widget: send neither header (framable by anyone), or send a `frame-ancestors` allow-list.
- The exact Notion origins to put in an allow-list (`https://www.notion.so`, `https://www.notion.com`, `notion.site` for published pages, and the desktop and mobile app origins) are **UNVERIFIED**. Notion does not publish this list in the docs I found. Do not allow-list until you confirm them in browser devtools.
- Sandboxing is controlled by the framing page, not by you. MDN: the `sandbox` attribute on an `<iframe>` restricts embedded content. Source: [MDN iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe).
- Whether Notion puts a `sandbox` attribute on regular URL embeds, and with which tokens, is **UNVERIFIED**. Keep the clock to plain HTML, CSS and JS with no popups, downloads or storage dependence.

### 1.3 Public API and integrations: they cannot render custom UI

- The API's block types include `embed`, which takes a `url` or an uploaded file. Nothing in the block reference lets a connection draw arbitrary UI. Source: [Block reference](https://developers.notion.com/reference/block.md).
- Connection types (personal access token, internal connection, OAuth integration, public integration) are about authentication and access to content. Source: [Connections and tokens](https://developers.notion.com/guides/connections-and-tokens/overview.md).
- An integration can create or edit a page that contains an embed block, but it does not host or render the widget. This follows from the block reference above; I found no doc that says otherwise.
- Link Previews (Notion's unfurl feature) render authenticated content for supported partner services only. Notion docs say it is for "selected partner services". Source: [Link Previews intro](https://developers.notion.com/guides/link-previews/introduction.md). It is not a general widget route.

### 1.4 Newer native features as of 2026

| Feature | Status | What it means for a clock |
| --- | --- | --- |
| **HTML block (`/html`)** | Live. In the app via `/html`; creatable via API since 2026-07-03. | Renders an uploaded `.html` file "interactively in a sandboxed iframe". You could upload `clock.html` and skip hosting. Sources: [Block reference, HTML blocks](https://developers.notion.com/reference/block.md#html-blocks), [Changelog 2026-07-03](https://developers.notion.com/page/changelog.md), [Notion 3.6 release notes](https://www.notion.com/releases/2026-07-01). |
| **Custom blocks** | Definition creation is in **private alpha**. You can only place existing definitions. | Not available to you. Source: [Working with markdown content, Custom blocks](https://developers.notion.com/guides/data-apis/working-with-markdown-content.md#custom-blocks). |
| **Workers (public beta)** | Run Node/TypeScript on Notion's hosted runtime. Capabilities: syncs, agent tools, webhooks. Business or Enterprise plan to deploy. | No UI rendering. Not a widget mechanism. Sources: [Workers overview](https://developers.notion.com/workers/get-started/overview.md), [What is the Notion Developer Platform](https://www.notion.com/help/what-is-the-notion-developer-platform). |
| **Dashboard widget views** | API supports widget placement in database dashboard views. | These are Notion's own view widgets, not custom ones. Source: [Changelog](https://developers.notion.com/page/changelog.md) (search "widget placement"). |

HTML-block details I could not confirm (all **UNVERIFIED**):
- Which sandbox tokens apply. For example, whether `allow-scripts` is on (Notion says "interactively", which implies it) and whether network `fetch` works.
- Whether the HTML block works on mobile.
- Plan requirements for creating one in the app.
- Whether a Notion help-center article exists. `notion.com/help/html-block` returned 404.

Practical test: paste a minimal clock into `/html` and see how it behaves, including on your phone.

---

## 2. Constraints on the embedded page

| Topic | What the primary sources say |
| --- | --- |
| **Resizing** | Users resize most embeds by dragging the black bars at the sides. Source: [Embeds help](https://www.notion.com/help/embed-and-connect-other-apps). Height is set by the user, not by your page. I found no documented iframe resize API (a `postMessage` handshake). **UNVERIFIED**; assume none. Make the layout fill any size with CSS (`100vw`, `100vh`, `vmin` or container units). |
| **Mobile** | Embeds that need login do not work in Notion's desktop or mobile apps (same page). A public, login-free page is fine by that rule. Whether in-app webviews apply any extra restrictions is **UNVERIFIED**; test in the iOS/Android app. |
| **Dark mode** | `prefers-color-scheme` is a standard media feature. Source: [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme). Inside the iframe it reflects the browser or OS setting. Whether it follows Notion's own in-app theme (a Notion setting can differ from the OS) is **UNVERIFIED**. Offer an explicit `?theme=dark\|light\|auto` param as a fallback. |
| **Read the Notion page or workspace?** | The iframe is a separate origin from Notion, so by the browser's same-origin rules it cannot read Notion's DOM or data. Notion provides no documented postMessage channel to embeds (**UNVERIFIED**, none found). The only way to read Notion data is the API with a token (see section 5). |
| **Cookies and localStorage** | Storage is keyed per top-level site in modern browsers. MDN describes this as state partitioning: embedded third-party content gets partitioned cookies and storage. Source: [MDN State Partitioning](https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/State_Partitioning) (written for Firefox; Chrome and Safari have similar policies, **UNVERIFIED** here). Do not depend on cookies or localStorage; they may be blocked, partitioned or cleared. Keep config in the URL. |

---

## 3. Minimal architecture: static clock, config via URL

```
Notion page ──/embed──▶ https://clock.example.com/?tz=Asia/Kolkata&h12=1&theme=dark
                         └── static index.html (no backend, no storage)
```

Query params (all optional):

| Param | Meaning | Default |
| --- | --- | --- |
| `tz` | IANA time zone, e.g. `America/New_York` | viewer's local zone |
| `h12` | `1` for 12-hour, `0` for 24-hour | `0` |
| `sec` | `1` to show seconds | `1` |
| `theme` | `light`, `dark` or `auto` | `auto` |

`Intl.DateTimeFormat` accepts any IANA `timeZone` and defaults to the runtime's zone. Source: [MDN Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat). An invalid zone throws `RangeError`; I confirmed this locally in Node 26, and the sketch catches it.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Clock</title>
<style>
  :root { color-scheme: light dark; --bg: #fff; --fg: #111; }
  @media (prefers-color-scheme: dark) { :root { --bg: #191919; --fg: #f1f1f1; } }
  :root[data-theme="light"] { --bg: #fff; --fg: #111; color-scheme: light; }
  :root[data-theme="dark"]  { --bg: #191919; --fg: #f1f1f1; color-scheme: dark; }
  html, body { height: 100%; margin: 0; background: var(--bg); color: var(--fg); }
  body { display: grid; place-items: center;
         font: 600 clamp(1.5rem, 18vmin, 6rem) ui-monospace, system-ui, sans-serif;
         font-variant-numeric: tabular-nums; }
</style>
<body><time id="t"></time>
<script>
  const q = new URLSearchParams(location.search);
  const theme = q.get("theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;

  const opts = { hour: "2-digit", minute: "2-digit", hour12: q.get("h12") === "1" };
  if (q.get("sec") !== "0") opts.second = "2-digit";
  let fmt;
  try {
    fmt = new Intl.DateTimeFormat(undefined, { ...opts, timeZone: q.get("tz") || undefined });
  } catch {                       // bad tz value: fall back to local zone
    fmt = new Intl.DateTimeFormat(undefined, opts);
  }
  const el = document.getElementById("t");
  const tick = () => { const d = new Date(); el.textContent = fmt.format(d); el.dateTime = d.toISOString(); };
  tick(); setInterval(tick, 1000);
</script>
```

Notes:
- Add a `<link rel="icon" href="data:,">` if you want to silence favicon requests.
- No external requests, no cookies, no storage, so it works under any of the iframe restrictions in section 2.
- Notion shows the iframe without a toolbar. The user picks the config by editing the embed URL, which is the whole "settings UI" for now.

---

## 4. Deployment options for a static site

| Host | Free tier (primary source) | Custom domain + HTTPS | Custom headers | Commercial use |
| --- | --- | --- | --- | --- |
| **Cloudflare Pages** | Static asset requests are "free and unlimited" on free and paid plans ([Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/)). 500 builds/month, 20,000 files, 25 MiB per file ([limits](https://developers.cloudflare.com/pages/platform/limits/)). | Free plan allows 100 custom domains per project (same limits page). HTTPS on custom domains: **UNVERIFIED** (not checked on a primary page). | `_headers` file, max 100 rules. Not applied to Pages Functions responses ([headers](https://developers.cloudflare.com/pages/configuration/headers/)). | Not restricted on the pages I read (limits and pricing). Check the Cloudflare terms before launch (**UNVERIFIED**). |
| **Netlify** | Free plan: 300 credits/month, hard limit, never charged ([credit-based plans](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/)). | Custom domain and HTTPS on free plan: **UNVERIFIED**. | `_headers` file or `netlify.toml` ([headers](https://docs.netlify.com/manage/routing/headers/)). | **UNVERIFIED.** |
| **Vercel** | Hobby: first 100 GB transfer, 1M function invocations per month ([fair use](https://vercel.com/docs/limits/fair-use-guidelines)). | **UNVERIFIED.** | `headers` in `vercel.json` ([headers](https://vercel.com/docs/headers)). | Hobby commercial-use restriction: **UNVERIFIED** (I did not find the clause in the docs I fetched). Read the Vercel terms before charging money. |
| **GitHub Pages** | 1 GB site size, soft limit 100 GB/month bandwidth, 10 builds/hour ([limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). | Custom domain supported ([about](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages)). | I found no documented way to set custom response headers: **UNVERIFIED**. Default headers are not documented. | **Not allowed for SaaS or online business** (limits page above). Fine for a free personal widget; wrong for a paid product. |

### What to check about `frame-ancestors` on each host

1. After deploying, run `curl -sI https://your-widget-url/` and read the headers.
2. Look for `X-Frame-Options` and `Content-Security-Policy`. If either has `DENY`, `SAMEORIGIN` or a `frame-ancestors` that excludes Notion, the embed will fail.
3. If you add a header on purpose, use the host's mechanism:
   - Cloudflare Pages / Netlify: a `_headers` file.
   - Vercel: `vercel.json`.
   - GitHub Pages: no known mechanism (**UNVERIFIED**).
4. Then paste the URL into a Notion `/embed` block in the desktop app, the browser and the phone app. The checks above tell you about headers; only the embed itself tells you about Notion's behaviour.

I did not find any of these hosts documented as sending `X-Frame-Options` by default on static files. Treat that as **UNVERIFIED** and use step 1 to confirm.

**Pick for now:** Cloudflare Pages. Free, unlimited static requests, `_headers` available, and no documented ban on commercial use.

---

## 5. Looking ahead (brief)

- **Per-user config, no accounts:** keep config in the URL. A tiny "generator" page can build the embed URL (form fields to a copyable link). Stateless, no database, no privacy burden.
- **Accounts or saved config:** needs a backend (database plus auth). Because iframe cookies and storage may be partitioned or blocked (section 2), a stored session inside the embed is risky. Prefer a signed token in the URL, or a short ID that maps to config on your server. Treat this as a design choice you must test in Notion, not a solved pattern (**UNVERIFIED**).
- **Paid subscription:** payments live on your own site (generator page). The widget URL carries a signed token that your server checks. This is a standard approach, not a Notion feature. Check your host's commercial-use terms first (see table above; GitHub Pages is out).
- **Reading Notion data (for example a countdown to a database date):** use a [public integration](https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview.md) with OAuth. Each user authorises their own access, and you can optionally list it on the Marketplace. Your server must hold the tokens, so this adds a backend. An embedded static page cannot read Notion data on its own.
- **Self-hosting:** a static bundle (`index.html` plus assets) behind any web server or object store works. A Docker image is just an nginx or Caddy container serving that folder. Self-hosters must make sure they do not send `X-Frame-Options: DENY` or a `frame-ancestors` that excludes Notion. Nothing in Notion's docs requires more.
- **Alternative to hosting at all:** Notion's HTML block lets a user upload an `.html` file directly, so a "self-host" story could be "download this file and upload it to Notion". Limits are unverified (section 1.4).

---

## Open items (UNVERIFIED, summarised)

1. Exact Notion origins to allow-list in `frame-ancestors`.
2. Whether regular URL embeds are sandboxed and with which flags.
3. HTML block sandbox tokens, network access, mobile support, and plan requirements.
4. Whether `prefers-color-scheme` inside the embed follows Notion's own theme.
5. Any iframe resize or postMessage API from Notion (none found).
6. HTTPS-on-custom-domain details for Cloudflare Pages, Netlify and Vercel; Vercel Hobby commercial clause; Netlify and Cloudflare commercial terms.
7. GitHub Pages custom-header support.
8. Chrome and Safari storage partitioning behaviour (MDN page covers Firefox).

## Sources

All accessed 2026-12-03.

Notion:
- https://www.notion.com/help/embed-and-connect-other-apps
- https://developers.notion.com/reference/block.md (Embed and HTML blocks sections)
- https://developers.notion.com/page/changelog.md (2026-07-03 HTML blocks; 2026-09-30 custom blocks)
- https://developers.notion.com/guides/data-apis/working-with-markdown-content.md
- https://developers.notion.com/guides/connections-and-tokens/overview.md
- https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview.md
- https://developers.notion.com/guides/link-previews/introduction.md
- https://developers.notion.com/workers/get-started/overview.md
- https://developers.notion.com/llms.txt (doc index, used to scan for widget or extension features)
- https://www.notion.com/help/what-is-the-notion-developer-platform
- https://www.notion.com/releases/2026-07-01
- https://www.notion.com/blog/introducing-developer-platform

Web standards (MDN):
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat
- https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/State_Partitioning

Hosts:
- https://developers.cloudflare.com/pages/configuration/headers/
- https://developers.cloudflare.com/pages/platform/limits/
- https://developers.cloudflare.com/pages/functions/pricing/
- https://docs.netlify.com/manage/routing/headers/
- https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/
- https://vercel.com/docs/headers
- https://vercel.com/docs/limits/fair-use-guidelines
- https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages

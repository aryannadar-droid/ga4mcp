# WhoseMyTG — Chrome Web Store listing

**Name:** WhoseMyTG
**Category:** Productivity → Tools
**Language:** English
**Developer / credits:** Aarya
**Icon:** `whosemytg/icons/icon128.png` (store icon, 128×128)

## Short description (manifest, 123/132 characters)
Find a brand's target groups from its website, ranked by buy-intent, with reasons to buy, ad angles and landing-page ideas.

## Detailed description
Who's actually going to buy this? WhoseMyTG answers that in about a minute, straight from the brand's website.

Open any brand's site, click the icon, and WhoseMyTG reads the page (or the whole site) and locks 2–5 target groups (TGs) that don't overlap. Every TG is defined by the buyer's situation, not just age and income, and each one gets a yes/no "bouncer question" that sorts a real person into exactly one TG.

WHAT YOU GET FOR EACH TG
• A 0–5 star buy-intent score, with the hottest TG flagged so you know where to sell first
• 5 reasons to buy, each tagged "straight from the site" or "educated guess" and linked to the page it came from
• A lead line, an ad angle, an offer to push and a landing-page hero (headline, subhead, CTA)
• The first question in the buyer's head, their problem, and how the brand solves it

TWO WAYS TO READ
• Whole site: the page you're on plus a few key pages. TGs for the brand.
• This page: only the page you're on, such as one product page. TGs for exactly that product, its variants, prices and offers.

A TOOLKIT FOR EVERY TEAM
• Media kit: Google, Meta and YouTube ad copy with live character counts against each platform's limits
• SEO kit: search phrases per TG grouped by intent, content gaps, and ready-to-paste FAQ schema
• CRO kit: message-match score for the page, objection map, test ideas ranked by ICE, and a quick heuristic audit
• Design kit: colour palette, imagery do's and don'ts, and a section-by-section landing page outline
• Annotate my screen: notes pinned onto a screenshot of what you're looking at

WORK THE RESULTS
• Edit any TG, lock the ones you like, re-roll the ones you don't
• Pick the market and the copy language (Hinglish included)
• History per brand, with side-by-side comparison of runs
• Export to slides (.pptx), Google Docs, an HTML report or plain text
• A citation checklist showing every page the AI read and which claims cite it

BRING YOUR OWN AI KEY
Works with most major AI providers, including several with free tiers, plus any OpenAI-compatible endpoint. Pick one in Settings and paste your key. Your key stays in your browser and is sent only to the provider you choose.

PRIVACY
WhoseMyTG collects nothing. It sends only public page text to the AI provider you pick (by default through a relay to NVIDIA that keeps nothing). Settings and history stay on your computer.

Scores and "educated guesses" are AI judgement from the website, so validate them with real data before you spend the media budget.

Made by Aarya.

---

# Privacy practices tab (paste each into its box)

**Single purpose:**
WhoseMyTG has one purpose: it reads the public content of the website in the user's current tab and uses the user's own AI key to generate target-group (TG) analysis and marketing outputs for that brand, shown in Chrome's side panel.

**activeTab:**
Used to access the tab the user is viewing when they click the extension, so it can read that brand's page after the user clicks "Find my TGs".

**scripting:**
Used to run a read-only script in the current tab that extracts the visible page text, headings, links, buttons and product details. The script does not change the page.

**tabs:**
Used to read the current tab's URL, title and favicon, so the side panel can show which site is being analysed and stay in sync when the user switches tabs. Also used to capture a screenshot of the visible tab when the user clicks "Annotate my screen".

**sidePanel:**
The extension's whole interface lives in Chrome's side panel, which opens when the user clicks the toolbar icon.

**storage:**
Stores the user's settings on their own device: chosen AI provider, their API key, model, market, language and number of TGs. Nothing is sent to the developer.

**unlimitedStorage:**
Stores the history of past analyses on the user's device (up to 8 per brand, including results and optional screenshots), which can exceed the default storage quota. The data never leaves the browser.

**Host permission use:**
whosemytg-cloud.singhaarya2828.workers.dev is our own relay that forwards the page text to NVIDIA so users do not need their own key; it stores nothing. Fixed host permissions are only the AI providers the user can choose (NVIDIA, Groq, Google Gemini, OpenAI, Anthropic, OpenRouter, Mistral, DeepSeek, xAI), so the extension can send the page text to the provider the user picked, with the user's own key. Access to other websites is optional and requested at runtime, per site, only when the user clicks "Find my TGs" on that site. It is used to read that site's public pages, and for a custom AI endpoint if the user sets one.

**Remote code:** No, I am not using remote code. (All code is in the package; the slides library is bundled.)

**Data usage — tick these:**
- Website content: YES (public page text is sent to the AI provider the user selects, to generate the analysis)
- Authentication information: YES (the user's own AI API key, stored locally and sent only to that provider)
- Everything else (personally identifiable info, health, financial, communications, location, web history, user activity): NO

Then tick all three certifications:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL:** publish the text below anywhere public (a Google Doc set to "Anyone with the link", Notion page, GitHub page) and paste its link.

---

# Privacy policy (publish this, then link it)

WhoseMyTG Privacy Policy — made by Aarya

WhoseMyTG does not collect, store or sell any personal data. The only service we run is a relay that forwards page text to NVIDIA for the "WhoseMyTG Cloud" option; it keeps nothing.

What the extension handles:
- Website content: when you click "Find my TGs", the public text of the website in your current tab is sent to the AI provider you selected. With the default "WhoseMyTG Cloud" option it passes through our relay service to NVIDIA's AI service and is not stored or logged by us. With any other provider it goes directly from your browser to that provider (e.g. Groq, Google Gemini, OpenAI, Anthropic), using your own API key, to generate the analysis.
- Your API key: stored only in your browser's local extension storage and sent only to the provider it belongs to.
- Settings and history: stored only in your browser. Uninstalling the extension deletes them.

Each AI provider handles the content under its own privacy policy. Do not enter confidential information in the optional context box; some free AI tiers may use submitted content to improve their models.

Contact: [your contact email]

---

# Store listing tab

- **Category:** Productivity → Tools
- **Language:** English
- **Icon:** upload `whosemytg/icons/icon128.png`
- **Screenshots:** upload `store/screenshot-1.png` to `screenshot-4.png` (1280×800)
- **Detailed description:** the "Detailed description" section above

# Account settings page (not the item page)

- Add a publisher contact email, then click the verification link Google emails you. Publishing stays blocked until it's verified.

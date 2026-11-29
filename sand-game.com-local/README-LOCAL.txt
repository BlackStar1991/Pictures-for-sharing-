SAND — local serverless build
=============================

Open index.html directly in a modern browser. No Node.js or local HTTP server is required.

Structure
---------
index.html                         Main page for every language
language-switcher.css              Styles for the 8-language switcher
lang/en.js                         English translation dictionary
lang/uk.js                         Ukrainian translation dictionary (button label: UA)
lang/fr.js                         French translation dictionary
lang/pl.js                         Polish translation dictionary
lang/de.js                         German translation dictionary
lang/it.js                         Italian translation dictionary
lang/es.js                         Spanish translation dictionary
lang/hu.js                         Hungarian translation dictionary
scripts/i18n.js                    Instant language switching and persistence
scripts/site-animations.js         Site-specific scrolling, frames, buttons, and final-screen logic
scripts/vendor/smooth-scroll.js    Third-party Smooth Scroll library
scripts/vendor/gsap-scroll-bundle.js Third-party GSAP + ScrollTrigger + ScrollSmoother bundle

Translations
------------
The files in lang/ are JavaScript dictionaries with a JSON-shaped object. They are intentionally .js rather than fetched .json files so the page can still work when opened through file:// without CORS restrictions.

Every language file must keep the same key structure. To add a language:
1. Copy lang/en.js.
2. Change the language code and translated values.
3. Load the new file before scripts/i18n.js in index.html.
4. Add a .lang-btn button with the matching data-lang value.

The selected language is stored in localStorage when the browser allows storage for file:// pages. If storage is blocked, language switching still works until the page is closed/reloaded.

Fix 2026-10-06:
- Page initialization now starts on DOMContentLoaded instead of waiting for window.load.
- The loading overlay has a safety fallback and cannot remain permanently visible if an animation dependency fails.

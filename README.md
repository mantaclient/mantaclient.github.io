# Manta Client website

Website for **Manta Client**, a free Minecraft PvP client: a launcher and Fabric client mod for Minecraft: Java Edition, with parties, built-in PvP mods, practice drills, clips and cosmetics.

About Manta Client: see [github.com/mantaclient](https://github.com/mantaclient). Discord: https://discord.gg/sE9DHmpQ2

Live site: https://mantaclient.github.io/

## Pages
- [`index.html`](index.html) - home
- [`privacy.html`](privacy.html) - privacy policy
- [`terms.html`](terms.html) - terms of service
- [`guides/`](guides/) - PvP guides
- [`leaderboards.html`](leaderboards.html) - drill leaderboards
- [`profile.html`](profile.html) - public player profiles (`/u/<name>` redirects here through `404.html`)
- [`suggestions.html`](suggestions.html) - feature suggestions

Plain HTML and CSS, hosted with GitHub Pages. Used as the homepage, privacy and terms URLs for the Microsoft sign-in app registration.

## Adding a guide
1. Add a Markdown file to `_guides/`, e.g. `_guides/how-to-block-hit.md`. The file name becomes the page address.
2. Start it with:
   ```
   ---
   title: How to block hit
   description: One sentence for Google and link previews.
   date: 2026-12-24
   cover: ingame-menu.jpg
   ---
   ```
   then write the guide with `## headings`, `- lists`, `1. steps`, `**bold**`, `[links](/guides/how-to-w-tap.html)` and `> tips`.
3. Run `node tools/build-guides.mjs`. It builds the guide page, the guides list and `sitemap.xml`.
4. Commit and push.

## Profiles, leaderboards and suggestions
These show sample data until the Manta account server has public endpoints. Set `LIVE_API` at the top of `community.js` to switch them to live data.


Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.

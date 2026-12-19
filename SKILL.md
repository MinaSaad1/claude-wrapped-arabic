---
name: claude-wrapped-arabic
description: Use when someone says "claude wrapped", "/claude-wrapped-arabic", "Claude Wrapped بالعربي", "سنتي مع Claude", "ملخص سنتي مع Claude", "my year with Claude", or asks for a Spotify Wrapped style recap of how they used Claude, in Arabic. Reads the local Claude Code history on this computer (sessions, prompts, models, skills, tools, projects, hours), plus a claude.ai chat export if they give one, then builds an Egyptian Arabic, right-to-left story page with music, a guess-the-number quiz, a Claude personality, and a shareable 1080x1920 summary card, presented by Claude Community Egypt. Nothing is uploaded.
argument-hint: "[path to claude.ai export zip] [--year 2026] [--name Alex]"
---

# Claude Wrapped بالعربي

The Claude Community Egypt edition: every slide and the share card are in Egyptian Arabic, right to left.

One command turns a person's Claude history into a Spotify Wrapped style story: up to 23 full-screen slides with a soundtrack, then a share card they can save and post. Everything runs on their computer. No API key, no install, no upload.

It reads two sources:

- **Claude Code session logs** on this computer. Always read, and the main source.
- **A claude.ai chat export**, only when the user provides one. It adds their Claude app chats to the same story, plus an "In the Claude app" slide.

## Run it

1. Check Node is there (18 or newer):

   ```bash
   node --version
   ```

   If it's missing, tell them to install Node LTS from nodejs.org and stop.

2. Work out whether there's a chat export to include:
   - If they gave a path to a claude.ai export (a `.zip`, the unzipped folder, or `conversations.json`), pass it with `--chat`.
   - If they say they downloaded their export but didn't give a path, look for the newest `data-*.zip` in their Downloads folder, tell them which file you found, and confirm before using it. It holds their private chats.
   - Otherwise run without `--chat`. Don't ask about an export unless step 3 finds no Claude Code history.

3. Build the Wrapped. Pass any other arguments they gave (`--year`, `--name`). The name goes on the cover and the share card: if they didn't give one, ask once what name to use (Arabic is fine). Without `--name` it uses the first word of their git name, or no name at all. It never uses the computer's account name. The script prints progress to stderr and the finished page path to stdout, then opens the page in their browser.

   ```bash
   node "<this skill folder>/scripts/wrapped.mjs" [--chat "<export path>"]
   ```

   - Big histories take a minute or two (about 2 minutes for 30 GB). Run it in the background if your harness allows, and tell them it's scanning.
   - `--no-open` skips opening the browser. `--out <dir>` changes where files go (default `~/claude-wrapped-arabic/`).
   - `--year 2025` builds an earlier year if their history reaches back that far.
   - If it exits saying there's no history, they've barely used Claude Code on this computer. If they mostly use the Claude app, walk them through the export: on claude.ai or Claude Desktop, Settings > Privacy > Export data. Anthropic emails a download link that expires after 24 hours and isn't available from the phone apps. On Team and Enterprise plans an owner may have to allow it. Then run again with `--chat`.
   - If it says it couldn't read the export, it still builds from the Claude Code logs when there are any. Tell them what failed.

4. Read the JSON written next to the page (`claude-wrapped-arabic-<year>.json`) and give them a short teaser in Egyptian Arabic, without spoiling the reveals: their hours, top model, and that a personality is waiting at the end. Then give the page path and tell them to turn the sound on and tap through (tap the left side to go forward, the right side to go back).

5. If `coverage.partial` is true in the JSON, tell them in one line: Claude Code deletes sessions older than 30 days by default, so the Claude Code part of their Wrapped starts on `coverage.codeFirstDay`. Adding `"cleanupPeriodDays": 400` to `~/.claude/settings.json` keeps a full year for next time. Don't change their settings for them unless they ask. If they also use the Claude app, a chat export fills in the rest of the year, because claude.ai keeps chat history.

## What's in the story

Cover, first prompt of the year (typed out), days active as twelve little calendars with the longest streak, a guess-the-hours quiz, hours with Claude, prompts and words (as a shelf of novels), top model reveal, top projects, the Claude app (chats, messages, artifacts, projects, files, longest chat; only with an export), most-played skills, Claude's toolbox, use-case "genres", languages, the Claude clock (peak hour and a time-of-day label), the biggest day, the receipts (please, thank you, "You're absolutely right", Esc presses), the API-price value of the year, a top-percent estimate, the Claude personality (12 types plus a four-letter code), and the share card.

Slides without data are skipped. A chat-only Wrapped has no model, skills, tools, languages, value, or top-percent slides, because the export doesn't carry that data.

Sharing: the share icon at the top of each slide saves that slide as a story image; the last slide saves the summary card, copies a caption, and records the whole Wrapped as a video with the music (Chrome or Edge give MP4). The private slides are never shared.

Controls (right to left): tap the left side to go forward, the right side to go back, press and hold to pause. On desktop the left arrow, space and Enter go forward, the right arrow goes back, `p` pauses and `m` mutes. `?mute=1` on the URL starts muted. `?demo=1` shows sample data.

## Privacy

- The scan reads `~/.claude/projects/**.jsonl`, `~/.claude/history.jsonl`, and `~/.claude/stats-cache.json` (or `CLAUDE_CONFIG_DIR` if set), plus the export file they point it at. Nothing leaves the machine.
- The page shows the first prompt of the year, project folder names, and the title of their longest chat. The share card never shows prompt text, project names, or chat titles, so it's safe to post.
- Say so if they ask whether it's safe to share.

## Files

- `scripts/wrapped.mjs`: walks the history, runs the scan on worker threads, merges the chat export, computes the stats, writes the JSON and the page.
- `scripts/scan-worker.mjs`: parses Claude Code transcripts (models, tools, skills, slash commands, MCP, languages, use cases, receipts, active time).
- `scripts/chat-export.mjs`: reads the claude.ai export (zip, folder, or `conversations.json`) into the same shape.
- `scripts/common.mjs`: the scoring rules both readers share (genres, receipts, word counts).
- `assets/template.html`: the story player, music engine, and share card, in Egyptian Arabic and right to left. The data and the community plate are inlined into it, so the output is one self-contained HTML file.
- `assets/fonts/`: Alexandria and JetBrains Mono (SIL OFL), inlined into the page so it needs no network.
- `assets/community-logo.png`, `assets/favicon.png`: the Claude Community Egypt plate for the "Presented by" footer. Use it exactly as provided: never recolor, redraw, crop or add effects. Never add the standalone Claude logo or the company name to this project.
- Arabic prompts: `scripts/common.mjs` scores Egyptian and standard Arabic receipts and genres alongside the English ones.

## Estimates

- Hours are wall-clock time with Claude actively working or being prompted, with gaps over 10 minutes cut. Parallel sessions and chats are counted once, and the "Claude logged X hours" line shows the summed total.
- Value uses Anthropic list prices per model on Claude Code token counts, with long-context (Haiku 5.5 over 100k tokens) and 1-hour cache-write rates applied per request. Chats add nothing to it, since the export has no token counts. It isn't what a subscriber paid, and the slide says so.
- The top percent comes from a log-normal fit to Anthropic's published Claude Code figure (about $13 per developer per active day across enterprise deployments, under $30 for 90% of users). It's an estimate, and the slide footnote and the card both say so.
- The claude.ai export format isn't published. The reader accepts both message shapes seen so far (a `text` field and `content` blocks). If a real export reads as zero chats, check its `conversations.json` against `chat-export.mjs`.

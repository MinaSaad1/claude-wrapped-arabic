# Claude Wrapped مصر

سنتك مع Claude، بالمصري. اكتب `/claude-wrapped-egypt` في Claude Code، وهو يحوّل تاريخك اللي على جهازك لحكاية زي Spotify Wrapped: ساعاتك، الموديل المفضل، الـ skills اللي شغلتها، أكبر يوم ليك، وشخصيتك مع Claude، بموسيقى وكارت تشاركه في الآخر.

Your year with Claude, told in Egyptian Arabic, right to left. The Claude Community Egypt edition of [nateherkai/claude-wrapped](https://github.com/nateherkai/claude-wrapped).

Presented by Claude Community Egypt (claudeegypt.com). An unofficial community project, not made by or affiliated with the company that makes Claude, or with Spotify.

## What changed from the original

- **Egyptian Arabic, right to left.** Every slide, the quiz, the personalities and the share card are written in Egyptian Arabic. Numbers use Arabic digits, counts follow Arabic grammar (يوم واحد، يومين، ٥ أيام، ١١ يوم), and big numbers read as words (١٫٧ مليون).
- **Understands Arabic prompts.** The scanner now counts Arabic receipts (لو سمحت، شكرًا، غلط، تحفة) and sorts Arabic prompts into the same genres (اكتبلي بوست، عندي ايرور، اشرحلي). The original only read English.
- **Twelve personalities in Egyptian Arabic**: المعماري، البومة، المدير، اللي بيسلّم، الماراثوني، الصاروخ، and the rest.
- **New slides and touches**: hours as football matches, a Claude Community Egypt slide before the share card, a stepped-pyramid shape in the cut-paper set, and RTL navigation (tap the right side to go back, the left arrow key to go forward).
- **Share it like Spotify Wrapped.** Every slide has a share button that turns it into a 1080x1920 story image. The last slide gives you the summary card, a ready caption to copy, and a button that records the whole Wrapped as a vertical video (about a minute, with the music) for Instagram, TikTok, WhatsApp or LinkedIn. The private slides (your first prompt, project names, chat titles) are never shared.
- **Share card** redrawn right to left, with a terracotta theme in the community colour, the community plate, the unofficial note and #ClaudeWrappedEgypt in the footer.
- **The community's pixel mascot** shows up on a few slides and on the card, with Claude-style terminal and dotted touches.
- **Type**: Alexandria, an Egyptian-designed Arabic and Latin typeface, replaces Bricolage Grotesque.

## Install

You need [Claude Code](https://claude.com/claude-code) and Node 18 or newer (`node --version`).

Windows (PowerShell):

```powershell
git clone <this repo> "$env:USERPROFILE\.claude\skills\claude-wrapped-egypt"
```

Mac or Linux:

```bash
git clone <this repo> ~/.claude/skills/claude-wrapped-egypt
```

## Run

Start a new Claude Code chat and type:

```
/claude-wrapped-egypt
```

Or run it without Claude:

```bash
node ~/.claude/skills/claude-wrapped-egypt/scripts/wrapped.mjs --name "مينا"
```

Options: `--year 2025`, `--name <name>`, `--chat <claude.ai export zip>`, `--out <folder>`, `--no-open`. The page is saved to `~/claude-wrapped-egypt/claude-wrapped-egypt-<year>.html`. Add `?demo=1` to the page URL for sample data, `?mute=1` to start muted.

## Claude app chats

Your Claude app chats live on claude.ai. Export them from Settings > Privacy > Export data (not available in the phone apps), download the zip from the email before the link expires, then run with `--chat <zip>`.

## Privacy

Everything runs on your computer and nothing is uploaded. The page shows your first prompt of the year, project folder names and your longest chat's title. The share card leaves all of those out, so it's safe to post.

## A full year next time

Claude Code deletes sessions older than 30 days by default. To keep a whole year, add this to `~/.claude/settings.json`:

```json
{ "cleanupPeriodDays": 400 }
```

## License

MIT, as in the original project. The Claude Community Egypt plate in `assets/community-logo.png` and `assets/favicon.png` is not covered by the license and is used unmodified.

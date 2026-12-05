"""Renders the README images from the built-in demo data.

Uses the page's own story-image exporter (Snap.slide) and share card (Card.canvas),
so every slide is captured in its finished state, exactly as a user would share it.

    pip install playwright && playwright install chromium
    python tools/render-docs.py [out_dir]          # default: docs/
    # needs Node 18+ and ImageMagick 7 (magick) on PATH

Writes docs/slides/NN-<id>.jpg, docs/slides/card-terracotta.jpg, docs/hero.jpg,
docs/cards.jpg and docs/story.gif (a real-time recording of the story playing, needs ffmpeg).
"""
import base64, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "docs"
SLIDES = OUT / "slides"
W, H = 540, 960  # README slide size (half of the 1080x1920 export)

# File names the README uses, keyed by slide id in the demo story.
NAMES = {
    "cover": "cover", "intro": "intro", "first": "first", "days": "days", "quiz": "quiz", "hours": "hours",
    "words": "words", "modelTease": "model-tease", "model": "model", "projects": "projects", "skills": "skills",
    "tools": "tools", "usecases": "usecases", "langs": "langs", "clock": "clock", "bigday": "bigday",
    "receipts": "receipts", "value": "value", "toppct": "toppct", "personaTease": "persona-tease",
    "persona": "persona", "community": "community", "summary": "summary",
}
CARD_THEMES = ["terracotta", "violet", "dark", "pink"]
# The story GIF: slide id and seconds on screen, played live so every entrance animation shows.
STORY = [("cover", 2.2), ("intro", 2.6), ("hours", 3.0), ("model-tease", 2.0), ("model", 3.2), ("skills", 2.8),
         ("clock", 2.8), ("receipts", 3.0), ("persona-tease", 2.0), ("persona", 3.6), ("summary", 3.0)]


def build_page(tmp: Path) -> Path:
    """Builds a real page from the test fixtures; ?demo=1 then swaps in the demo data."""
    env = {**os.environ, "CLAUDE_CONFIG_DIR": str(ROOT / "test" / "fixtures" / "claude")}
    subprocess.run(["node", str(ROOT / "scripts" / "wrapped.mjs"), "--no-open", "--year", "2026", "--out", str(tmp)],
                   check=True, env=env, capture_output=True)
    return tmp / "claude-wrapped-arabic-2026.html"


def save(data_url: str, path: Path):
    raw = base64.b64decode(data_url.split(",", 1)[1])
    path.write_bytes(raw)
    subprocess.run(["magick", str(path), "-resize", f"{W}x{H}", "-quality", "86", str(path)], check=True)


def record_story(browser, page_path: Path, tmp: Path):
    """Records the story playing in real time, then turns the recording into docs/story.gif."""
    ctx = browser.new_context(viewport={"width": W, "height": H}, record_video_dir=str(tmp / "rec"),
                              record_video_size={"width": W, "height": H})
    t_open = time.monotonic()
    page = ctx.new_page()
    page.goto(page_path.as_uri() + "?demo=1&mute=1")
    page.wait_for_function("document.fonts.status === 'loaded'")
    page.wait_for_timeout(400)
    ids = page.evaluate("S.map(s => s.id)")
    t_start = time.monotonic() - t_open
    for sid, secs in STORY:
        if sid != "cover":
            page.evaluate("i => Player.go(i)", ids.index(sid))
        page.wait_for_timeout(int(secs * 1000))
    length = time.monotonic() - t_open - t_start
    video = page.video.path()
    ctx.close()
    pal = "fps=10,scale=360:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t_start:.2f}", "-t", f"{length:.2f}", "-i", str(video),
                    "-filter_complex", pal, "-loop", "0", str(OUT / "story.gif")], check=True)


def main():
    if not shutil.which("magick") or not shutil.which("ffmpeg"):
        sys.exit("ImageMagick 7 (magick) and ffmpeg are required")
    SLIDES.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as t, sync_playwright() as pw:
        page_path = build_page(Path(t))
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 540, "height": 960})
        page.goto(page_path.as_uri() + "?demo=1&mute=1")
        page.wait_for_function("document.fonts.status === 'loaded'")
        ids = page.evaluate("S.map(s => s.id)")
        for i, sid in enumerate(ids):
            name = NAMES.get(sid, sid)
            url = page.evaluate("async i => (await Snap.slide(i)).toDataURL('image/png')", i)
            save(url, SLIDES / f"{i:02d}-{name}.jpg")
            print(f"slide {i:02d} {sid}")
        # Share card in each colour: open the last slide so the card mounts, then click each swatch.
        page.evaluate("Player.go(S.length - 1)")
        page.wait_for_selector("#swatches button")
        for k, theme in enumerate(CARD_THEMES):
            page.evaluate("k => document.querySelectorAll('#swatches button')[k].click()", k)
            url = page.evaluate("async () => (await Card.canvas()).toDataURL('image/png')")
            save(url, SLIDES / f"card-{theme}.jpg")
        record_story(browser, page_path, Path(t))
        browser.close()

    s = lambda n: str(next(SLIDES.glob(f"*-{n}.jpg")))
    cards = [str(SLIDES / f"card-{t}.jpg") for t in CARD_THEMES]
    montage = ["magick", "montage", "-background", "#F7F4EC", "-geometry", "360x640+14+14", "-tile"]
    subprocess.run(montage + ["5x1", s("cover"), s("hours"), s("model"), s("persona"), cards[0], str(OUT / "hero.jpg")], check=True)
    subprocess.run(montage + ["4x1", *cards, str(OUT / "cards.jpg")], check=True)
    for t in CARD_THEMES[1:]:
        (SLIDES / f"card-{t}.jpg").unlink()
    print("done:", OUT)


if __name__ == "__main__":
    main()

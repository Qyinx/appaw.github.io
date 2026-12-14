"""Canonicalize POKU dashboard color tokens: drop green/cyan/red + compat aliases."""
from __future__ import annotations

from pathlib import Path

ROOT = Path(r"d:\Projects\appaw-store")

ORIPA_ROOT_BLOCK = """      /* Chrome — champagne gold (calm UI) */
      --amber: #C4B99A;
      --amber-bright: #E8DFC4;
      --amber-dim: rgba(196, 185, 154, 0.16);
      --amber-mid: rgba(196, 185, 154, 0.28);

      /* Chrome — silver (secondary / info) */
      --silver: #A8A49A;
      --silver-dim: rgba(168, 164, 154, 0.22);
      --silver-deep: #6E6A62;

      /*
        Signal vermillion — Big Hit / SNIPE / interrupt only.
        Warm coral-garnet: vivid on charcoal, jewelry-case luxury (not neon).
      */
      --signal: #E85A3C;
      --signal-bright: #FF8A68;
      --signal-deep: #A83A28;
      --signal-dim: rgba(232, 90, 60, 0.18);
      --signal-mid: rgba(232, 90, 60, 0.30);
      --text-on-signal: #050505;

      --text-primary: #EBEBE9;
      --text-secondary: #A8A49A;
      --text-muted: #6E6A62;
      --text-on-amber: #050505;

      /* Soft gold glow (UNLOCKED plate) — static */
      --glow-accent: 0 0 0 1px rgba(196, 185, 154, 0.55),
                     0 0 14px rgba(196, 185, 154, 0.28),
                     0 0 32px rgba(196, 185, 154, 0.12);
      --glow-accent-soft: 0 0 10px rgba(196, 185, 154, 0.22);
      --text-glow: 0 0 10px rgba(232, 223, 196, 0.35);

      /* Signal glow — interrupt attention */
      --glow-signal: 0 0 0 1px rgba(232, 90, 60, 0.65),
                     0 0 18px rgba(232, 90, 60, 0.42),
                     0 0 42px rgba(232, 90, 60, 0.18);
      --glow-signal-soft: 0 0 12px rgba(232, 90, 60, 0.28);
      --text-glow-signal: 0 0 14px rgba(255, 138, 104, 0.5);

      --font-display: 'Barlow Condensed', 'Noto Sans TC', sans-serif;
      --font-mono: 'IBM Plex Mono', 'Noto Sans TC', monospace;
      --font-zh: 'Noto Sans TC', sans-serif;
"""

INDEX_ROOT_BLOCK = """      /* Chrome — champagne gold (calm UI) */
      --amber: #C4B99A;
      --amber-bright: #E8DFC4;
      --amber-dim: rgba(196, 185, 154, 0.16);
      --amber-mid: rgba(196, 185, 154, 0.28);

      /* Chrome — silver (secondary / info) */
      --silver: #A8A49A;
      --silver-dim: rgba(168, 164, 154, 0.22);
      --silver-deep: #6E6A62;

      /* Signal vermillion — Big Hit / interrupt only (jewelry-case coral) */
      --signal: #E85A3C;
      --signal-bright: #FF8A68;
      --signal-deep: #A83A28;
      --signal-dim: rgba(232, 90, 60, 0.18);
      --signal-mid: rgba(232, 90, 60, 0.30);
      --text-on-signal: #050505;

      /* Text hierarchy: warm off-white -> silver -> muted stone */
      --text-primary: #EBEBE9;
      --text-secondary: #A8A49A;
      --text-muted: #6E6A62;
      --text-on-amber: #050505;
"""


def replace_usages(text: str) -> str:
    # Protect hairline while rewriting short alias
    text = text.replace("var(--border-hairline)", "var(--__HAIRLINE__)")
    ordered = [
        ("var(--border-hair)", "var(--border-hairline)"),
        ("var(--green-bg)", "var(--amber-dim)"),
        ("var(--green-dim)", "var(--amber-dim)"),
        ("var(--green)", "var(--amber)"),
        ("var(--cyan-deep)", "var(--silver-deep)"),
        ("var(--cyan-dim)", "var(--silver-dim)"),
        ("var(--cyan)", "var(--silver)"),
        ("var(--red-deep)", "var(--signal-deep)"),
        ("var(--red-dim)", "var(--signal-dim)"),
        ("var(--red-bg)", "var(--signal-dim)"),
        ("var(--red-hot)", "var(--amber)"),
        ("var(--red)", "var(--signal)"),
        ("var(--bg-void)", "var(--bg-canvas)"),
        ("var(--bg-panel-2)", "var(--bg-panel-alt)"),
        ("var(--bg-elevated)", "var(--bg-panel-alt)"),
        ("var(--bg-focus)", "var(--amber-dim)"),
        ("var(--border-mid)", "var(--border-bright)"),
        ("var(--text-white)", "var(--text-primary)"),
        ("var(--text-dim)", "var(--text-muted)"),
        ("var(--amber-bg)", "var(--amber-dim)"),
        ("var(--font-sans)", "var(--font-zh)"),
    ]
    for old, new in ordered:
        text = text.replace(old, new)
    text = text.replace("var(--__HAIRLINE__)", "var(--border-hairline)")
    return text


def replace_classes(text: str) -> str:
    pairs = [
        (".c-green", ".c-amber"),
        (".c-red", ".c-signal"),
        (".c-cyan", ".c-silver"),
        (".op-btn.on-green", ".op-btn.on-ok"),
        (".op-btn.on-red", ".op-btn.on-hot"),
        (".op-btn.on-cyan", ".op-btn.on-mute"),
        ("on-green", "on-ok"),
        ("on-red", "on-hot"),
        ("on-cyan", "on-mute"),
        ("c-green", "c-amber"),
        ("c-red", "c-signal"),
        ("c-cyan", "c-silver"),
        ("kpi-box.green", "kpi-box.amber"),
        ("kpi-val.green", "kpi-val.amber"),
        ("kpi-val.cyan", "kpi-val.silver"),
        ("kpi-box.cyan", "kpi-box.silver"),
        ("d-btn.cyan", "d-btn.silver"),
        ("status-live", "status-live"),  # keep
        ("legend-live", "legend-live"),
        ("legend-hit", "legend-hit"),
        ("tone: 'cyan'", "tone: 'silver'"),
        ("| 'cyan'", "| 'silver'"),
        ("case 'cyan':", "case 'silver':"),
        ("case 'signal':", "case 'signal':"),
        ("'c-cyan'", "'c-silver'"),
        ("'c-red'", "'c-signal'"),
        ("'c-green'", "'c-amber'"),
        ("return 'c-cyan'", "return 'c-silver'"),
        ("return 'c-red'", "return 'c-signal'"),
        # index semantic class colors that referenced green/cyan by name in CSS selectors
        (".kpi-box.green", ".kpi-box.amber"),
    ]
    for old, new in pairs:
        if old != new:
            text = text.replace(old, new)
    return text


def patch_oripa_css(path: Path) -> None:
    text = path.read_text(encoding="utf-8")
    text = replace_usages(text)
    text = replace_classes(text)

    # Deduplicate .c-amber if bulk already created double
    while text.count(".c-amber { color: var(--amber); }") > 1:
        text = text.replace(".c-amber { color: var(--amber); }\n    .c-amber { color: var(--amber); }", ".c-amber { color: var(--amber); }", 1)

    # Replace chrome+compat :root chunk from --amber through fonts, keep glow if already in ORIPA block
    start = text.find("      /* Chrome accent — champagne gold")
    if start < 0:
        start = text.find("      /* Chrome — champagne gold")
    if start < 0:
        start = text.find("      --amber: #C4B99A;")
        # back up to comment if present
        prev = text.rfind("\n", 0, start)
        start = prev + 1 if prev >= 0 else start
    end = text.find("      --font-zh: 'Noto Sans TC', sans-serif;")
    if end < 0:
        raise SystemExit("oripa css: cannot find --font-zh")
    end = text.find("\n", end) + 1
    # Skip trailing compat alias block if still present
    rest = text[end:]
    if "/* Compat aliases" in rest[:800]:
        alias_start = rest.find("\n\n      /* Compat aliases")
        if alias_start < 0:
            alias_start = rest.find("      /* Compat aliases")
        alias_end = rest.find("    }", alias_start)
        # keep the closing of :root — find first `    }` after aliases that closes :root
        # Actually aliases end before `    }` of :root. Remove from blank line before comment through last alias line.
        # Structure:
        #   --font-zh...
        #   <blank>
        #   /* Compat ...
        #   --font-sans...
        # }
        cut = rest.find("      /* Compat aliases")
        close = rest.find("\n    }", cut)
        if cut >= 0 and close >= 0:
            rest = rest[:cut] + rest[close + 1 :]  # leave `\n    }`
            # we removed one newline before `}`; ensure ORIPA block ends cleanly
    text = text[:start] + ORIPA_ROOT_BLOCK + rest

    # Ensure utility classes present once
    if ".c-signal { color: var(--signal); }" not in text:
        text = text.replace(
            ".c-amber { color: var(--amber); }",
            ".c-amber { color: var(--amber); }\n    .c-signal { color: var(--signal); }\n    .c-silver { color: var(--silver); }",
        )

    path.write_text(text, encoding="utf-8")
    print("patched", path)


def patch_index_html(path: Path) -> None:
    text = path.read_text(encoding="utf-8")
    text = replace_usages(text)
    text = replace_classes(text)

    start = text.find("      /* Chrome accent — champagne gold")
    if start < 0:
        start = text.find("      --amber: #C4B99A;")
    end_marker = "      --text-on-amber: #050505;"
    end = text.find(end_marker)
    if start < 0 or end < 0:
        raise SystemExit("index: cannot find chrome token block")
    end = text.find("\n", end) + 1
    # Drop obsolete green/cyan/red defs by replacing whole chrome→text-on-amber section
    # Also remove leftover --red / --green / --cyan lines if any remain after block
    text = text[:start] + INDEX_ROOT_BLOCK + text[end:]

    # Remove orphan deprecated token lines if still in :root
    for line_sub in (
        "--green:",
        "--green-dim:",
        "--cyan:",
        "--cyan-dim:",
        "--cyan-deep:",
        "--red:",
        "--red-deep:",
        "--red-dim:",
    ):
        lines = []
        for ln in text.splitlines(keepends=True):
            if line_sub in ln and ln.strip().startswith("--"):
                continue
            lines.append(ln)
        text = "".join(lines)

    path.write_text(text, encoding="utf-8")
    print("patched", path)


def patch_ts_files() -> None:
    files = [
        ROOT / "src/app/poku/dashboard/oripa-column/AdminDrawer.tsx",
        ROOT / "src/app/poku/dashboard/oripa-column/OripaColumnClient.tsx",
        ROOT / "src/app/poku/dashboard/oripa-column/live-feed.ts",
    ]
    for path in files:
        text = path.read_text(encoding="utf-8")
        text = replace_usages(text)
        text = replace_classes(text)
        path.write_text(text, encoding="utf-8")
        print("patched", path.name)


def main() -> None:
    patch_oripa_css(ROOT / "src/app/poku/dashboard/oripa-column/oripa-column.css")
    patch_index_html(ROOT / "public/poku/dashboard/index.html")
    patch_ts_files()
    legacy = ROOT / "public/poku/dashboard/oripa-column.html"
    if legacy.exists():
        legacy.unlink()
        print("deleted", legacy)


if __name__ == "__main__":
    main()

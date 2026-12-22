#!/usr/bin/env python3
"""Sync SR-PLAY's MASTER_SITES and logo assets from N3rdmade/TBCPL.

Fetches Global (`public/links.json`) and India (`public/Region-Links/links.INDIA.json`)
directly from raw.githubusercontent.com (no GitHub API token or rate limits needed).
Only rewrites public/index.html when site data actually changes.
"""

from __future__ import annotations

import argparse
import json
import os
import posixpath
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

TBCPL_RAW_BASE = "https://raw.githubusercontent.com/N3rdmade/TBCPL/main"
GLOBAL_URL = f"{TBCPL_RAW_BASE}/public/links.json"
INDIA_URL = f"{TBCPL_RAW_BASE}/public/Region-Links/links.INDIA.json"

VALID_CATEGORIES = {"movies", "anime", "manga", "livetv", "paid", "apps"}
PRESERVED_APP_IDS = {"stremio", "jellyfin", "ublock", "mihon"}

REPO_ROOT = Path(__file__).resolve().parent.parent
INDEX_PATH = REPO_ROOT / "public" / "index.html"
PUBLIC_DIR = REPO_ROOT / "public"

MASTER_SITES_RE = re.compile(r"(const MASTER_SITES = )(\[.*?\])(;)", re.DOTALL)


def fetch_bytes(url: str, timeout: int = 25, retries: int = 3) -> bytes:
    last_err: Exception | None = None
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(
                url,
                headers={
                    "User-Agent": "SR-PLAY-AutoSync/1.0 (+https://github.com/Saurabh1616/SR-PLAY)",
                    "Cache-Control": "no-cache",
                },
            )
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.read()
        except urllib.error.HTTPError as err:
            # Do not retry permanent 404s
            if err.code == 404:
                raise
            last_err = err
        except Exception as err:
            last_err = err
        if attempt < retries:
            time.sleep(2 * attempt)
    assert last_err is not None
    raise last_err


def fetch_json(url: str) -> dict:
    data = json.loads(fetch_bytes(url).decode("utf-8"))
    if not isinstance(data, dict) or not isinstance(data.get("categories"), list):
        raise ValueError(f"Unexpected JSON schema from {url}")
    return data


def norm_name(value: str) -> str:
    return re.sub(r"[^a-z0-9]", "", (value or "").lower())


def norm_url(url: str) -> str:
    try:
        parsed = urlparse(url.strip().lower())
        host = parsed.netloc.removeprefix("www.")
        path = parsed.path.rstrip("/")
        return f"{host}{path}"
    except Exception:
        return url.strip().lower().rstrip("/")


def slugify(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", (value or "").lower()).strip("_") or "site"


def map_status(status: str | None) -> str:
    if status in ("trusted", "new"):
        return status
    return "verified"


def is_safe_url(url: str) -> bool:
    if not url or "'" in url or '"' in url or "<" in url or ">" in url:
        return False
    parsed = urlparse(url)
    return parsed.scheme in ("http", "https") and bool(parsed.netloc)


def safe_logo_relpath(logo: str) -> str | None:
    """Validate and normalize a relative logo path under ./logo/."""
    logo = (logo or "").strip()
    if logo.startswith("/logo/"):
        logo = "." + logo
    if not logo.startswith("./logo/"):
        return None
    normalized = posixpath.normpath(logo[2:])  # logo/...
    if not normalized.startswith("logo/") or ".." in normalized.split("/"):
        return None
    return normalized


def build_master_sites(
    old_master: list[dict], global_data: dict, india_data: dict
) -> tuple[list[dict], int]:
    old_by_cat_name_region: dict[tuple[str, str, str], dict] = {}
    old_by_cat_name: dict[tuple[str, str], dict] = {}
    old_by_cat_url: dict[tuple[str, str], dict] = {}

    for item in old_master:
        cat = item.get("category", "")
        nn = norm_name(item.get("name", ""))
        nu = norm_url(item.get("url", ""))
        reg = item.get("region", "")
        old_by_cat_name_region[(cat, nn, reg)] = item
        old_by_cat_name.setdefault((cat, nn), item)
        old_by_cat_url[(cat, nu)] = item

    new_master: list[dict] = []
    seen_cat_url: set[tuple[str, str]] = set()
    seen_ids: set[str] = set()
    skipped_dupes = 0

    def add_entry(category: str, site: dict, region: str) -> None:
        nonlocal skipped_dupes
        if category not in VALID_CATEGORIES:
            return
        if not site.get("enabled", True):
            return

        name = str(site.get("name", "")).strip()
        url = str(site.get("url", "")).strip()
        if not name or not is_safe_url(url):
            return

        nu = norm_url(url)
        nn = norm_name(name)
        if (category, nu) in seen_cat_url:
            skipped_dupes += 1
            return
        seen_cat_url.add((category, nu))

        old = (
            old_by_cat_name_region.get((category, nn, region))
            or old_by_cat_url.get((category, nu))
            or old_by_cat_name.get((category, nn))
        )

        base_id = old["id"] if old and old.get("id") else slugify(name)
        site_id = re.sub(r"[^a-z0-9_]", "_", base_id.lower()).strip("_") or "site"
        if site_id in seen_ids:
            site_id = f"{site_id}_{region}"
        idx = 2
        candidate = site_id
        while candidate in seen_ids:
            candidate = f"{site_id}_{idx}"
            idx += 1
        seen_ids.add(candidate)

        raw_logo = str(site.get("logo", "")).strip()
        rel_logo = safe_logo_relpath(raw_logo)
        logo = f"./{rel_logo}" if rel_logo else (raw_logo if is_safe_url(raw_logo) else "")

        new_master.append(
            {
                "id": candidate,
                "name": name,
                "url": url,
                "category": category,
                "logo": logo,
                "status": map_status(site.get("status")),
                "region": region,
                "isFavorite": bool(old.get("isFavorite")) if old else False,
            }
        )

    for cat in global_data["categories"]:
        cid = str(cat.get("id", "")).strip()
        for site in cat.get("sites", []):
            if isinstance(site, dict):
                add_entry(cid, site, "global")

    for cat in india_data["categories"]:
        cid = str(cat.get("id", "")).strip()
        for site in cat.get("sites", []):
            if isinstance(site, dict):
                add_entry(cid, site, "in")

    # Preserve curated non-TBCPL utility apps
    for item in old_master:
        if item.get("id") in PRESERVED_APP_IDS:
            nu = norm_url(item.get("url", ""))
            cat = item.get("category", "apps")
            sid = item["id"]
            if (cat, nu) not in seen_cat_url and sid not in seen_ids:
                seen_cat_url.add((cat, nu))
                seen_ids.add(sid)
                new_master.append(item)

    return new_master, skipped_dupes


def validate_master_sites(sites: list[dict]) -> None:
    global_count = sum(1 for s in sites if s["region"] == "global")
    india_count = sum(1 for s in sites if s["region"] == "in")
    cats = {s["category"] for s in sites}
    ids = [s["id"] for s in sites]

    if global_count < 30:
        raise ValueError(f"Sanity check failed: only {global_count} global sites")
    if india_count < 15:
        raise ValueError(f"Sanity check failed: only {india_count} India sites")
    if len(cats) < 5:
        raise ValueError(f"Sanity check failed: only {len(cats)} categories")
    if len(ids) != len(set(ids)):
        raise ValueError("Sanity check failed: duplicate site IDs detected")


def download_missing_logos(sites: list[dict], dry_run: bool = False) -> tuple[int, int]:
    downloaded = 0
    missing_remote = 0
    checked: set[str] = set()

    for site in sites:
        rel = safe_logo_relpath(site.get("logo", ""))
        if not rel or rel in checked:
            continue
        checked.add(rel)

        # Skip logos for preserved apps that don't exist in TBCPL
        if site.get("id") in PRESERVED_APP_IDS:
            local = PUBLIC_DIR / rel.replace("/", os.sep)
            if not local.exists():
                continue

        dest = PUBLIC_DIR / rel.replace("/", os.sep)
        if dest.exists() and dest.stat().st_size > 0:
            continue

        remote_url = f"{TBCPL_RAW_BASE}/public/{rel}"
        if dry_run:
            print(f"[DRY-RUN] Would download: {remote_url}")
            downloaded += 1
            continue

        try:
            data = fetch_bytes(remote_url, timeout=20, retries=2)
            if not data:
                continue
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
            downloaded += 1
            print(f"Downloaded logo ({len(data)} B): public/{rel}")
        except urllib.error.HTTPError as err:
            if err.code == 404:
                missing_remote += 1
                print(f"WARN: logo not found upstream (404): {rel}")
            else:
                missing_remote += 1
                print(f"WARN: failed to download logo {rel}: HTTP {err.code}")
        except Exception as err:
            missing_remote += 1
            print(f"WARN: failed to download logo {rel}: {err}")

    return downloaded, missing_remote


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync SR-PLAY data from TBCPL.")
    parser.add_argument("--dry-run", action="store_true", help="Do not write files.")
    args = parser.parse_args()

    html = INDEX_PATH.read_text(encoding="utf-8")
    match = MASTER_SITES_RE.search(html)
    if not match:
        print("ERROR: Could not find MASTER_SITES array in public/index.html", file=sys.stderr)
        return 1

    old_master = json.loads(match.group(2))

    print("Fetching TBCPL global and India feeds...")
    global_data = fetch_json(GLOBAL_URL)
    india_data = fetch_json(INDIA_URL)

    new_master, skipped_dupes = build_master_sites(old_master, global_data, india_data)
    validate_master_sites(new_master)

    downloaded, logo_warnings = download_missing_logos(new_master, dry_run=args.dry_run)

    data_changed = new_master != old_master
    if data_changed:
        new_json = json.dumps(new_master, indent=2, ensure_ascii=False)
        updated_html = html[: match.start()] + match.group(1) + new_json + match.group(3) + html[match.end() :]
        if args.dry_run:
            print(f"[DRY-RUN] Would update public/index.html ({len(old_master)} -> {len(new_master)} sites).")
        else:
            INDEX_PATH.write_text(updated_html, encoding="utf-8", newline="\n")
            print(f"Updated public/index.html ({len(old_master)} -> {len(new_master)} sites).")
    else:
        print(f"MASTER_SITES already up to date ({len(new_master)} sites).")

    # Summary stats
    g_cnt = sum(1 for s in new_master if s["region"] == "global")
    i_cnt = sum(1 for s in new_master if s["region"] == "in")
    print(
        f"Summary: total={len(new_master)} (global={g_cnt}, in={i_cnt}), "
        f"deduped={skipped_dupes}, logos_downloaded={downloaded}, logo_warnings={logo_warnings}, "
        f"data_changed={data_changed}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

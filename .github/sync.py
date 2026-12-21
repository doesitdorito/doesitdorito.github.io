"""Add public uploads, preserving the original hand-picked titles and artwork."""
import json
import os
import re
from pathlib import Path


def duration(seconds):
    if not isinstance(seconds, (int, float)) or not 0 < seconds < 86400:
        return "Episode"
    minutes, seconds = divmod(round(seconds), 60)
    hours, minutes = divmod(minutes, 60)
    return (f"{hours}:{minutes:02}" if hours else str(minutes)) + f":{seconds:02}"


def refresh(previous, items, shorts):
    known = {row[0]: row for row in previous}
    seen = set()
    additions = []
    matched = False
    for video_id, title, seconds in items:
        if not isinstance(video_id, str) or not re.fullmatch(r"[\w-]{11}", video_id, re.ASCII):
            raise ValueError("Unexpected YouTube video ID")
        if video_id in seen:
            continue
        seen.add(video_id)
        if not isinstance(title, str) or not title.strip() or title in ("[Private video]", "[Deleted video]"):
            continue
        row = [video_id, " ".join(title.split())[:200], None if shorts else duration(seconds), "youtube"]
        if video_id in known:
            matched = True
            if len(known[video_id]) == 4:
                known[video_id] = row
        elif not matched:
            additions.append(row)
    # Avoid backfilling older, unfeatured Shorts or accepting a different channel.
    if not matched:
        raise ValueError("No overlap with the existing catalog. Keeping the last good list.")
    return additions + list(known.values())


def main():
    path = Path("videos.js")
    prefix = "const videos = "
    videos = json.loads(path.read_text().removeprefix(prefix))
    for key in ("episodes", "shorts"):
        items = json.loads(os.environ[key.upper()])
        videos[key] = refresh(videos[key], items, key == "shorts")
        print(key, len(videos[key]))
    ids = [v[0] for rows in videos.values() for v in rows]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate uploads across tabs")
    path.write_text(prefix + json.dumps(videos, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()

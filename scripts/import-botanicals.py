"""Build the plant encyclopedia data and images from the botanical source pack.

    python scripts/import-botanicals.py <Plant-Stories.md> <JPG folder>

Writes app/botanicals.json (one entry per plant, in the file's order) and
public/botanicals/<id>.jpg (downscaled for the web). Re-run it when the source changes.
"""

import json
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMAGE_SIZE = (480, 640)  # source art is 3:4 (1086x1448)
AROMA = ["floral", "citrus", "fruity", "herbGreen", "spice", "woodyRoasted", "sweet"]
TASTE = ["sweetness", "acidity", "bitterness", "astringency", "body"]


def slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def table_rows(block: str) -> list[list[str]]:
    rows = [line.strip().strip("|").split("|") for line in block.splitlines() if line.startswith("|")]
    return [[cell.strip() for cell in row] for row in rows if not set("".join(row)) <= set("-: ")]


def percents(cells: list[str]) -> list[int]:
    return [int(cell.rstrip("%")) for cell in cells]


def parse(markdown: str) -> list[dict]:
    plants = []
    for section in re.split(r'<a id="plant-\d+"></a>', markdown)[1:]:
        name = re.search(r"^## (.+)$", section, re.M).group(1).strip()
        meta = re.search(r"^(.+?) · \*\*(.+?)\*\* · 사용 부위 (.+?)\s*$", section, re.M)
        scientific = re.search(r"학명 \*(.+?)\* · 이미지 `.+?` / `(.+?)`", section)
        tables = [table_rows(block) for block in re.split(r"\n\s*\n", section) if block.lstrip().startswith("|")]
        notes, aroma, taste = tables[0][1], tables[1][1], tables[2][1]
        color = re.match(r"(.+?) \(`(#[0-9A-Fa-f]{6})`\)", notes[5])
        english = meta.group(1).strip()
        plants.append(
            {
                "id": slug(english),
                "name": name,
                "english": english,
                "category": meta.group(2).strip(),
                "part": meta.group(3).strip(),
                "scientific": scientific.group(1).strip(),
                "sourceImage": scientific.group(2).strip(),
                "taste": notes[0],
                "aroma": notes[1],
                "nuance": notes[2],
                "texture": notes[3],
                "finish": notes[4],
                "colorName": color.group(1).strip(),
                "color": color.group(2).lower(),
                "aromaStrengths": dict(zip(AROMA, percents(aroma), strict=True)),
                "tasteStrengths": dict(zip(TASTE, percents(taste), strict=True)),
            }
        )
    return plants


def main() -> None:
    source_md, source_jpg = Path(sys.argv[1]), Path(sys.argv[2])
    plants = parse(source_md.read_text(encoding="utf-8"))
    ids = [plant["id"] for plant in plants]
    assert len(set(ids)) == len(ids), "duplicate plant ids"

    out_dir = ROOT / "public" / "botanicals"
    out_dir.mkdir(parents=True, exist_ok=True)
    for plant in plants:
        with Image.open(source_jpg / plant.pop("sourceImage")) as image:
            image.convert("RGB").resize(IMAGE_SIZE, Image.Resampling.LANCZOS).save(
                out_dir / f"{plant['id']}.jpg", "JPEG", quality=80, optimize=True, progressive=True
            )

    (ROOT / "app" / "botanicals.json").write_text(
        json.dumps(plants, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
    print(f"{len(plants)} plants, images in {out_dir}")


if __name__ == "__main__":
    main()

"""Build the plant encyclopedia data and images from the botanical source pack.

    python scripts/import-botanicals.py <Plant-Stories.md> <encyclopedia JPG folder> <recipe JPG folder> <원물별_주의사항.csv>

Writes app/botanicals.json (one entry per plant, in the file's order) and two image sets,
downscaled for the web: public/botanicals/<id>.jpg from the encyclopedia folder
(179.39x211.67 art) and public/botanicals/card/<id>.jpg from the recipe folder
(216.3x200.26 art, the recipe page's plant picker). Re-run it when the source changes.
"""

import csv
import json
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
# Width 480; heights keep each source ratio (encyclopedia 1076x1270, recipe 1298x1202).
IMAGE_SIZES = {"": (480, 566), "card": (480, 444)}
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


def attach_cautions(plants: list[dict], csv_path: Path) -> None:
    """Add each plant's caution row (or None). Rows match by Korean name, then scientific name."""
    for plant in plants:
        plant["caution"] = None
    with csv_path.open(encoding="utf-8-sig", newline="") as file:
        for row in csv.DictReader(file):
            match = next((p for p in plants if p["name"] == row["원물"].strip()), None) or next(
                (p for p in plants if p["scientific"] == row["그림에 적용한 학명"].strip()), None
            )
            assert match, f"caution row matches no plant: {row['원물']}"
            match["caution"] = {
                "note": row["주의·구분 사항"].strip(),
                "remark": row["비고"].strip() or None,
                "source": row["참고 자료"].strip() or None,
            }


def main() -> None:
    source_md, source_csv = Path(sys.argv[1]), Path(sys.argv[4])
    sources = {"": Path(sys.argv[2]), "card": Path(sys.argv[3])}
    plants = parse(source_md.read_text(encoding="utf-8"))
    ids = [plant["id"] for plant in plants]
    assert len(set(ids)) == len(ids), "duplicate plant ids"
    attach_cautions(plants, source_csv)

    out_dir = ROOT / "public" / "botanicals"
    for plant in plants:
        source_name = plant.pop("sourceImage")
        for subdir, size in IMAGE_SIZES.items():
            (out_dir / subdir).mkdir(parents=True, exist_ok=True)
            with Image.open(sources[subdir] / source_name) as image:
                image.convert("RGB").resize(size, Image.Resampling.LANCZOS).save(
                    out_dir / subdir / f"{plant['id']}.jpg", "JPEG", quality=80, optimize=True, progressive=True
                )

    (ROOT / "app" / "botanicals.json").write_text(
        json.dumps(plants, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
    print(f"{len(plants)} plants, images in {out_dir}")


if __name__ == "__main__":
    main()

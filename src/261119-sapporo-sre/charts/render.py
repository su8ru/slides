# /// script
# requires-python = ">=3.10"
# dependencies = ["vl-convert-python==1.9.0.post1"]
# ///
"""この発表の SVG を更新するには uv run charts/render.py を実行する。"""

from pathlib import Path

import vl_convert


charts = Path(__file__).resolve().parent
for spec in sorted(charts.glob("*.vl.json")):
    target = charts.parent / "images" / spec.name.replace(".vl.json", ".svg")
    svg = vl_convert.vegalite_to_svg(spec.read_text(encoding="utf-8"), vl_version="5.21")
    target.write_text(svg, encoding="utf-8")

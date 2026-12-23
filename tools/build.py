"""Package a deterministic, allowlisted source tree. Never package local configuration."""
from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile, ZipInfo

BASE = Path(__file__).resolve().parent.parent
ROOT = BASE / "skills" / "leantime-team"
VERSION = "1.1.0"
ALLOWED = {
    "SKILL.md", "agents/openai.yaml", "assets/mark.svg", "references/work.md",
    "references/planning.md", "references/review.md", "references/tools.md", "references/shared-research.md",
}


def build(dest: Path) -> Path:
    if not re.fullmatch(r"\d+\.\d+\.\d+", VERSION):
        raise ValueError("Invalid version")
    if ROOT.is_symlink() or not ROOT.is_dir() or any(p.is_symlink() for p in ROOT.rglob("*")):
        raise ValueError("Expected a clean source directory without symlinks")
    actual = {p.relative_to(ROOT).as_posix() for p in ROOT.rglob("*") if p.is_file()}
    if actual != ALLOWED:
        raise ValueError(f"Unreviewed or missing package entries: {sorted(actual ^ ALLOWED)}")
    if dest.resolve().is_relative_to(ROOT.resolve()):
        raise ValueError("Write the package outside its source directory")
    dest.mkdir(parents=True, exist_ok=True)
    data = {}
    for name in sorted(ALLOWED):
        content = (ROOT / name).read_bytes()
        content.decode("utf-8")
        if b"\r" in content or content.startswith(b"\xef\xbb\xbf"):
            raise ValueError(f"Expected UTF-8 with LF, no BOM: {name}")
        data[f"{ROOT.name}/{name}"] = content
    path = dest / f"{ROOT.name}-{VERSION}.zip"
    with ZipFile(path, "w", compression=ZIP_STORED) as arc:
        for name, content in data.items():
            entry = ZipInfo(name, (2020, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            arc.writestr(entry, content)
    with ZipFile(path) as arc:
        if arc.testzip() or arc.namelist() != list(data) or any(arc.read(k) != v for k, v in data.items()):
            raise ValueError("Archive contents differ from source")
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    line = f"{digest}  {path.name}\n"
    path.with_suffix(".zip.sha256").write_bytes(line.encode("ascii"))
    print(f"{len(data)} entries, {line}", end="")
    return path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=BASE / "dist")
    build(parser.parse_args().out)

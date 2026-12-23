"""Build the Windows client and a standalone Skill from explicitly reviewed files."""
import argparse
import codecs
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import re
import build

BASE = Path(__file__).resolve().parent.parent
WINDOWS = BASE / "client" / "windows"
SCRIPTS = ("Setup.cmd", "Check.cmd", "Network.cmd", "Config.cmd", "Start-Codex.cmd")
HELPERS = ("TeamGateway.cs", "identity.mjs", "lan-init.mjs", "pinned-gateway.mjs", "codex.mjs", "gateway.pin")


def load(path: Path) -> bytes:
    if not path.is_file() or path.is_symlink() or not path.resolve().is_relative_to(BASE):
        raise ValueError(f"Untrusted or absent source {path}")
    return path.read_bytes()


def digest(data: bytes) -> str:
    return sha256(data).hexdigest()


def pack(dest: Path) -> Path:
    if dest.resolve().is_relative_to(WINDOWS.resolve()):
        raise ValueError("Destination overlaps the client source")
    skill = build.build(dest)
    data = {}
    for name in SCRIPTS:
        data[name] = load(WINDOWS / name).decode("ascii").replace("\r\n", "\n").replace("\n", "\r\n").encode("ascii")
    helpers = {name: load(WINDOWS / name) for name in HELPERS}
    for name in ("doctor.mjs", "stdio.mjs"):
        helpers[name] = load(BASE / "client" / name)
    if not re.fullmatch(rb"[0-9a-f]{64}\n?", helpers["gateway.pin"]):
        raise ValueError("Expected only a SHA-256 certificate fingerprint")
    for name, value in helpers.items():
        data["client/" + name] = value
    # Verify helpers at runtime and check the entire archive by its published digest.
    checks = "\n".join("    '" + name + "'='" + digest(helpers[name]) + "'" for name in sorted(helpers))
    template = load(WINDOWS / "Bridge.ps1.in").decode("utf-8")
    if template.count("    # PACKAGE_FILES") != 1:
        raise ValueError("Bad bridge template")
    script = template.replace("    # PACKAGE_FILES", checks)
    data["client/Bridge.ps1"] = codecs.BOM_UTF8 + script.replace("\r\n", "\n").replace("\n", "\r\n").encode()
    data["START-HERE.txt"] = codecs.BOM_UTF8 + load(WINDOWS / "start.txt")
    data["team-guide.pdf"] = load(BASE / "docs" / "team-guide.pdf")
    data[skill.name] = skill.read_bytes()
    with ZipFile(skill) as arc:
        for name in arc.namelist():
            data["workspace/.agents/skills/" + name] = arc.read(name)
    data["SHA256SUMS.txt"] = "".join(f"{digest(data[k])}  {k}\n" for k in sorted(data)).encode("ascii")
    path = dest / "LeantimeTeam-Windows.zip"
    with ZipFile(path, "w") as arc:
        for rel in sorted(data):
            entry = ZipInfo("LeantimeTeam/" + rel, (2020, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            arc.writestr(entry, data[rel], compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(path) as arc:
        if arc.testzip() or arc.namelist() != ["LeantimeTeam/" + k for k in sorted(data)] or any(
            arc.read("LeantimeTeam/" + k) != v for k, v in data.items()
        ):
            raise ValueError("Unexpected release content")
    line = f"{digest(path.read_bytes())}  {path.name}\n"
    path.with_suffix(".zip.sha256").write_bytes(line.encode("ascii"))
    print(f"{len(data)} entries, {line}", end="")
    return path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=BASE / "dist")
    pack(parser.parse_args().out)

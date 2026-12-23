"""Offline documentation and release checks; accepts a tool schema export without credentials."""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from xml.etree import ElementTree as XML

BASE = Path(__file__).resolve().parent.parent
SKILL = BASE / "skills" / "leantime-team"
# Typed client-facing surface. Required keys have no ? suffix.
SCHEMA = {
    "context": "",
    "projects": "afterId? limit?",
    "people": "line",
    "project": "projectId includeBaseline?",
    "tasks": "projectId? mine? includeDone? afterId? limit?",
    "task": "projectId taskId",
    "changes": "projectId afterId? limit?",
    "receipt": "previewId",
    "plan": "line code kind name brief start end leadId? memberIds delivery? goals milestones sprints? tasks",
    "hub": "line",
    "extend": "projectId goals milestones sprints? tasks direction? version?",
    "add_task": "projectId milestoneId sprintId? afterIds? title description acceptance ownerId type? impact? hours? start end due?",
    "edit": "projectId taskId title? description? acceptance? statusId? priority? result? replaceRichText?",
    "defect": "projectId taskId impact? containment? cause? correction? prevention? verification? submitForReview?",
    "transfer": "projectId taskId toId reason",
    "subtask": "projectId taskId title description? acceptance?",
    "comment": "projectId taskId text",
    "schedule": "projectId entity objectId reason changeId? sprintId? start? end? due?",
    "milestone": "projectId title ownerId goalIds afterIds? start end acceptance version?",
    "accept": "projectId milestoneId doneStatusId evidence",
    "sprint": "projectId name start end",
    "progress": "projectId goalId value evidence",
    "request": "projectId taskId? reason proposal schedule? newTask?",
    "decide": "projectId changeId decision note",
    "control": "projectId action reason",
    "apply": "previewId",
}
READ = {"context", "projects", "people", "project", "tasks", "task", "changes", "receipt"}


def require(ok: bool, what: str) -> None:
    if not ok:
        raise ValueError(what)


def contract(path: Path) -> None:
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    tools = {i["name"]: i for i in data}
    require(len(data) == len(tools) and set(tools) == {"team_" + name for name in SCHEMA}, "Tool list mismatch")
    for name, fields in SCHEMA.items():
        item = tools["team_" + name]
        spec = item["inputSchema"]
        require(spec["type"] == "object" and spec["additionalProperties"] is False, name)
        require(set(spec["properties"]) == {key.rstrip("?") for key in fields.split()}, name + " fields")
        require(set(spec["required"]) == {key for key in fields.split() if not key.endswith("?")}, name + " required")
        require(item["annotations"]["readOnlyHint"] == (name in READ), name + " read hint")
        require(item["annotations"]["destructiveHint"] == (name == "apply"), name + " write hint")
    print(f"PASS service contract: {len(SCHEMA)} tools, fields, required keys, hints")


def check() -> None:
    entry = (SKILL / "SKILL.md").read_text(encoding="utf-8")
    require(entry.startswith("---\nname: leantime-team\ndescription: ") and "\n---\n" in entry, "Frontmatter")
    meta = (SKILL / "agents/openai.yaml").read_text(encoding="utf-8")
    require("$leantime-team " in meta and "display_name:" in meta, "UI metadata")
    docs = [BASE / "README.md", BASE / "CHANGELOG.md", *sorted((BASE / "docs").rglob("*.md")), *SKILL.rglob("*.md")]
    for file in docs:
        text = file.read_text(encoding="utf-8")
        require("TODO" not in text and "\ufffd" not in text, "Unfinished text in " + file.name)
        for link in re.findall(r"\]\(([^)\s]+)\)|<(?:img|a)\b[^>]*\b(?:src|href)=\"([^\"]+)\"", text):
            path = (link[0] or link[1]).split("#")[0]
            if path and not path.startswith("https://"):
                target = (file.parent / path).resolve()
                require(target.is_relative_to(BASE) and (target.is_file() or
                        (target.is_dir() and (target / "SKILL.md").is_file())), f"Broken link from {file.name} to {path}")
                if file.is_relative_to(SKILL):
                    require(target.is_relative_to(SKILL), "Skill references a repository-only path")
    for svg in [*(BASE / "docs").rglob("*.svg"), *SKILL.rglob("*.svg")]:
        nodes = list(XML.parse(svg).iter())
        require(any(el.tag.endswith("}title") for el in nodes), "Missing SVG title")
        for node in nodes:
            require(node.tag.split("}")[-1] not in {"script", "image", "foreignObject"}, "Unsafe SVG")
            require(not any(k.lower().startswith("on") or k.endswith("href") for k in node.attrib), "Remote SVG reference")
    alltext = "\n".join(f.read_text(encoding="utf-8") for f in SKILL.rglob("*") if f.is_file())
    tools = set(re.findall(r"\bteam_[a-z_]+", alltext))
    require(tools == {"team_" + s for s in SCHEMA}, "Tool names differ from the catalog")
    for marker in (r"https?://(?!www\.w3\.org/2000/svg)", r"[\w.-]+@[\w.-]+\.[A-Za-z]{2,}", r"(?<![A-Za-z])[A-Za-z]:[\\/]",
                   r"(?<!\d)(?:\d{1,3}\.){3}\d{1,3}(?!\d)", r"\b(?:ghp_|github_pat_|ou_|oc_|cli_)\w{10,}",
                   r"(?:projectId|taskId|ownerId)[\"']?\s*[:=]\s*\d+", r"-----BEGIN\b.*PRIVATE KEY-----"):
        require(not re.search(marker, alltext), "Potential site-specific or sensitive value in skill")
    print(f"PASS skill structure, static links, SVG safety, {len(SCHEMA)} tool names and privacy patterns")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--contract", type=Path)
    args = parser.parse_args()
    check()
    if args.contract:
        contract(args.contract)

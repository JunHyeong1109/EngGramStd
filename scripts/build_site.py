"""docs/ 학습 페이지의 레슨 데이터를 만든다.

각 레슨 브랜치(DayNN, Adv-DayNN)와 단어장 브랜치의 파일을 docs/lessons/에 복사하고,
PROGRESS.md의 주제와 레슨의 정답을 모아 docs/lessons.json을 만든다.
새 레슨을 올리고 PROGRESS.md를 갱신한 뒤 실행한다:

    git fetch origin --prune
    python3 scripts/build_site.py
"""
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "lessons"


def show(ref, path):
    r = subprocess.run(["git", "-C", str(ROOT), "show", f"{ref}:{path}"], capture_output=True, encoding="utf-8")
    return r.stdout if r.returncode == 0 else None


def answers(text, step, nxt, pattern):
    section = text.split(step)[1].split(nxt)[0].split("<details>")[1]
    return "".join(re.findall(pattern, section, re.M))


def add(lesson, text, desc):
    lesson["desc"] = desc
    lesson["key5"] = answers(text, "4단계. Part 5", "5단계. Part 6", r"^\d+\. \*\*\(([A-D])\)")
    lesson["key6"] = answers(text, "5단계. Part 6 실전", "6단계.", r"^- \*\*\(\d\)\*\* \*\*\(([A-D])\)")
    assert len(lesson["key5"]) == 30 and len(lesson["key6"]) == 8, f"정답 수가 맞지 않음: {lesson['id']}"
    (OUT / f"{lesson['id']}.txt").write_text(text, encoding="utf-8")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    progress = (ROOT / "PROGRESS.md").read_text(encoding="utf-8")
    lessons, part = [], ""

    # 고급 과정: 아직 없는 레슨은 제목만 넣는다.
    desc = {int(n): d.strip() for n, d in re.findall(r"^\| (\d+) \| [^|]+ \| ([^|]+) \| `Adv-", progress, re.M)}
    curriculum = progress.split("## Cycle 2 Curriculum")[1].split("## Cycle 2 Lesson Log")[0]
    for line in curriculum.splitlines():
        if line.startswith("### "):
            part = re.sub(r" \(Days.*", "", line[4:])
        m = re.match(r"- Day (\d+): (.+)", line)
        if not m:
            continue
        n = int(m[1])
        lesson = {"id": f"adv-{n:02d}", "n": n, "part": part, "title": m[2]}
        if n in desc:
            text = show(f"origin/Adv-Day{n:02d}", f"lessons/advanced/day-{n:02d}.md")
            assert text, f"Adv-Day{n:02d} 브랜치에 레슨이 없음"
            add(lesson, text, desc[n])
        lessons.append(lesson)

    # 기본 과정
    log = progress.split("## Cycle 1 Lesson Log")[1]
    for n, title, d in re.findall(r"^\| (\d+) \| ([^|]+) \| ([^|]+) \| `Day", log, re.M):
        n = int(n)
        text = show(f"origin/Day{n:02d}", f"lessons/day-{n:02d}.md")
        assert text, f"Day{n:02d} 브랜치에 레슨이 없음"
        lesson = {"id": f"basic-{n:02d}", "n": n, "title": title.strip()}
        add(lesson, text, d.strip())
        lessons.append(lesson)
    assert len(lessons) == 90

    # 단어장
    for name, ref, path in [
        ("verbs", "origin/Vocab-Verbs", "vocabulary/intransitive-transitive-verbs.md"),
        ("irregular", "origin/Vocab-Irregular-Verbs", "vocabulary/irregular-verbs.md"),
    ]:
        text = show(ref, path)
        assert text, f"{ref} 브랜치에 단어장이 없음"
        (OUT / f"{name}.txt").write_text(text, encoding="utf-8")

    rows = ",\n".join(json.dumps(x, ensure_ascii=False) for x in lessons)
    (ROOT / "docs" / "lessons.json").write_text(f"[\n{rows}\n]\n", encoding="utf-8")
    print(f"레슨 {sum('key5' in x for x in lessons)}개, 단어장 2개")


if __name__ == "__main__":
    main()

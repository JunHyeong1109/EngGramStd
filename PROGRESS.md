# Progress Tracker

This file tracks the current position in the English grammar progression.
Cycle 1 (기본 과정, 45 days) is complete. **Cycle 2 (고급 과정, 45 days) is in progress.**
Each scheduled run should read the **Last completed day** below (cycle 2 numbering) and generate the next day's lesson.

- **Current cycle:** 2 — Advanced (고급)
- **Last completed day:** 7
- **Last run date:** 2027-01-01
- **Next day to generate:** 8
- **Stage:** Part 1 — 품사와 문장 성분 심화 (Days 1–9)

## Conventions
- **Branch naming:** each cycle 2 lesson is pushed to its own branch named `Adv-DayNN`, with a two-digit, zero-padded day number so branches sort in order (e.g. `Adv-Day01`, `Adv-Day02`, ...) instead of the default session branch. The `DayNN` branches (`Day01`–`Day45`) hold cycle 1 lessons and must not be overwritten.
- **Lesson file:** `lessons/advanced/day-NN.md` (two-digit day number).
- **Branch scope:** each branch starts from `main` and adds only that day's lesson file (not previous days' files). The site files inherited from `main` stay unchanged on it.
- **Difficulty:** advanced throughout, aimed at difficult TOEIC Part 5/6 items. Do not re-teach the basics from cycle 1; focus on exceptions, traps and distinctions between similar structures.
- **README index:** after each lesson, add a row for it to the 고급 과정 table in `README.md` on `main`, linking to the lesson file on its branch.
- **Lesson length (user request, 2026-12-26):** every advanced lesson (Day 1 included) holds about **3 hours** of study on that day's curriculum topic. Keep the curriculum below unchanged and go deeper within the topic. This takes precedence over any smaller example or practice counts in the scheduled prompt. Use `lessons/advanced/day-02.md` on `Adv-Day02` as the template:
  1. study plan with time per step, and a diagnostic test (8 items)
  2. core explanation with tables, about 6 in-depth sections with examples, 5 main examples, 4 exam tips
  3. sentence analysis drill (12 sentences)
  4. Part 5 set (30 items, answers spread evenly over A–D) with explanations and a table mapping question types to theory sections
  5. Part 6 set (2 passages, 8 items, each with one sentence-insertion item)
  6. fill-in-the-blank (5) and error correction (6)
  7. sentence combining (4) and Korean-to-English writing (6)
  8. vocabulary (30 words with collocations) and a review checklist
  Check that every item has exactly one correct answer, or note accepted alternatives.
- **Study site (user request, 2026-12-30):** https://junhyeong1109.github.io/EngGramStd/ is where the user studies, so a lesson is finished only when it is on the site. The site is served by GitHub Pages from the root of `main`: `index.html`, `app.js`, and the lesson data in `data/`. After pushing the lesson branch and updating this file and `README.md`:
  0. In the diagnostic test, write each item with its choices as `(a / b)` and start each answer with the correct choice in bold, spelled exactly like the choice. The site turns them into buttons.
  1. On `main`, run `git fetch origin --prune`, then `python3 scripts/build_site.py`. It copies every lesson into `data/` and rebuilds `data/lessons.json`.
  2. Check that `data/adv-NN.txt` exists and that the `adv-NN` entry in `data/lessons.json` has `key5` and `key6`.
  3. Commit the changed `data/` files to `main` and push. Do not change `index.html` or `app.js`, and do not edit files in `data/` by hand.
  4. If the script fails, fix the lesson where its format differs from `Adv-Day02`, push the branch again and rerun. If it still fails, leave `data/` as it was and report why.
  5. In the closing message, say whether the site was updated.
- **Cycle 1 lessons:** `Day01`–`Day45` were expanded to the same three-hour format on 2026-12-26 at the user's request. They need no further generation.
- **Language:** lesson explanations (topic intro, grammar notes) are written in Korean (한글). Example sentences stay in English with Korean translations. In all advanced lessons, **every** English example sentence needs a Korean translation, including those in tables, tips and practice items. For practice items, put the translation inside the collapsed answer block so it does not give the answer away.
- **This file (`PROGRESS.md` on `main`):** kept up to date after every day's lesson so a fresh session — regardless of which branch it's assigned — can find the current progress from `main`.

## Cycle 2 Curriculum (고급 과정)

### Part 1. 품사와 문장 성분 심화 (Days 1–9)
- Day 1: 품사 심화: 어미에 속지 않는 품사 판별
- Day 2: 문장 구조 심화: 긴 주어와 진짜 동사 찾기
- Day 3: 자동사 vs 타동사: 전치사 유무 함정
- Day 4: 4·5형식 동사와 수동태 전환
- Day 5: 수 일치 심화: 수식어구·도치·상관접속사
- Day 6: 명사 심화: 복합명사와 가산/불가산 의미 변화
- Day 7: 대명사 심화: 재귀대명사·those·one/other/another
- Day 8: 한정사와 수량 표현 심화
- Day 9: 형용사·부사 심화: 어순과 혼동 부사

### Part 2. 시제·태·법 심화 (Days 10–19)
- Day 10: 시제 심화: 시간·조건 부사절과 미래 표현
- Day 11: 현재완료 vs 과거 vs 과거완료
- Day 12: 미래완료와 완료진행 시제
- Day 13: 시제 일치와 그 예외
- Day 14: 수동태 심화: 완료·진행·조동사 수동태
- Day 15: 수동태 + 전치사/to부정사 관용 표현
- Day 16: 조동사 심화: 추측·의무·후회의 뉘앙스
- Day 17: 당위의 that절: 제안·요구 동사와 동사원형
- Day 18: 가정법 종합: 과거·과거완료·혼합
- Day 19: 가정법 도치와 if 대체 표현 (provided, unless, otherwise)

### Part 3. 준동사 심화 (Days 20–25)
- Day 20: to부정사 심화: 의미상 주어·완료·수동
- Day 21: 동명사 심화: 의미상 주어·완료·수동
- Day 22: 동명사 vs to부정사: 의미가 달라지는 동사
- Day 23: 분사 심화: 감정동사와 굳어진 분사형 형용사
- Day 24: 분사구문 심화: 완료·수동·부정
- Day 25: with 분사구문과 독립분사구문

### Part 4. 연결어와 절 심화 (Days 26–35)
- Day 26: 전치사 vs 접속사 vs 접속부사
- Day 27: 전치사 심화: 의미가 겹치는 전치사 구분
- Day 28: 구전치사와 분사형 전치사 (regarding, given, pending)
- Day 29: 등위·상관접속사와 고난도 병렬
- Day 30: 명사절 심화: that vs what, whether vs if
- Day 31: 부사절 심화: 양보·목적·결과·조건
- Day 32: 관계대명사 심화: 전치사+관계대명사·수량+of which
- Day 33: 관계부사와 제한적/계속적 용법
- Day 34: 복합관계사와 의문사 구분
- Day 35: 관계절 축약과 후치 수식

### Part 5. 특수 구문 심화 (Days 36–40)
- Day 36: 비교 구문 심화: 배수·비교급 강조·관용 표현
- Day 37: 최상급 심화와 원급·비교급을 이용한 최상급 의미
- Day 38: 부정어·보어·전치사구 도치
- Day 39: 강조와 생략·대용 (do, so, such)
- Day 40: it 구문 종합: 가주어·가목적어·강조

### Part 6. 연어와 실전 종합 (Days 41–45)
- Day 41: 비즈니스 구동사와 동사+전치사 연어
- Day 42: 형용사+전치사 및 명사+전치사 연어
- Day 43: Part 6 문맥 문법: 시제·지시어·연결어
- Day 44: 문장 삽입과 담화 흐름
- Day 45: 고난도 종합 실전 모의고사

## Cycle 2 Lesson Log (고급 과정)
| Day | 주제 | 설명 | Branch |
|-----|-------|------|--------|
| 1 | 품사 심화 | approval, timely처럼 어미가 함정인 단어의 품사를 자리와 의미로 판별하는 법 | `Adv-Day01` |
| 2 | 문장 구조 심화 | 수식어로 길어진 주어의 경계를 찾고 준동사·생략된 관계절과 본동사를 구별하는 법 | `Adv-Day02` |
| 3 | 자동사 vs 타동사 | discuss, comply with처럼 전치사 유무가 함정인 동사를 빈칸 뒤 구조와 의미로 판별하는 법 | `Adv-Day03` |
| 4 | 4·5형식 동사와 수동태 | provide, make처럼 동사마다 다른 목적어·보어 구조와 수동태 뒤에 남는 말의 형태를 판별하는 법 | `Adv-Day04` |
| 5 | 수 일치 심화 | 수식어구·도치·상관접속사 문장에서 동사의 수를 결정하는 단어를 찾아 단수·복수를 판별하는 법 | `Adv-Day05` |
| 6 | 명사 심화 | safety regulations 같은 복합명사의 형태와 permit/permission, experience처럼 가산/불가산에 따라 달라지는 명사를 판별하는 법 | `Adv-Day06` |
| 7 | 대명사 심화 | 주어와 같은 대상인지, 바로 그것인지, 몇 개가 남았는지를 따져 재귀대명사·that/those·one/another/the other를 판별하는 법 | `Adv-Day07` |

## Cycle 1 Lesson Log (기본 과정, 완료 2026-09-17)
| Day | 주제 | 설명 | Branch |
|-----|-------|------|--------|
| 1 | 품사 | 명사·동사·형용사 등 영어 8대 품사와 문장 속 역할 정리 | `Day01` |
| 2 | 기본 문장 구조 | 주어+동사를 중심으로 한 영어 문장의 5형식 기본 골격 | `Day02` |
| 3 | 현재시제 | 현재의 사실·습관·상태를 나타내는 단순현재/현재진행 용법 | `Day03` |
| 4 | 과거시제 | 이미 끝난 과거의 동작·사건을 나타내는 단순과거/과거진행 용법 | `Day04` |
| 5 | 미래시제 | will/be going to 등으로 미래의 일을 표현하는 방법 | `Day05` |
| 6 | 주어-동사 수 일치 | 주어의 단수·복수에 따라 동사 형태를 맞추는 규칙 | `Day06` |
| 7 | 형용사 vs 부사 | 명사를 꾸미는 형용사와 동사·형용사를 꾸미는 부사의 구분 | `Day07` |
| 8 | 인칭대명사의 격 | 주격·목적격·소유격 등 대명사가 문장 위치에 따라 바뀌는 형태 | `Day08` |
| 9 | 현재완료시제 | have/has + p.p.로 과거와 현재를 연결하는 완료시제 용법 | `Day09` |
| 10 | 가산/불가산 명사와 수량 표현 | 셀 수 있는/없는 명사 구분과 many, much, some 등 수량 표현 | `Day10` |
| 11 | 비교급과 최상급 | 형용사·부사의 -er/-est, more/most 비교 표현 규칙 | `Day11` |
| 12 | 시간·장소·방향 전치사 | in, on, at, to, for 등 시간·장소·방향을 나타내는 전치사 용법 | `Day12` |
| 13 | 접속사 (등위/종속) | and, but, because, although 등 절을 연결하는 접속사 종류와 용법 | `Day13` |
| 14 | 동명사와 부정사 | 동사를 명사처럼 쓰는 v-ing와 to-V의 용법 및 동사별 선택 규칙 | `Day14` |
| 15 | 관사 (a/an/the) | 부정관사 a/an과 정관사 the의 쓰임 구분 | `Day15` |
| 16 | 조동사 | can, must, should 등 조동사로 가능·의무·추측을 나타내는 법 | `Day16` |
| 17 | 조건문 | if를 활용한 1~3형 가정법으로 조건과 결과를 표현하는 구문 | `Day17` |
| 18 | 수동태 | be + p.p. 형태로 동작의 대상을 주어로 삼는 수동태 전환 규칙 | `Day18` |
| 19 | 관계절 | who, which, that 등 관계대명사로 명사를 수식하는 절 구성법 | `Day19` |
| 20 | 분사 (v-ing vs v-ed) | 능동·진행의 v-ing와 수동·완료의 v-ed 분사 형용사 용법 구분 | `Day20` |
| 21 | 명사절 (that/whether/if/wh-) | that, whether, wh-절이 문장에서 주어·목적어·보어로 쓰이는 법 | `Day21` |
| 22 | 간접화법 | 직접화법을 간접화법으로 바꿀 때의 시제·대명사 일치 규칙 | `Day22` |
| 23 | 부사절 (이유/양보/목적/대조) | because, although, so that 등으로 이유·양보·목적을 나타내는 절 | `Day23` |
| 24 | 상관접속사 | both A and B, either A or B 등 짝을 이루는 접속사 용법 | `Day24` |
| 25 | 병렬 구조 | 접속사로 연결된 단어·구·절의 문법 형태를 통일시키는 규칙 | `Day25` |
| 26 | 사역동사/지각동사 | make, let, have와 see, hear 뒤 목적격보어 형태 규칙 | `Day26` |
| 27 | 도치구문 | 부정어·부사구가 문두에 올 때 주어-동사가 뒤바뀌는 도치 규칙 | `Day27` |
| 28 | 강조 구문 | It is ~ that 강조구문 등으로 문장 요소를 부각시키는 방법 | `Day28` |
| 29 | 분사구문 | 부사절을 분사를 이용해 간결하게 줄이는 분사구문 전환법 | `Day29` |
| 30 | 수량 표현과 수 일치 | a number of, the number of 등 수량 표현과 동사 수 일치 심화 | `Day30` |
| 31 | 가정법 | if절의 동사 형태로 현재·과거 사실의 반대를 가정하는 표현 | `Day31` |
| 32 | 구동사 | 동사+전치사/부사가 결합해 새로운 뜻을 만드는 구동사 용법 | `Day32` |
| 33 | 혼합 가정법 | 과거와 현재 조건이 뒤섞인 혼합 가정법 문장 구성 | `Day33` |
| 34 | 관계사절의 분사구 축약 | 관계대명사+be동사를 생략해 분사구로 줄이는 축약 규칙 | `Day34` |
| 35 | 완료진행형 | have been -ing로 과거부터 지속되어 온 동작을 나타내는 시제 | `Day35` |
| 36 | 가정법 도치 | if 생략 후 조동사가 주어 앞으로 나가는 가정법 도치 구문 | `Day36` |
| 37 | 동격 구문 | 명사 뒤에 콤마나 that절로 동일한 대상을 부연 설명하는 구문 | `Day37` |
| 38 | 가주어/가목적어 | 긴 진주어·진목적어를 대신하는 it의 가주어·가목적어 용법 | `Day38` |
| 39 | 명사화 | 동사·형용사를 명사 형태로 바꿔 격식체 문장을 만드는 기법 | `Day39` |
| 40 | 독립분사구문 | 주절과 주어가 다른 분사구문에서 의미상 주어를 남기는 구문 | `Day40` |
| 41 | 비교급 상관구문 | the + 비교급, the + 비교급처럼 비례 관계를 나타내는 구문 | `Day41` |
| 42 | 복합관계사 | whoever, whatever, whenever 등 복합관계사의 명사절·부사절 용법 | `Day42` |
| 43 | 생략구문 | 반복되는 요소를 문맥상 생략하는 다양한 생략구문 규칙 | `Day43` |
| 44 | 조동사 + have p.p. | must/should/could + have p.p.로 과거 사실에 대한 추측·후회 표현 | `Day44` |
| 45 | 전치사 + 동명사 구문 | 전치사 뒤에는 동사원형이 아닌 동명사가 와야 하는 규칙 | `Day45` |

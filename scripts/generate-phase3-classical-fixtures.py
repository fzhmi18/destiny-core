"""Extract printed public-domain plates, without importing the implementation.

Explicit maintenance command, never run by test/gate. Supply the UTF-8 text of
Wikisource revision 2572918, converted to simplified Chinese. This parser keeps
only consecutive six-line tables with a nearby valid month/Ganzhi-day inquiry.
It does not infer missing dates, repair source errors or adjudicate outcomes.
"""
import argparse
import hashlib
import json
import pathlib
import re

parser = argparse.ArgumentParser()
parser.add_argument('--source-text', required=True, type=pathlib.Path)
parser.add_argument('--output', type=pathlib.Path, default=pathlib.Path(
    'packages/destiny-core/tests/fixtures/liuyao-classical-186.json'))
args = parser.parse_args()
text = args.source_text.read_text(encoding='utf8')
lines = text.splitlines()
branches = '子丑寅卯辰巳午未申酉戌亥'
stems = '甲乙丙丁戊己庚辛壬癸'
row = re.compile(r'^(父母|兄弟|子孙|妻财|官鬼)([' + branches +
    r'])([木火土金水])([⚊⚋○ㄨ])([世应]?)\s*(?:(父母|兄弟|子孙|妻财|官鬼)([' +
    branches + r'])([木火土金水])([⚊⚋○ㄨ])([世应]?))?\s*$')
cases, anomalies = [], []
section, i = '', 0
while i < len(lines):
    if re.search('章第', lines[i]) and len(lines[i]) < 30:
        section = lines[i]
    if not row.fullmatch(lines[i]):
        i += 1
        continue
    j = i
    while j < len(lines) and row.fullmatch(lines[j]):
        j += 1
    if j - i != 6:
        i = j
        continue
    context = ''.join(lines[max(0, i - 4):i])
    dates = list(re.finditer(r'([' + branches + r'])月([' + stems +
        r'])([' + branches + r'])日', context))
    if not dates:
        i = j
        continue
    date = dates[-1]
    context = context[date.start():]
    if len(context) > 180 or '占' not in context:
        i = j
        continue
    rows = [row.fullmatch(line).groups() for line in lines[i:j]][::-1]
    doubled = all(r[5] for r in rows)
    values = [{'⚊': 7, '⚋': 8, '○': 9, 'ㄨ': 6}[r[3]] for r in rows]
    sexa = [k for k in range(60) if k % 10 == stems.index(date[2])
        and k % 12 == branches.index(date[3])]
    if not sexa:
        i = j
        continue
    mask = sum((v % 2) << idx for idx, v in enumerate(values))
    changed = sum((1 if v in [7, 6] else 0) << idx for idx, v in enumerate(values))
    if doubled:
        printed = sum((1 if r[8] == '⚊' else 0) << idx for idx, r in enumerate(rows))
        if printed != changed:
            anomalies.append({'context': context, 'reason':
                'changed_symbol_disagrees_with_moving_lines'})
            i = j
            continue
    cases.append({
        'section': section, 'sourceContext': context, 'sourceLine': i + 1,
        'monthBranch': branches.index(date[1]), 'dayGanzhi': sexa[0],
        'values': values, 'mask': mask, 'changedMask': changed,
        'branches': [branches.index(r[1]) for r in rows],
        'relatives': [r[0] for r in rows],
        'shi': [idx + 1 for idx, r in enumerate(rows) if r[4] == '世'],
        'ying': [idx + 1 for idx, r in enumerate(rows) if r[4] == '应'],
        **({'changedBranches': [branches.index(r[6]) for r in rows]} if doubled else {}),
        'sourceRowsTopToBottom': lines[i:j],
    })
    i = j
data = {
    'source': 'https://zh.wikisource.org/zh-hans/增刪卜易',
    'cases': cases, 'transcriptionAnomalies': anomalies, 'sourceRevision': 2572918,
    'sourceTextSha256': hashlib.sha256(text.encode()).hexdigest(),
    'expectedValueOrigin': 'Printed classical line tables; no engine-generated expected values.',
    'validationScope': 'Plate construction, not historical outcome adjudication.',
}
args.output.parent.mkdir(parents=True, exist_ok=True)
args.output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
print(f'Extracted {len(cases)} source plates; {len(anomalies)} source anomalies.')

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexPrintedTaiyiCase } from '../packages/rag-cases/dist/index.js';
const root = resolve(import.meta.dirname, '..');
const data = resolve(root, 'packages/rag-cases/data');
const cases = [];
const collation = JSON.parse(readFileSync(resolve(data, 'taiyi-facsimile-collation.json'), 'utf8'));
for (const [file, dun] of [
  ['taiyi-jinjing-yang72.json', 'yang'],
  ['taiyi-jinjing-yin24.json', 'yin'],
]) {
  const source = JSON.parse(readFileSync(resolve(data, file), 'utf8'));
  for (const [index, row] of source.rows.entries()) {
    const disagreement = source.disagreements.find((d) => d.bureau === index + 1);
    const collated = collation.findings.find((d) => d.bureau === index + 1 && d.dun === dun);
    cases.push(
      indexPrintedTaiyiCase({
        caseId: `taiyi:jinjing:${dun}:${index + 1}`,
        canonSourceId: 'taiyi_jinjing_shijing',
        sourceSection: source.section,
        sourceUrl: source.sourceUrl,
        rights: source.rights,
        collationStatus: collated ? 'disputed_fields_facsimile_collated' : source.collationStatus,
        bureau: index + 1,
        dun,
        facts: Object.fromEntries(source.columns.map((c, i) => [c, row[i]])),
        ...(disagreement
          ? {
              disagreement: {
                ...disagreement,
                ...(collated ? { collation: collated, status: collated.status } : {}),
              },
            }
          : {}),
      }),
    );
  }
}
const tongzong = JSON.parse(readFileSync(resolve(data, 'taiyi-tongzong-examples.json'), 'utf8'));
cases.push(...tongzong.map(indexPrintedTaiyiCase));
writeFileSync(
  resolve(data, 'taiyi-printed-cases.jsonl'),
  cases.map((c) => JSON.stringify(c)).join('\n') + '\n',
);
console.log(
  JSON.stringify({
    cases: cases.length,
    disagreements: cases.filter((c) => c.provenance.disagreement).length,
    kind: 'printed_facts_without_historical_UTC',
  }),
);

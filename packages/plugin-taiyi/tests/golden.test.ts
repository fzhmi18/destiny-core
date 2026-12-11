import { expect, it } from 'vitest';
import { buildTaiyiLayout, computeTaiyiCount } from '../src/index.js';
import printed from '../../rag-cases/data/taiyi-jinjing-yang72.json';
import yin from '../../rag-cases/data/taiyi-jinjing-yin24.json';
import collation from '../../rag-cases/data/taiyi-facsimile-collation.json';

for (const [index, row] of printed.rows.entries()) {
  it(`Jinjing Siku v3 printed yang bureau ${index + 1}`, () => {
    const [palace, wenchang, host, shiji, guest] = row;
    if (palace === undefined || wenchang === undefined || shiji === undefined)
      throw new Error('Incomplete source row');
    const layout = buildTaiyiLayout(index + 1, 'yang');
    expect([layout.taiyiPalace, layout.wenchang, layout.shiji]).toEqual([palace, wenchang, shiji]);
    const disagreement = printed.disagreements.find((d) => d.bureau === index + 1);
    const calculated = computeTaiyiCount(wenchang, palace).total;
    if (disagreement) {
      expect(host).toBe(disagreement.printedHost);
      expect(calculated).toBe(disagreement.formulaHost);
      expect(calculated).not.toBe(host);
    } else expect(calculated).toBe(host);
    expect(computeTaiyiCount(shiji, palace).total).toBe(guest);
  });
}
for (const finding of collation.findings) {
  it(`facsimile page ${finding.pdfPage}: ${finding.dun} ${finding.bureau} retains the independently read value`, () => {
    const layout = buildTaiyiLayout(finding.bureau, finding.dun as 'yang' | 'yin');
    const total = computeTaiyiCount(
      finding.field === 'hostCount' ? layout.wenchang : layout.shiji,
      layout.taiyiPalace,
    ).total;
    expect(total).toBe(finding.formula);
    if (finding.status === 'web_transcription_error_corrected_by_facsimile') {
      expect(finding.webTranscription).toBe(36);
      expect(finding.facsimile).toBe(26);
      expect(total).toBe(finding.facsimile);
    } else {
      expect(finding.facsimile).toBe(finding.webTranscription);
      expect(total).not.toBe(finding.facsimile);
    }
  });
}
for (const [index, row] of yin.rows.entries()) {
  it(`Jinjing Siku v3 printed yin bureau ${index + 1}`, () => {
    const [palace, wenchang, host, shiji, guest] = row;
    if (palace === undefined || wenchang === undefined || shiji === undefined)
      throw new Error('Incomplete source row');
    const layout = buildTaiyiLayout(index + 1, 'yin');
    expect([layout.taiyiPalace, layout.wenchang, layout.shiji]).toEqual([palace, wenchang, shiji]);
    expect(computeTaiyiCount(wenchang, palace).total).toBe(host);
    const disagreement = yin.disagreements.find((d) => d.bureau === index + 1);
    const calculated = computeTaiyiCount(shiji, palace).total;
    if (disagreement) {
      expect(guest).toBe(disagreement.printedGuest);
      expect(calculated).toBe(disagreement.formulaGuest);
      expect(calculated).not.toBe(guest);
    } else expect(calculated).toBe(guest);
  });
}

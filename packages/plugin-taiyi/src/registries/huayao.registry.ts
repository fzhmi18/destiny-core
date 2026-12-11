/** Arts 698, Volume 478 folio 24 (scan page 48): day-stem tables.
 * All arrays run Jia through Gui. Pianlu is deliberately excluded until its
 * separately printed sparse row and verse have been reconciled.
 */
export const RENDAO_DAY_HUAYAO = {
  tianyuan_luzhu: [
    'junji',
    'hostGeneral',
    'guestGeneral',
    'xiaoyou',
    'shiji',
    'junji',
    'hostGeneral',
    'guestGeneral',
    'xiaoyou',
    'shiji',
  ],
  guan: [
    'tianyi',
    'hostGeneral',
    'sishen',
    'guestGeneral',
    'guestDeputy',
    'xiaoyou',
    'feifu',
    'shiji',
    'minji',
    'chenji',
  ],
  wife_wealth: [
    'chenji',
    'minji',
    'hostGeneral',
    'tianyi',
    'guestGeneral',
    'sishen',
    'xiaoyou',
    'guestDeputy',
    'shiji',
    'feifu',
  ],
  ji: [
    'xiaoyou',
    'shiji',
    'diyi',
    'tianyi',
    'sishen',
    'xiaoyou',
    'shiji',
    'diyi',
    'tianyi',
    'sishen',
  ],
  gui: [
    'hostGeneral',
    'tianyi',
    'guestGeneral',
    'sishen',
    'xiaoyou',
    'guestDeputy',
    'shiji',
    'feifu',
    'jishen',
    'diyi',
  ],
} as const;
/** Branch trine residue: Shen/Zi/Chen, Si/You/Chou, Yin/Wu/Xu, Hai/Mao/Wei. */
export const RENDAO_BRANCH_HUAYAO = [
  { fuxing: ['guestGeneral', 'guestDeputy'], huangenBranch: 8 },
  { fuxing: ['minji', 'hostGeneral'], huangenBranch: 5 },
  { fuxing: ['junji', 'wenchang', 'sishen'], huangenBranch: 2 },
  { fuxing: ['chenji', 'shiji'], huangenBranch: 11 },
] as const;

/** Arts 698, facsimile Volume 478 page 48, year-stem columns Jia..Gui.
 * Kept separate from the day-stem table: the two are not interchangeable.
 */
export const RENDAO_YEAR_HUAYAO = {
  tianyuan_guan: [
    'xiaoyou',
    'hostGeneral',
    'guestGeneral',
    'xiaoyou',
    'chenji',
    'minji',
    'hostGeneral',
    'wufu',
    'wufu',
    'shiji',
  ],
  ganyuan: [
    'xiaoyou',
    'guestDeputy',
    'shiji',
    'feifu',
    'junji',
    'chenji',
    'hostGeneral',
    'tianyi',
    'guestGeneral',
    'hostDeputy',
  ],
  parents: [
    'guestGeneral',
    'hostDeputy',
    'xiaoyou',
    'guestDeputy',
    'shiji',
    'feifu',
    'chenji',
    'minji',
    'hostGeneral',
    'tianyi',
  ],
} as const;

import { bench, describe } from 'vitest';
import { baziPlugin, executeDestinyDag, projectBaziKline } from 'destiny-core';

const PREBUILT_BAZI_GRAPH = executeDestinyDag({
  time: {
    localIso: '1990-05-18T10:30:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.2304,
    longitudeDeg: 121.4737,
  },
  mode: 'lite',
  plugins: [baziPlugin],
  systemInputs: { bazi: { gender: 'male' } },
});

describe('Phase 1 Bazi DAG & 101-Year Kline Throughput Benchmarks', () => {
  bench('Bazi Full DAG Execution (B1..B7 + 6 Static Diagnostics + SHA-256 graphHash)', () => {
    executeDestinyDag({
      time: {
        localIso: '1990-05-18T10:30:00',
        ianaTimeZone: 'Asia/Shanghai',
        latitudeDeg: 31.2304,
        longitudeDeg: 121.4737,
      },
      mode: 'full',
      plugins: [baziPlugin],
      systemInputs: { bazi: { gender: 'male' } },
    });
  });

  bench('KlineProjector 101 Years (0..100 Age x 12 Months = 1,212 Points, lite mode)', () => {
    projectBaziKline(PREBUILT_BAZI_GRAPH, { mode: 'lite', startAge: 0, endAge: 100 });
  });

  bench(
    'KlineProjector 101 Years (0..100 Age x 12 Months + White-Box Provenance, full mode)',
    () => {
      projectBaziKline(PREBUILT_BAZI_GRAPH, { mode: 'full', startAge: 0, endAge: 100 });
    },
  );
});

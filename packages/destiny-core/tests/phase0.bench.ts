import { bench, describe } from 'vitest';
import {
  evaluatePillarRelations,
  executeDestinyDag,
  resolveCanonicalTimeContext,
} from 'destiny-core';

describe('Phase 0 Core Throughput Benchmarks', () => {
  bench('L0 resolveCanonicalTimeContext (True Solar + 24 Terms + Sunrise/Sunset)', () => {
    resolveCanonicalTimeContext({
      localIso: '2024-02-04T16:27:30',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9042,
      longitudeDeg: 116.4074,
    });
  });

  bench('L1 evaluatePillarRelations (4 Pillars Pairwise + Triad State Machine)', () => {
    evaluatePillarRelations({
      monthBranchIndex: 2,
      slots: [
        { slotId: 'y', positionIndex: 0, stemIndex: 0, branchIndex: 4 },
        { slotId: 'm', positionIndex: 1, stemIndex: 2, branchIndex: 2 },
        { slotId: 'd', positionIndex: 2, stemIndex: 4, branchIndex: 10 },
        { slotId: 'h', positionIndex: 3, stemIndex: 6, branchIndex: 8 },
      ],
    });
  });

  bench('DAG executeDestinyDag (lite mode + SHA-256 graphHash)', () => {
    executeDestinyDag({
      time: {
        localIso: '2024-08-15T14:20:00',
        latitudeDeg: 31.2304,
        longitudeDeg: 121.4737,
      },
      mode: 'lite',
    });
  });

  bench('DAG executeDestinyDag (full mode + Ledger + SHA-256 graphHash)', () => {
    executeDestinyDag({
      time: {
        localIso: '2024-08-15T14:20:00',
        latitudeDeg: 31.2304,
        longitudeDeg: 121.4737,
      },
      mode: 'full',
    });
  });
});

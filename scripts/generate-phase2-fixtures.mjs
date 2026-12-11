// Explicit opt-in fixture refresh. Never run as part of test or gate.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { astro } from '../packages/destiny-core/node_modules/iztro/lib/index.js';
import { Engine } from '../packages/destiny-core/node_modules/caelus/dist/src/index.js';
import { embeddedData } from '../packages/destiny-core/node_modules/caelus/dist/src/data-embedded.js';

const directory = resolve(import.meta.dirname, '../packages/destiny-core/tests/fixtures');
mkdirSync(directory, { recursive: true });
const ziwei = Array.from({ length: 80 }, (_, i) => {
  const year = 1960 + i,
    month = (i % 12) + 1,
    day = (i % 27) + 1,
    hourIndex = i % 12;
  const date = `${year}-${month}-${day}`;
  const gender = i % 2 === 0 ? 'male' : 'female';
  const chart = astro.withOptions({
    type: 'solar',
    dateStr: date,
    timeIndex: hourIndex,
    gender,
    language: 'zh-CN',
    fixLeap: true,
    config: {
      yearDivide: 'normal',
      horoscopeDivide: 'normal',
      dayDivide: 'current',
      algorithm: 'default',
    },
  });
  return {
    date,
    hourIndex,
    gender,
    fiveElementsClass: chart.fiveElementsClass,
    soul: chart.soul,
    body: chart.body,
    palaces: chart.palaces.map((p) => ({
      index: p.index,
      name: p.name,
      stem: p.heavenlyStem,
      branch: p.earthlyBranch,
      body: p.isBodyPalace,
      origin: p.isOriginalPalace,
      majorStars: p.majorStars.map((s) => ({ name: s.name, brightness: s.brightness ?? null })),
    })),
  };
});
const engine = new Engine(embeddedData);
const planets = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
];
const astrology = Array.from({ length: 80 }, (_, i) => {
  const utcMs = Date.UTC(1920 + i * 2, i % 12, (i % 27) + 1, i % 24, 17, 31);
  const jd = utcMs / 86400000 + 2440587.5;
  return {
    utcMs,
    longitudeDegrees: Object.fromEntries(planets.map((name) => [name, engine.longitude(name, jd)])),
  };
});
writeFileSync(
  resolve(directory, 'ziwei-80.json'),
  JSON.stringify(
    {
      source:
        'iztro 2.6.5 MIT, direct withOptions oracle; adapter regression, not independent historical adjudication',
      cases: ziwei,
    },
    null,
    2,
  ) + '\n',
);
writeFileSync(
  resolve(directory, 'astrology-80.json'),
  JSON.stringify(
    {
      source:
        'caelus 0.26.0 MIT embedded analytic dataset, apparent geocentric ecliptic of date; independent of astronomy-engine',
      toleranceArcseconds: 60,
      cases: astrology,
    },
    null,
    2,
  ) + '\n',
);

LP.lecture({
  id: 'L2_toolbox',
  title: 'Can a period prove primality?',
  subtitle: 'pseudoprimes, certificates, and the rescue of the period test',
  author: 'Ismail Hammoudeh',
  voice: 'af_heart', speed: 0.95,
  pause: 0.35,
  chapters: ['00_suspect', '01_recap', '02_liars', '03_lucas', '04_pocklington', '05_halfway', '06_ladders', '07_weak', '08_price', '09_rescue', '10_map'],
  lexicon: {},          // lecture pronunciations live in lexicon.json
  texPreamble: String.raw`\newcommand\Ph{\Phi}`,
  tex: [],
  scripts: ['common.js', 'data/c04_lines.js', 'data/c05_timings.js', '../../shared/data/cyclo10.js', 'data/c10_share.js', '../../shared/data/least_escapers.js'],
});

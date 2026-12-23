window.QIBLA_WORKSPACE = (() => {
  'use strict';

  const { additions, groups, later, tables } = window.QIBLA_RESEARCH;
  const { MOSQUES } = window.QIBLA_DATA;
  const { fit, errors, movement } = window.QIBLA_FITS;
  const $ = id => document.getElementById(id);
  const library = new Map(MOSQUES.map(row => [row.id, row]));
  const references = tables.seven_region_directed_references.map(row => ({
    id: row.region, name: row.reference, region: row.region, lat: +row.lat, lon: +row.lon,
    bearing: +row.bearing_deg, phase: 'Fitted regional direction', rms: +row.rms_deg
  }));
  const scenario = (label, guide, rows, comparison = null) => ({ label, guide, rows, comparison });
  const scenarios = {
    baseline: scenario('19 Petra-classified catalogue observations',
      'Reproduce the selection used for the stability study. Change a bearing set before interpreting the fitted location.', groups.baseline),
    extended: scenario('19 plus all seven contemporary additions',
      'Compare the expanded sample with the 19 inputs at the same weighting and exclusion radius.', [...groups.baseline, ...groups.addition], groups.baseline),
    madina: scenario('Add Madina to the 19',
      'Compare all four movements, then open the signed errors and find Al-Masjid an-Nabawi.', [...groups.baseline, { id: 'madina', region: 'Hijaz' }], groups.baseline),
    corridor: scenario('Between Makka and Petra',
      'Compare the corpus with the standing or excavated corridor observations. The east niche at Be’er Ora is available separately in the manual library.',
      [...groups.baseline, ...groups.corridor.filter(row => !['aqaba_ayla', 'humeima', 'beer_ora_e'].includes(row.id))], groups.baseline),
    regional: scenario('Seven fitted regional directions',
      'Choose raw RMS or the 10° floor. Omit a region to see the movement from all seven under the same weighting.', references, references),
    mamluk: scenario('Mamluk Cairo and Tripoli',
      'Compare equal mosque and equal region weights directly. Cairo supplies four observations, Tripoli one.', groups.Mamluk, groups.Mamluk),
    cairo: scenario('Mamluk without Tripoli',
      'Compare four Cairo bearings with all five Mamluk observations under the same weights.', groups.Mamluk.filter(row => row.region === 'Egypt'), groups.Mamluk),
    century7: scenario('7th-century working sample', 'Use the chronology table to check how the phase dates affect comparison.', groups.century7),
    century8: scenario('8th-century working sample', 'Compare with the 7th century using the same weighting.', groups.century8, groups.century7),
    century9: scenario('9th-century working sample', 'Compare with the 8th century using the same weighting.', groups.century9, groups.century8),
    custom: scenario('Choose observations', 'Search the library and check bearings. Include at most one reading per architectural phase for an independent comparison.', [])
  };
  for (const key of ['Late Abbasid', 'Fatimid Cairo', 'Buyid/Seljuq Iran', 'Medieval Maghreb', 'Mughal India', 'Safavid', 'Ottoman']) {
    scenarios[key] = scenario(key, 'Compare the four losses for this cohort. See Research tables for the archived comparison.', groups[key]);
  }

  const archive = {
    summary: 'Stability, distance to great circles',
    angular_summary: 'Stability, directional bearings',
    four_fit_cases: 'Early sample and additions, all four fits',
    corridor_angular_fits: 'Corridor additions, one at a time',
    dating_sensitivity: 'Early dating and attribution sensitivity',
    seven_region_circles: 'Regional circles and distances to cities',
    seven_region_directed_references: 'Seven regional directions and RMS',
    seven_region_weighted_targets: 'Regional RMS fits, raw and 10° floor',
    seven_region_leave_one_out: 'Omit one region at a time',
    regional_qibla_fits: 'Separate regional fits',
    gibson_date_tests: 'Gibson chronology permutation tests',
    gibson_date_test_inputs: 'Chronology test input bearings',
    qibla_century_tests: '7th–9th-century permutation tests',
    qibla_century_fits: '7th–9th-century fitted points',
    later_qibla_summary: 'Later centuries and dynasties',
    later_qibla_tests: 'Matched-region tests across later periods',
    later_qibla_fits: 'Later cohort fitted points'
  };

  const dialog = $('petra-workspace');
  const selected = new Set();
  const storageKey = 'qibla-explorer-petra-snapshots-v1';
  let result = null;
  let laterRows = [];
  let mapCallback = null;

  const number = (v, precision = 1) => Number(v).toLocaleString('en', { minimumFractionDigits: precision, maximumFractionDigits: precision });
  const signed = v => (v >= 0 ? '+' : '−') + number(Math.abs(v)) + '°';
  const crossTrack = fitName => ['P', 'P′'].includes(fitName);

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function drawTable(target, headers, rows) {
    target.replaceChildren();
    if (!rows.length) {
      target.append(element('p', 'No observations match these settings.'));
      return;
    }
    const wrap = element('div');
    wrap.className = 'petra-table-wrap';
    wrap.tabIndex = 0;
    wrap.setAttribute('aria-label', 'Scrollable results table');
    const table = element('table');
    const head = table.createTHead().insertRow();
    headers.forEach(label => {
      const th = element('th', label);
      th.scope = 'col';
      head.append(th);
    });
    const body = table.createTBody();
    for (const data of rows) {
      const row = body.insertRow();
      for (const value of data) row.insertCell().append(value instanceof Node ? value : String(value ?? '—'));
    }
    wrap.append(table);
    target.append(wrap);
  }

  function download(filename, data, type) {
    const url = URL.createObjectURL(new Blob([data], { type }));
    const link = element('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function csv(filename, rows) {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const field = item => '"' + String(item ?? '').replace(/"/g, '""') + '"';
    download(filename, '\ufeff' + [headers, ...rows.map(row => headers.map(key => row[key]))]
      .map(row => row.map(field).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
  }

  function optionList(target, entries) {
    target.replaceChildren(...entries.map(([value, label]) => new Option(label, value)));
  }

  function showSection(id) {
    for (const button of dialog.querySelectorAll('[data-petra-tab]')) {
      button.setAttribute('aria-pressed', String(button.dataset.petraTab === id));
    }
    for (const section of dialog.querySelectorAll('[data-petra-panel]')) section.hidden = section.dataset.petraPanel !== id;
  }

  function observations(items, weighting) {
    const rows = items.map(item => {
      if ('bearing' in item) return item;
      const row = library.get(item.id);
      return { ...row, region: item.region || row.region, bearing: row.measuredBearing };
    }).filter(row => Number.isFinite(row.bearing));
    const counts = new Map();
    for (const row of rows) counts.set(row.region, (counts.get(row.region) || 0) + 1);
    return rows.map(row => ({
      ...row, weight: weighting === 'region' ? 1 / counts.get(row.region) : 1,
      sigma: weighting === 'rms' ? row.rms : weighting === 'floor' ? Math.max(10, row.rms) : 1
    }));
  }

  function updatePicker() {
    const search = $('petra-search').value.toLocaleLowerCase().trim();
    const matches = MOSQUES.filter(row => Number.isFinite(row.measuredBearing) &&
      (selected.has(row.id) || [row.name, row.location, row.region, row.phase].join(' ').toLocaleLowerCase().includes(search)));
    matches.sort((a, b) => Number(selected.has(b.id)) - Number(selected.has(a.id)) || a.name.localeCompare(b.name));
    $('petra-picker').replaceChildren(...matches.map(row => {
      const label = element('label');
      const input = element('input');
      input.type = 'checkbox';
      input.checked = selected.has(row.id);
      input.addEventListener('change', () => {
        if (input.checked) selected.add(row.id);
        else selected.delete(row.id);
        markStale();
      });
      label.append(input, element('span', [row.name, row.phase, row.evidence,
        row.alternateOf ? 'related observation' : ''].filter(Boolean).join(' · ')));
      return label;
    }));
  }

  function markStale() {
    if (!result) return;
    result = null;
    $('petra-plot').disabled = true;
    $('petra-fit-csv').disabled = true;
    $('petra-fit-results').replaceChildren();
    $('petra-fit-inputs').replaceChildren();
    $('petra-fit-status').textContent = 'Settings changed. Run the comparison to update the results.';
  }

  function updateScenario() {
    const key = $('petra-scenario').value;
    $('petra-scenario-guide').textContent = scenarios[key].guide;
    $('petra-custom').hidden = key !== 'custom';
    $('petra-omit-label').hidden = key !== 'regional';
    for (const option of $('petra-weight').options) option.disabled = ['rms', 'floor'].includes(option.value) && key !== 'regional';
    if ($('petra-weight').selectedOptions[0].disabled) $('petra-weight').value = 'mosque';
    if (key === 'custom') updatePicker();
    markStale();
  }

  function settings() {
    return { scenario: $('petra-scenario').value, weight: $('petra-weight').value,
      cap: +$('petra-cap').value, omit: $('petra-omit').value, ids: [...selected] };
  }

  function collections(config) {
    const preset = scenarios[config.scenario];
    let rows = config.scenario === 'custom' ? config.ids.map(id => ({ id })) : preset.rows;
    if (config.scenario === 'regional' && config.omit) rows = rows.filter(row => row.region !== config.omit);
    const comparison = config.scenario === 'regional' && !config.omit ? null : preset.comparison;
    const comparisonWeight = config.scenario === 'mamluk' ? (config.weight === 'mosque' ? 'region' : 'mosque') : config.weight;
    return [observations(rows, config.weight), comparison ? observations(comparison, comparisonWeight) : [], comparisonWeight];
  }

  async function run() {
    if (!$('petra-cap').reportValidity()) return;
    const config = settings();
    const [sites, baseline, comparisonWeight] = collections(config);
    markStale();
    if (sites.length < 2) {
      $('petra-fit-status').textContent = 'Choose at least two observations with bearings.';
      return;
    }
    $('petra-run').disabled = true;
    $('petra-fit-status').textContent = 'Fitting four points…';
    await new Promise(resolve => setTimeout(resolve, 0));
    try {
      const reference = baseline.length ? fit(baseline, config.cap) : [];
      const fitted = fit(sites, config.cap).map((row, index) => {
        const shift = reference[index] ? movement(reference[index], row) : null;
        return { ...row, movement: shift, axisMovement: shift !== null && crossTrack(row.name) ?
          Math.min(shift, Math.PI * window.QIBLA_GEODESY.EARTH_RADIUS_KM - shift) : null };
      });
      if (JSON.stringify(config) !== JSON.stringify(settings())) {
        $('petra-fit-status').textContent = 'Settings changed. Run the comparison again.';
        return;
      }
      result = { config, sites, fitted };
      const comparisonLabel = $('petra-weight').querySelector('option[value="' + comparisonWeight + '"]').textContent;
      $('petra-fit-status').textContent = sites.length + ' observations · ' + new Set(sites.map(s => s.region)).size +
        ' regions' + (reference.length ? ' · movement from ' + baseline.length + ' comparison observations (' + comparisonLabel.toLowerCase() + ')' : '');
      drawTable($('petra-fit-results'), ['Fit', 'Latitude', 'Longitude', 'To Makka (km)', 'To Petra (km)', 'Moved (km)', 'Axis moved (km)', 'Nearest site or antipode (km)'],
        fitted.map(row => [row.name, number(row.lat, 4), number(row.lon, 4), number(row.makka, 0), number(row.petra, 0),
          row.movement === null ? '—' : number(row.movement), row.axisMovement === null ? '—' : number(row.axisMovement),
          number(row.capDistance) + (!crossTrack(row.name) && row.capDistance <= config.cap + 0.15 ? ' · boundary' : '')]));
      drawTable($('petra-fit-inputs'), ['Observation', 'Region', 'Bearing', 'Makka error', 'Petra error', 'Target separation'],
        sites.map(row => {
          const e = errors(row);
          return [row.name, row.region, number(row.bearing) + '°', signed(e.makkaError), signed(e.petraError), number(e.gap) + '°'];
        }));
      $('petra-plot').disabled = !mapCallback;
      $('petra-fit-csv').disabled = false;
    } catch (error) {
      console.error(error);
      $('petra-fit-status').textContent = 'The fit could not be resolved for these settings. Try a smaller exclusion radius or a different sample.';
    } finally {
      $('petra-run').disabled = false;
    }
  }

  function trialGroups(count, start, prior, rows, onGroup) {
    if (prior.length === count) {
      onGroup(prior);
      return;
    }
    for (let i = start; i <= rows.length - count + prior.length; i++) trialGroups(count, i + 1, [...prior, rows[i]], rows, onGroup);
  }

  async function trials() {
    if (!$('petra-cap').reportValidity()) return;
    const settingsValue = settings();
    const useWeight = ['rms', 'floor'].includes(settingsValue.weight) ? 'mosque' : settingsValue.weight;
    const base = groups.baseline;
    const method = $('petra-trial-method').value;
    const pool = [];
    let seed = 20261210;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    if (method === 'noise') {
      const theta = +$('petra-theta').value;
      for (let i = 0; i < 20; i++) pool.push(observations(base, useWeight)
        .map(row => ({ ...row, bearing: (row.bearing + (2 * random() - 1) * theta + 360) % 360 })));
    } else if (method === 'omit') {
      base.forEach((_, i) => pool.push(observations(base.filter((__, j) => i !== j), useWeight)));
    } else {
      trialGroups(+$('petra-add').value, 0, [], groups.addition, subset => pool.push(observations([...base, ...subset], useWeight)));
    }
    const status = $('petra-trial-status');
    const button = $('petra-trial-run');
    button.disabled = true;
    $('petra-trial-results').replaceChildren();
    const results = [];
    try {
      for (const items of pool) {
        status.textContent = 'Completed ' + results.length + ' of ' + pool.length + ' runs…';
        await new Promise(resolve => setTimeout(resolve, 0));
        results.push(fit(items, settingsValue.cap, true));
      }
      status.textContent = results.length + ' runs · ' + $('petra-weight').querySelector('option[value="' + useWeight + '"]').textContent +
        ' · ' + settingsValue.cap + ' km exclusion' + (method === 'noise' ? ' · seed 20261210' : '');
      drawTable($('petra-trial-results'), ['Fit', 'Mean distance to Petra (km)', 'Sample SD (km)', 'Min (km)', 'Max (km)'],
        results[0].map((row, i) => {
          const values = results.map(trial => trial[i].petra);
          const mean = values.reduce((a, b) => a + b, 0) / values.length;
          const sd = Math.sqrt(values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (values.length - 1));
          return [row.name, number(mean), number(sd), number(Math.min(...values)), number(Math.max(...values))];
        }));
    } catch (error) {
      console.error(error);
      status.textContent = 'The stability run could not resolve every fit for these settings.';
    } finally {
      button.disabled = false;
    }
  }

  function dateTable() {
    const rows = tables.gibson_date_tests.filter(row => row.cutoff === $('petra-cutoff').value && row.metric === $('petra-date-metric').value);
    drawTable($('petra-date-results'), ['Sample', 'Before', 'After', 'Shared regions', 'Change', 'Nominal p', 'Region sign-flip p'],
      rows.map(row => [row.sample, row.n_before, row.n_after, row.regions, signed(+row.mean_change_deg),
        number(row.p_two_sided, 3), number(row.region_sign_flip_p, 3)]));
  }

  function laterTable() {
    const start = +$('petra-later-year').value;
    const outcome = $('petra-later-outcome').value;
    const earliest = row => +(row.date.match(/\b\d{4}\b/) || [0])[0];
    laterRows = later.filter(row => earliest(row) >= start && (outcome === 'all' || row.closer_to_petra === 'True'))
      .sort((a, b) => earliest(b) - earliest(a) || a.name.localeCompare(b.name));
    drawTable($('petra-later-results'), ['Mosque', 'Location', 'Phase', 'Observed bearing', 'Petra error', 'Makka error', 'Source'],
      laterRows.map(row => {
        const inspect = element('button', row.name);
        inspect.type = 'button';
        inspect.className = 'petra-text-button';
        inspect.disabled = !mapCallback;
        inspect.addEventListener('click', () => {
          dialog.close();
          mapCallback({ ids: [row.libraryId], points: [] });
        });
        const link = element('a', 'Source');
        if (/^https?:\/\//.test(row.source)) {
          link.href = row.source;
          link.target = '_blank';
          link.rel = 'noopener';
        }
        return [inspect, row.city, row.date, number(row.bearing_deg) + '°', number(row.petra_abs_deg) + '°', number(row.makka_abs_deg) + '°', link];
      }));
    $('petra-later-csv').disabled = !laterRows.length;
  }

  function archiveTable() {
    const rows = tables[$('petra-table-select').value];
    const fields = Object.keys(rows[0]);
    drawTable($('petra-archive'), fields.map(key => key.replaceAll('_', ' ')), rows.map(row =>
      fields.map(key => (/^-?\d+\.\d+$/.test(row[key]) ? number(row[key], key.includes('p_') ? 4 : 2) : row[key]))));
  }

  function snapshots() {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]');
    } catch {
      return [];
    }
  }

  function snapshotOptions() {
    optionList($('petra-snapshots'), [['', 'Choose a snapshot'], ...snapshots().map((item, i) => [i, item.name])]);
  }

  function snapshot() {
    return { version: 1, name: $('petra-snapshot-name').value.trim() || scenarios[$('petra-scenario').value].label,
      savedAt: new Date().toISOString(), settings: settings(), fits: result?.fitted ?? null };
  }

  function restore(item) {
    const config = item?.settings;
    if (item?.version !== 1 || !config || !Object.hasOwn(scenarios, config.scenario) ||
      !['mosque', 'region', 'rms', 'floor'].includes(config.weight) ||
      !Number.isFinite(config.cap) || config.cap < 1 || config.cap > 500 || !Array.isArray(config.ids) ||
      !config.ids.every(id => library.has(id)) || !['', ...references.map(row => row.region)].includes(config.omit)) {
      throw new Error('This file is not a compatible Explorer snapshot.');
    }
    $('petra-scenario').value = config.scenario;
    $('petra-weight').value = config.weight;
    $('petra-cap').value = config.cap;
    $('petra-omit').value = config.omit;
    $('petra-snapshot-name').value = String(item.name ?? '').slice(0, 80);
    selected.clear();
    config.ids.forEach(id => selected.add(id));
    updateScenario();
    run();
  }

  function open() {
    if (!dialog.open) dialog.showModal();
  }

  function openFromHash() {
    if (window.location.hash === '#petra-damascus') {
      open();
      showSection('damascus');
      return;
    }
    if (window.location.hash !== '#petra-centroid') return;
    open();
    showSection('methods');
  }

  function connect(callback) {
    mapCallback = callback;
  }

  const pdfCount = window.QIBLA_CATALOGUE?.pdfCount;
  $('library-count').textContent = `${MOSQUES.length} library records${pdfCount ? ` · ${pdfCount} entries from Gibson’s later catalogue` : ''}`;
  $('btn-open-petra-essay').addEventListener('click', open);
  $('btn-petra-essay-inline').addEventListener('click', open);
  optionList($('petra-scenario'), Object.entries(scenarios).map(([key, value]) => [key, value.label]));
  optionList($('petra-omit'), [['', 'Keep all seven'], ...references.map(row => [row.region, row.region])]);
  optionList($('petra-table-select'), Object.entries(archive));
  optionList($('petra-cutoff'), [...new Set(tables.gibson_date_tests.map(row => row.cutoff))].sort().map(year => [year, year + ' CE']));
  updateScenario();
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  dateTable();
  snapshotOptions();
  for (const button of dialog.querySelectorAll('[data-petra-tab]')) button.addEventListener('click', () => {
    showSection(button.dataset.petraTab);
    if (button.dataset.petraTab === 'later') laterTable();
    if (button.dataset.petraTab === 'tables') archiveTable();
  });
  $('petra-scenario').addEventListener('change', () => {
    $('petra-omit').value = '';
    $('petra-weight').value = $('petra-scenario').value === 'regional' ? 'floor' : 'mosque';
    updateScenario();
  });
  for (const id of ['petra-weight', 'petra-cap', 'petra-omit']) $(id).addEventListener('input', markStale);
  $('petra-search').addEventListener('input', updatePicker);
  $('petra-run').addEventListener('click', run);
  $('petra-trial-run').addEventListener('click', trials);
  $('petra-trial-method').addEventListener('change', () => {
    const value = $('petra-trial-method').value;
    $('petra-theta-label').hidden = value !== 'noise';
    $('petra-add-label').hidden = value !== 'add';
  });
  $('petra-plot').addEventListener('click', () => {
    if (!result || !mapCallback) return;
    dialog.close();
    mapCallback({
      ids: result.sites.map(row => row.id).filter(id => library.has(id)),
      points: result.fitted,
      references: result.sites.filter(row => Number.isFinite(row.rms))
    });
  });
  $('petra-fit-csv').addEventListener('click', () => result && csv('petra-fits.csv', result.fitted));
  $('petra-later-csv').addEventListener('click', () => csv('later-orientations.csv', laterRows));
  $('petra-table-csv').addEventListener('click', () => {
    const key = $('petra-table-select').value;
    csv(key + '.csv', tables[key]);
  });
  $('petra-table-select').addEventListener('change', archiveTable);
  for (const id of ['petra-cutoff', 'petra-date-metric']) $(id).addEventListener('change', dateTable);
  for (const id of ['petra-later-year', 'petra-later-outcome']) $(id).addEventListener('input', laterTable);
  $('petra-save').addEventListener('click', () => {
    try {
      const item = snapshot();
      localStorage.setItem(storageKey, JSON.stringify([...snapshots().filter(row => row.name !== item.name), item]));
      snapshotOptions();
      $('petra-fit-status').textContent = 'Saved “' + item.name + '” in this browser.';
    } catch {
      $('petra-fit-status').textContent = 'Browser storage is unavailable. Download the snapshot instead.';
    }
  });
  $('petra-json').addEventListener('click', () => download('qibla-scenario.json', JSON.stringify(snapshot(), null, 2), 'application/json'));
  $('petra-snapshots').addEventListener('change', () => {
    const index = $('petra-snapshots').value;
    if (index !== '') restore(snapshots()[+index]);
  });
  $('petra-import').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      restore(JSON.parse(await file.text()));
    } catch (error) {
      $('petra-fit-status').textContent = error instanceof SyntaxError ? 'The snapshot file is not valid JSON.' : error.message;
    } finally {
      event.target.value = '';
    }
  });

  return { open, connect, addedCount: additions.length };
})();

/*
 * Exact coordinate archive for the centroid theorem experiments.
 * The companion binary is ordered region -> draw (1..400) -> point (1..19),
 * with each coordinate stored as signed little-endian int32 microdegrees.
 */
(function (global) {
  'use strict';

  var REGION_ORDER = Object.freeze([
    'levant', 'iraq', 'yemen', 'indonesia', 'madagascar', 'sudan', 'italy', 'egypt', 'iran'
  ]);
  var REGION_NAMES = Object.freeze({
    levant: 'Levant', iraq: 'Iraq', yemen: 'Yemen', indonesia: 'Indonesia',
    madagascar: 'Madagascar', sudan: 'Sudan', italy: 'Italy', egypt: 'Egypt', iran: 'Iran'
  });
  var DRAWS = 400, POINTS = 19, BYTES_PER_POINT = 8, MICRO = 1000000;
  var BYTE_LENGTH = REGION_ORDER.length * DRAWS * POINTS * BYTES_PER_POINT;
  var archivePromise = null;

  function archiveURL() {
    var script = (typeof document !== 'undefined') && document.currentScript;
    return script && script.src
      ? new URL('../data/centroid-designs.bin', script.src)
      : new URL('data/centroid-designs.bin', global.location && global.location.href || '');
  }

  function archiveBytes() {
    if (!archivePromise) {
      archivePromise = fetch(archiveURL()).then(function (response) {
        if (!response.ok) throw new Error('Centroid archive HTTP ' + response.status);
        return response.arrayBuffer();
      }).then(function (buffer) {
        if (buffer.byteLength !== BYTE_LENGTH) {
          throw new Error('Centroid archive has ' + buffer.byteLength + ' bytes; expected ' + BYTE_LENGTH);
        }
        return new DataView(buffer);
      }).catch(function (error) {
        archivePromise = null;
        throw error;
      });
    }
    return archivePromise;
  }

  function regionIndex(slug) {
    var index = REGION_ORDER.indexOf(String(slug).toLowerCase());
    if (index < 0) throw new RangeError('Unknown centroid region: ' + slug);
    return index;
  }

  async function load(slug, draw1Based) {
    var index = regionIndex(slug);
    var draw = Number(draw1Based);
    if (!Number.isInteger(draw) || draw < 1 || draw > DRAWS) {
      throw new RangeError('draw1Based must be an integer from 1 to ' + DRAWS);
    }
    var view = await archiveBytes();
    var offset = (index * DRAWS + draw - 1) * POINTS * BYTES_PER_POINT;
    var points = [];
    for (var i = 0; i < POINTS; i += 1) {
      var at = offset + i * BYTES_PER_POINT;
      points.push({
        name: REGION_NAMES[REGION_ORDER[index]] + ' land point ' + (i + 1),
        lat: view.getInt32(at, true) / MICRO,
        lon: view.getInt32(at + 4, true) / MICRO
      });
    }
    return points;
  }

  global.CentroidDesigns = Object.freeze({
    load: load,
    regions: REGION_ORDER.slice(),
    regionNames: REGION_NAMES,
    draws: DRAWS,
    pointsPerDraw: POINTS,
    regionCount: REGION_ORDER.length,
    byteLength: BYTE_LENGTH
  });
}(window));

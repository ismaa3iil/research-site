window.QIBLA_FITS = (() => {
  'use strict';

  const { DEG2RAD, RAD2DEG, EARTH_RADIUS_KM, latLonToVec, vecToLonLat, sphericalQibla } = window.QIBLA_GEODESY;
  const { KAABA, PETRA } = window.QIBLA_DATA;
  const names = ['P', 'P′', 'P″', 'P‴'];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = v => Math.hypot(...v);
  const scale = (v, s) => v.map(x => x * s);
  const add = (a, b) => a.map((x, i) => x + b[i]);
  const unit = v => scale(v, 1 / norm(v));
  const clamp = v => Math.max(-1, Math.min(1, v));
  const toVector = ({ lat, lon }) => latLonToVec(lat, lon);
  const distance = (a, b) => EARTH_RADIUS_KM * Math.atan2(norm(cross(a, b)), dot(a, b));

  function direction({ lat, lon, bearing, weight = 1, sigma = 1 }) {
    const r = lat * DEG2RAD;
    const l = lon * DEG2RAD;
    const az = bearing * DEG2RAD;
    const north = [-Math.sin(r) * Math.cos(l), -Math.sin(r) * Math.sin(l), Math.cos(r)];
    const east = [-Math.sin(l), Math.cos(l), 0];
    const p = latLonToVec(lat, lon);
    const tangent = add(scale(north, Math.cos(az)), scale(east, Math.sin(az)));
    return { p, tangent, pole: unit(cross(p, tangent)), weight, sigma };
  }

  function hemisphere(point, data) {
    const votes = data.reduce((sum, { tangent }) => sum + Math.sign(dot(point, tangent)), 0);
    const strength = data.reduce((sum, { tangent }) => sum + dot(point, tangent), 0);
    return votes < 0 || (!votes && strength < 0) ? scale(point, -1) : point;
  }

  function survey(size) {
    const angle = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: size }, (_, i) => {
      const z = 1 - 2 * (i + 0.5) / size;
      const xy = Math.sqrt(1 - z * z);
      return [xy * Math.cos(i * angle), xy * Math.sin(i * angle), z];
    });
  }

  function loss(point, data, angular, power, cap) {
    let total = 0;
    for (const { p, pole, tangent, weight, sigma } of data) {
      const side = dot(point, pole);
      let residual = Math.asin(Math.abs(clamp(side))) * EARTH_RADIUS_KM;
      if (angular) {
        if (Math.abs(dot(point, p)) > cap) return Infinity;
        residual = Math.abs(Math.atan2(side, dot(point, tangent))) * RAD2DEG;
      }
      total += weight * (residual / sigma) ** power;
    }
    return total;
  }

  function refine(start, score) {
    let point = start;
    let value = score(point);
    let step = 0.18;
    while (step > 0.000002) {
      const east = unit(cross(Math.abs(point[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], point));
      const north = cross(point, east);
      let next = point;
      let best = value;
      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        const tangent = add(scale(east, Math.cos(angle)), scale(north, Math.sin(angle)));
        const candidate = add(scale(point, Math.cos(step)), scale(tangent, Math.sin(step)));
        const trial = score(candidate);
        if (trial < best - 1e-10) {
          next = candidate;
          best = trial;
        }
      }
      if (next === point) step /= 2;
      point = next;
      value = best;
    }
    return { point, value };
  }

  function optimize(candidates, score, starts) {
    const ranked = candidates.map(point => ({ point, value: score(point) }))
      .filter(item => Number.isFinite(item.value)).sort((a, b) => a.value - b.value);
    const seeds = [];
    for (const item of ranked) {
      if (seeds.some(p => dot(p, item.point) > 0.9997)) continue;
      seeds.push(item.point);
      if (seeds.length >= starts) break;
    }
    if (!seeds.length) return ranked[0];
    return seeds.map(point => refine(point, score)).sort((a, b) => a.value - b.value)[0];
  }

  function fit(observations, exclusionKm = 10, fast = false) {
    if (observations.length < 2) return [];
    const data = observations.map(direction);
    const cap = Math.cos(exclusionKm / EARTH_RADIUS_KM + 1e-9);
    const intersections = [];
    for (const [index, row] of data.entries()) {
      for (let j = index + 1; j < data.length; j++) {
        const vertex = cross(row.pole, data[j].pole);
        if (norm(vertex) > 1e-10) intersections.push(unit(vertex));
      }
    }
    const grid = survey(fast ? 96 : 512);
    const targets = [KAABA, PETRA].map(toVector);
    const candidates = intersections.concat(grid, targets);
    // For an L1 great-circle objective, at least one minimum lies at a
    // cell vertex. Optimize smooth or directional losses from spaced starts.
    const crossL1 = point => loss(point, data, false, 1, cap);
    const first = (intersections.length ? intersections : candidates).reduce((best, point) => {
      const value = crossL1(point);
      return !best || value < best.value ? { point, value } : best;
    }, null);
    const second = optimize(candidates, point => loss(point, data, false, 2, cap), fast ? 2 : 5);
    const angularSeeds = candidates.concat(intersections.map(v => scale(v, -1)), [first.point, second.point]);
    for (const { p, tangent } of data) {
      const offset = (exclusionKm + 0.001) / EARTH_RADIUS_KM;
      const side = cross(p, tangent);
      for (const center of [p, scale(p, -1)]) {
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          angularSeeds.push(add(scale(center, Math.cos(offset)),
            scale(add(scale(tangent, Math.cos(a)), scale(side, Math.sin(a))), Math.sin(offset))));
        }
      }
    }
    const directed = [1, 2].map(power =>
      optimize(angularSeeds, point => loss(point, data, true, power, cap), fast ? 2 : 8));
    return [first, second, ...directed].map(({ point, value }, i) => {
      const v = i < 2 ? hemisphere(point, data) : point;
      const [lon, lat] = vecToLonLat(v);
      const capDistance = Math.min(...data.map(({ p }) => Math.min(distance(p, v), distance(p, scale(v, -1)))));
      return { name: names[i], lat, lon, value, capDistance, makka: distance(v, targets[0]), petra: distance(v, targets[1]) };
    });
  }

  function errors(site) {
    const angle = target => sphericalQibla(site.lat, site.lon, target.lat, target.lon).bearing;
    const mk = angle(KAABA);
    const pt = angle(PETRA);
    const wrap = angle => ((angle + 540) % 360) - 180;
    return { makka: mk, petra: pt, makkaError: wrap(site.bearing - mk), petraError: wrap(site.bearing - pt), gap: Math.abs(wrap(pt - mk)) };
  }

  return { names, fit, errors, movement: (a, b) => distance(toVector(a), toVector(b)) };
})();

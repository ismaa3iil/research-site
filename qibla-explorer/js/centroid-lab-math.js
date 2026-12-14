window.QIBLA_CENTROID_LAB_MATH = (() => {
  'use strict';

  const {
    DEG2RAD: RAD, EARTH_RADIUS_KM: R, latLonToVec, vecToLonLat, sphericalQibla
  } = window.QIBLA_GEODESY;
  const { KAABA, PETRA } = window.QIBLA_DATA;
  const { fit: fitSpherical, names, errors: bearingErrors } = window.QIBLA_FITS;
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const det = (a, b) => a[0] * b[1] - a[1] * b[0];
  const norm = v => Math.hypot(...v);
  const minus = (a, b) => a.map((value, i) => value - b[i]);
  const radians = 2 * Math.PI;
  const exclusionKm = 10;
  const flatLimit = Math.PI * R - 0.001;
  const near = 1e-7;
  const origin = latLonToVec(KAABA.lat, KAABA.lon);
  const east = [-Math.sin(KAABA.lon * RAD), Math.cos(KAABA.lon * RAD), 0];
  const north = [
    -Math.sin(KAABA.lat * RAD) * Math.cos(KAABA.lon * RAD),
    -Math.sin(KAABA.lat * RAD) * Math.sin(KAABA.lon * RAD),
    Math.cos(KAABA.lat * RAD)
  ];
  const wrap = angle => ((angle + 180) % 360 + 360) % 360 - 180;
  const heading = (site, target) => sphericalQibla(site.lat, site.lon, target.lat, target.lon).bearing;
  const validSite = p => p && Number.isFinite(p.lat) && Math.abs(p.lat) <= 90 &&
    Number.isFinite(p.lon) && Math.abs(p.lon) <= 180;

  function project(site) {
    const vector = latLonToVec(site.lat, site.lon);
    const direction = [dot(vector, east), dot(vector, north)];
    const sine = norm(direction);
    const cosine = dot(vector, origin);
    if (sine < 1e-12) return cosine > 0 ? [0, 0] : null;
    const factor = R * Math.atan2(sine, cosine) / sine;
    return direction.map(value => value * factor);
  }

  function unproject([x, y]) {
    const distanceKm = Math.hypot(x, y);
    if (distanceKm < near) return { lat: KAABA.lat, lon: KAABA.lon };
    if (distanceKm > flatLimit) return null;
    const angle = distanceKm / R;
    const vector = origin.map((value, i) => value * Math.cos(angle) +
      (east[i] * x + north[i] * y) * Math.sin(angle) / distanceKm);
    const [lon, lat] = vecToLonLat(vector);
    return { lat, lon };
  }

  function angleDeg(a, b) {
    if (!a || !b || norm(a) < near || norm(b) < near) return null;
    return Math.atan2(Math.abs(det(a, b)), dot(a, b)) / RAD;
  }

  function decorate(fitted, center) {
    if (!fitted || !Number.isFinite(fitted.lat) || !Number.isFinite(fitted.lon)) return null;
    const projected = project(fitted);
    return {
      ...fitted,
      northKm: (fitted.lat - KAABA.lat) * RAD * R,
      makka: fitted.makka ?? sphericalQibla(fitted.lat, fitted.lon, KAABA.lat, KAABA.lon).distKm,
      petra: fitted.petra ?? sphericalQibla(fitted.lat, fitted.lon, PETRA.lat, PETRA.lon).distKm,
      centroidAngleDeg: angleDeg(center, projected)
    };
  }

  function distinctPoints(projected) {
    const unique = [];
    for (const point of projected) {
      if (point && !unique.some(other => norm(minus(point, other)) < near)) unique.push(point);
    }
    return unique;
  }

  function diagnostics(points, projected, center) {
    const unique = distinctPoints(projected);
    const bearings = unique.map(([x, y]) => Math.atan2(y, x)).sort((a, b) => a - b);
    const gap = bearings.reduce((largest, bearing, i) =>
      Math.max(largest, (bearings[i + 1] ?? bearings[0] + radians) - bearing), 0);
    const baseline = unique.length >= 2 ? minus(unique[1], unique[0]) : null;
    return {
      count: points.length,
      distinct: unique.length,
      nonCollinear: !!baseline && unique.slice(2).some(point => {
        const row = minus(point, unique[0]);
        return Math.abs(det(baseline, row)) > near * norm(baseline);
      }),
      makkaOutsideHull: unique.length === 0 ? null :
        unique.every(point => norm(point) > near) && gap > Math.PI + 1e-10,
      centroidAngleDeg: null,
      principalAxisAngleDeg: null,
      centroidBearingDeg: norm(center) > near ?
        (Math.atan2(center[0], center[1]) / RAD + 360) % 360 : null
    };
  }

  function solve2(a, b, d, eastKm, northKm, determinant = a * d - b * b) {
    return [(d * eastKm - b * northKm) / determinant, (a * northKm - b * eastKm) / determinant];
  }

  function theorem(points, { sigma = 15, delta = 0, geometry = 'flat' } = {}) {
    const projected = points.map(point => validSite(point) ? project(point) : null);
    const center = projected.reduce((sum, point) =>
      point ? sum.map((value, i) => value + point[i] / projected.length) : sum, [0, 0]);
    const detail = diagnostics(points, projected, center);
    const issues = [];
    if (!points.length) issues.push('too-few-points');
    if (points.some(point => !validSite(point))) issues.push('invalid-site');
    if (projected.some(point => !point || norm(point) < near)) issues.push('undefined-makka-bearing');
    if (!(sigma > 0 && Number.isFinite(sigma))) issues.push('zero-sigma');
    if (delta) issues.push('rounding-enabled');
    if (geometry === 'sphere') issues.push('spherical-fit');
    const result = {
      applicable: issues.length === 0, issues, diagnostics: detail, centroid: center,
      matrix: null, eigenvalues: null, gap: null, target: null
    };
    if (!points.length || projected.some(point => !point || norm(point) < near)) return result;

    const normals = projected.map(([x, y]) => {
      const length = Math.hypot(x, y);
      return [y / length, -x / length];
    });
    const a = normals.reduce((sum, n) => sum + n[0] ** 2, 0) / normals.length;
    const b = normals.reduce((sum, n) => sum + n[0] * n[1], 0) / normals.length;
    const d = normals.reduce((sum, n) => sum + n[1] ** 2, 0) / normals.length;
    const gap = Math.min(1, Math.hypot(a - d, 2 * b));
    result.matrix = [[a, b], [b, d]];
    result.gap = gap;
    result.eigenvalues = [(1 - gap) / 2, (1 + gap) / 2];
    const principal = Math.atan2(2 * b, a - d) / 2;
    if (gap > 1e-12) {
      const axisAngle = angleDeg(center, [-Math.sin(principal), Math.cos(principal)]);
      detail.principalAxisAngleDeg = axisAngle === null ? null : Math.min(axisAngle, 180 - axisAngle);
    }
    if (sigma > 0 && Number.isFinite(sigma)) {
      const q = Math.exp(-2 * (sigma * RAD) ** 2);
      const t = -Math.expm1(-2 * (sigma * RAD) ** 2) / 2;
      const determinant = (t + q * result.eigenvalues[0]) * (t + q * result.eigenvalues[1]);
      const xy = solve2(t + q * a, q * b, t + q * d, t * center[0], t * center[1], determinant);
      const point = unproject(xy);
      detail.centroidAngleDeg = angleDeg(center, xy);
      if (point) result.target = { ...decorate(point, center), eastKm: xy[0], northPlaneKm: xy[1] };
    }
    return result;
  }

  function quantile(values, p) {
    const sorted = values.slice().sort((a, b) => a - b);
    if (!sorted.length) return null;
    const i = (sorted.length - 1) * p;
    const k = Math.floor(i);
    return sorted[k] + (sorted[Math.ceil(i)] - sorted[k]) * (i - k);
  }

  function fitPlanar(observations, center) {
    const data = observations.map(site => {
      const siteXY = site.planeXY;
      const az = site.bearing * RAD;
      const tangent = [Math.sin(az), Math.cos(az)];
      const normal = [tangent[1], -tangent[0]];
      return { siteXY, tangent, normal, offset: dot(normal, siteXY) };
    });
    const crossCandidates = [[0, 0]];
    const [a, b, d, e, f] = data.reduce((s, row) => {
      const [nx, ny] = row.normal;
      return [s[0] + nx * nx, s[1] + nx * ny, s[2] + ny * ny,
        s[3] + nx * row.offset, s[4] + ny * row.offset];
    }, [0, 0, 0, 0, 0]);
    const determinant = a * d - b * b;
    const parallel = determinant <= 1e-12 * data.length ** 2;
    for (const [i, first] of data.entries()) {
      for (const second of data.slice(i + 1)) {
        const divisor = det(first.normal, second.normal);
        if (Math.abs(divisor) < 1e-10) continue;
        const crossing = [
          (first.offset * second.normal[1] - second.offset * first.normal[1]) / divisor,
          (first.normal[0] * second.offset - second.normal[0] * first.offset) / divisor
        ];
        if (norm(crossing) < flatLimit) crossCandidates.push(crossing);
      }
    }
    const n = data[0].normal;
    const offsets = data.map(row => dot(n, row.siteXY));
    const closestL2 = parallel ? n.map(value => value * offsets.reduce((sum, x) => sum + x, 0) / offsets.length) :
      solve2(a, b, d, e, f, determinant);
    if (parallel) crossCandidates.push(n.map(value => value * quantile(offsets, .5)));
    const score = (point, power, angular) => {
      if (norm(point) > flatLimit) return Infinity;
      let total = 0;
      for (const row of data) {
        const displacement = minus(point, row.siteXY);
        if (angular && norm(displacement) < exclusionKm) return Infinity;
        const side = dot(row.normal, displacement);
        const residual = angular ? Math.atan2(side, dot(row.tangent, displacement)) / RAD : side;
        total += Math.abs(residual) ** power;
      }
      return total;
    };
    const seeds = crossCandidates.slice();
    if (norm(closestL2) <= flatLimit) seeds.push(closestL2);
    const directions = Array.from({ length: 36 }, (_, i) => [Math.cos(i * radians / 36), Math.sin(i * radians / 36)]);
    for (const direction of directions) {
      for (const radius of [0.2, 0.5, 0.85, 1]) seeds.push(direction.map(x => x * radius * flatLimit));
    }
    const refinementDirections = directions.filter((_, i) => i % 3 === 0);
    for (const { siteXY } of data) {
      for (const direction of refinementDirections) {
        seeds.push(siteXY.map((value, i) => value + (exclusionKm + .001) * direction[i]));
      }
    }
    function optimize(power, angular) {
      const starts = seeds.map(point => ({ point, value: score(point, power, angular) }))
        .filter(row => Number.isFinite(row.value)).sort((a, b) => a.value - b.value);
      const chosen = [];
      for (const seed of starts) {
        if (chosen.some(other => norm(minus(seed.point, other.point)) < 40)) continue;
        chosen.push(seed);
        if (chosen.length === 4) break;
      }
      return chosen.map(seed => {
        let { point, value } = seed;
        let step = 750;
        let advances = 0;
        while (step > .025) {
          let next = point;
          for (const direction of refinementDirections) {
            let trial = point.map((x, axis) => x + direction[axis] * step);
            const radius = norm(trial);
            if (radius > flatLimit) trial = trial.map(x => x * (flatLimit - near) / radius);
            const loss = score(trial, power, angular);
            if (loss < value - 1e-11) {
              next = trial;
              value = loss;
            }
          }
          if (next === point || ++advances >= 16) {
            step /= 2;
            advances = 0;
          }
          point = next;
        }
        return { point, value };
      }).sort((a, b) => a.value - b.value)[0];
    }
    const fits = [
      optimize(1, false),
      norm(closestL2) <= flatLimit ? { point: closestL2, value: score(closestL2, 2, false) } : optimize(2, false),
      optimize(1, true),
      optimize(2, true)
    ];
    return fits.flatMap((fit, i) => {
      const point = fit && unproject(fit.point);
      if (!point) return [];
      return [decorate({ name: names[i], ...point, value: fit.value,
        boundary: norm(fit.point) > flatLimit - 1, nonUnique: i < 2 && parallel }, center)];
    });
  }

  function uniform(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6D2B79F5) >>> 0;
      let output = Math.imul(state ^ (state >>> 15), state | 1);
      output ^= output + Math.imul(output ^ (output >>> 7), output | 61);
      return ((output ^ (output >>> 14)) >>> 0) / 4294967296;
    };
  }

  function experiment(points, options = {}, progress = () => {}) {
    const settings = {
      sigma: options.sigma ?? 15, delta: options.delta ?? 5,
      geometry: options.geometry ?? 'sphere', trials: options.trials ?? 40, seed: options.seed ?? 20261216
    };
    const { sigma, delta, geometry, trials, seed } = settings;
    if (!(Number.isFinite(sigma) && sigma >= 0 && sigma <= 180) || ![0, 5, 15, 45].includes(delta) ||
        !['flat', 'sphere'].includes(geometry) || !Number.isInteger(trials) || trials < 0 || trials > 400 ||
        !Number.isInteger(seed) || seed < 0 || seed > 4294967295) throw new Error('invalid-settings');
    if (points.length > 80) throw new Error('too-many-points');
    const prediction = theorem(points, settings);
    if (prediction.issues.includes('invalid-site')) throw new Error('invalid-site');
    if (prediction.issues.includes('undefined-makka-bearing')) throw new Error('undefined-makka-bearing');
    if (trials && prediction.diagnostics.distinct < 2) throw new Error('too-few-points');
    const sample = points.map(site => {
      const planeXY = project(site);
      return {
        ...site, planeXY, trueBearing: heading(site, KAABA),
        planarBearing: (Math.atan2(-planeXY[0], -planeXY[1]) / RAD + 360) % 360
      };
    });
    const fit = (rows, fast = false) => rows.length < 2 ? [] : geometry === 'flat' ?
      fitPlanar(rows, prediction.centroid) :
      fitSpherical(rows, exclusionKm, fast).map(row => decorate(row, prediction.centroid));
    const available = sample.filter(site => Number.isFinite(site.bearing));
    const distinct = distinctPoints(available.map(site => site.planeXY)).length;
    if (!trials && distinct < 2) throw new Error('too-few-recorded-points');
    // Actual bearings were measured in geographic compasses. Keep each site's
    // signed error from geographic Makka when comparing the data in a plane.
    const comparison = geometry === 'flat' ? available.map(site => ({
      ...site, bearing: site.planarBearing + wrap(site.bearing - site.trueBearing)
    })) : available;
    const recorded = {
      count: available.length,
      distinct,
      fits: distinct < 2 ? [] : fit(comparison),
      errors: available.map(site => {
        const e = bearingErrors(site);
        return { id: site.id, name: site.name, bearing: site.bearing,
          makkaBearing: e.makka, petraBearing: e.petra, makkaError: e.makkaError, petraError: e.petraError };
      })
    };
    const simulations = [];
    const bearings = [];
    const random = uniform(seed);
    for (let i = 0; i < trials; i++) {
      const noisy = sample.map(site => {
        const z = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(radians * random());
        const trueBearing = geometry === 'flat' ? site.planarBearing : site.trueBearing;
        const errorDeg = sigma * z;
        const raw = trueBearing + errorDeg;
        const rounded = delta ? delta * Math.floor(raw / delta + 0.5) : raw;
        const fittedBearing = (rounded % 360 + 360) % 360;
        bearings.push({ trial: i + 1, id: site.id, name: site.name, trueBearing, errorDeg, fittedBearing });
        return { ...site, bearing: fittedBearing };
      });
      for (const result of fit(noisy, true)) {
        simulations.push({ ...result, fit: result.name, trial: i + 1 });
      }
      progress(i + 1, trials);
    }
    const summary = names.flatMap(name => {
      const rows = simulations.filter(row => row.name === name);
      if (!rows.length) return [];
      const northValues = rows.map(row => row.northKm);
      const medianNorthKm = quantile(northValues, .5);
      const representative = rows.reduce((best, row) =>
        Math.abs(row.northKm - medianNorthKm) < Math.abs(best.northKm - medianNorthKm) ? row : best);
      return [{
        name, trials: rows.length, medianNorthKm, representative,
        q025NorthKm: quantile(northValues, .025), q975NorthKm: quantile(northValues, .975),
        medianMakkaKm: quantile(rows.map(row => row.makka), .5),
        medianPetraKm: quantile(rows.map(row => row.petra), .5),
        medianCentroidAngleDeg: quantile(rows.map(row => row.centroidAngleDeg).filter(Number.isFinite), .5),
        northPct: 100 * northValues.filter(km => km > 1e-6).length / rows.length
      }];
    });
    return { theorem: prediction, recorded, simulations, bearings, summary, settings };
  }

  return { theorem, experiment, project, unproject };
})();

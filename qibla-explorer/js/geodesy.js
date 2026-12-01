// Historical Qibla Explorer — Spherical Geodesy, Dual Great Circles & L2 Optimal Point Engine
// Implements:
//  1. Spherical forward azimuth & Haversine distance
//  2. WGS84 ellipsoidal Vincenty inverse geodesic
//  3. Split 360-degree great circles (thick arc from mosque -> nearest point to Makka; light arc for remainder)
//  4. Exact Spherical Least-Squares Optimal Point minimizing sum_i [d(x, C_i)]^2 on S^2
//     via 3x3 Jacobi eigendecomposition initialization + Riemannian gradient descent polish.

window.QIBLA_GEODESY = (function () {
  'use strict';

  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;
  const EARTH_RADIUS_KM = 6371.0088;

  function latLonToVec(latDeg, lonDeg) {
    const phi = latDeg * DEG2RAD;
    const lam = lonDeg * DEG2RAD;
    return [
      Math.cos(phi) * Math.cos(lam),
      Math.cos(phi) * Math.sin(lam),
      Math.sin(phi)
    ];
  }

  function vecToLonLat(v) {
    const len = Math.hypot(v[0], v[1], v[2]) || 1;
    const x = v[0] / len;
    const y = v[1] / len;
    const z = v[2] / len;
    const lat = Math.asin(Math.max(-1, Math.min(1, z))) * RAD2DEG;
    const lon = Math.atan2(y, x) * RAD2DEG;
    return [lon, lat];
  }

  function dot3(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function cross3(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function normalize3(v) {
    const len = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  function tangentVectorAt(latDeg, lonDeg, bearingDeg) {
    const phi = latDeg * DEG2RAD;
    const lam = lonDeg * DEG2RAD;
    const b = bearingDeg * DEG2RAD;
    const north = [-Math.sin(phi) * Math.cos(lam), -Math.sin(phi) * Math.sin(lam), Math.cos(phi)];
    const east = [-Math.sin(lam), Math.cos(lam), 0];
    const cb = Math.cos(b);
    const sb = Math.sin(b);
    return [
      cb * north[0] + sb * east[0],
      cb * north[1] + sb * east[1],
      cb * north[2] + sb * east[2]
    ];
  }

  function sampleGreatCircleArc(p, t, s0, s1, steps = 96) {
    const coords = [];
    for (let i = 0; i <= steps; i++) {
      const s = s0 + ((s1 - s0) * i) / steps;
      const cs = Math.cos(s);
      const ss = Math.sin(s);
      const v = [
        cs * p[0] + ss * t[0],
        cs * p[1] + ss * t[1],
        cs * p[2] + ss * t[2]
      ];
      coords.push(vecToLonLat(v));
    }
    return { type: 'LineString', coordinates: coords };
  }

  function buildSplitGreatCircle(latDeg, lonDeg, bearingDeg, targetLat, targetLon) {
    const p = latLonToVec(latDeg, lonDeg);
    const t = tangentVectorAt(latDeg, lonDeg, bearingDeg);
    const k = latLonToVec(targetLat, targetLon);

    const kp = dot3(k, p);
    const kt = dot3(k, t);
    const sNearest = Math.atan2(kt, kp);

    const cs = Math.cos(sNearest);
    const ss = Math.sin(sNearest);
    const nearestVec = [
      cs * p[0] + ss * t[0],
      cs * p[1] + ss * t[1],
      cs * p[2] + ss * t[2]
    ];
    const nearestLonLat = vecToLonLat(nearestVec);
    const minDistRad = Math.acos(Math.max(-1, Math.min(1, dot3(nearestVec, k))));
    const minDistKm = minDistRad * EARTH_RADIUS_KM;

    const thickArc = sampleGreatCircleArc(p, t, 0, sNearest, 84);
    const lightArc =
      sNearest >= 0
        ? sampleGreatCircleArc(p, t, sNearest, 2 * Math.PI, 168)
        : sampleGreatCircleArc(p, t, sNearest, -2 * Math.PI, 168);

    return {
      thickArc,
      lightArc,
      nearestLonLat,
      minDistKm,
      sNearest
    };
  }

  function sphericalQibla(lat1, lon1, lat2, lon2) {
    const phi1 = lat1 * DEG2RAD;
    const phi2 = lat2 * DEG2RAD;
    const dLam = (lon2 - lon1) * DEG2RAD;
    const y = Math.sin(dLam) * Math.cos(phi2);
    const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLam);
    const bearing = (Math.atan2(y, x) * RAD2DEG + 360) % 360;

    const dPhi = (lat2 - lat1) * DEG2RAD;
    const a = Math.sin(dPhi / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLam / 2) ** 2;
    const c = 2 * Math.asin(Math.min(1, Math.sqrt(a)));
    const distKm = EARTH_RADIUS_KM * c;

    return { bearing, distKm };
  }

  function vincentyQibla(lat1, lon1, lat2, lon2) {
    const a = 6378137.0;
    const f = 1 / 298.257223563;
    const b = (1 - f) * a;
    const phi1 = lat1 * DEG2RAD;
    const phi2 = lat2 * DEG2RAD;
    const L = (lon2 - lon1) * DEG2RAD;
    const U1 = Math.atan((1 - f) * Math.tan(phi1));
    const U2 = Math.atan((1 - f) * Math.tan(phi2));
    const sinU1 = Math.sin(U1), cosU1 = Math.cos(U1);
    const sinU2 = Math.sin(U2), cosU2 = Math.cos(U2);
    let lam = L;
    let sinLam, cosLam, sinSigma, cosSigma, sigma, sinAlpha, cosSqAlpha, cos2SigmaM, C;
    for (let i = 0; i < 60; i++) {
      sinLam = Math.sin(lam);
      cosLam = Math.cos(lam);
      sinSigma = Math.hypot(cosU2 * sinLam, cosU1 * sinU2 - sinU1 * cosU2 * cosLam);
      if (sinSigma < 1e-12) return { bearing: 0, distKm: 0 };
      cosSigma = sinU1 * sinU2 + cosU1 * cosU2 * cosLam;
      sigma = Math.atan2(sinSigma, cosSigma);
      sinAlpha = (cosU1 * cosU2 * sinLam) / sinSigma;
      cosSqAlpha = 1 - sinAlpha * sinAlpha;
      cos2SigmaM = cosSqAlpha !== 0 ? cosSigma - (2 * sinU1 * sinU2) / cosSqAlpha : 0;
      C = (f / 16) * cosSqAlpha * (4 + f * (4 - 3 * cosSqAlpha));
      const lamPrev = lam;
      lam = L + (1 - C) * f * sinAlpha * (sigma + C * sinSigma * (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM)));
      if (Math.abs(lam - lamPrev) < 1e-11) break;
    }
    const bearing = (Math.atan2(cosU2 * Math.sin(lam), cosU1 * sinU2 - sinU1 * cosU2 * Math.cos(lam)) * RAD2DEG + 360) % 360;
    const uSq = (cosSqAlpha * (a * a - b * b)) / (b * b);
    const A = 1 + (uSq / 16384) * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
    const B = (uSq / 1024) * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
    const deltaSigma = B * sinSigma * (cos2SigmaM + (B / 4) * (cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM) - (B / 6) * cos2SigmaM * (-3 + 4 * sinSigma * sinSigma) * (-3 + 4 * cos2SigmaM * cos2SigmaM)));
    const distKm = (b * A * (sigma - deltaSigma)) / 1000.0;
    return { bearing, distKm };
  }

  // Jacobi eigenvalue solver for 3x3 symmetric matrix M; returns unit eigenvector of smallest eigenvalue
  function smallestEigenvector3x3(M) {
    const A = [
      [M[0][0], M[0][1], M[0][2]],
      [M[1][0], M[1][1], M[1][2]],
      [M[2][0], M[2][1], M[2][2]]
    ];
    const V = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1]
    ];
    for (let iter = 0; iter < 40; iter++) {
      // Find largest off-diagonal entry
      let p = 0, q = 1, maxVal = Math.abs(A[0][1]);
      if (Math.abs(A[0][2]) > maxVal) { p = 0; q = 2; maxVal = Math.abs(A[0][2]); }
      if (Math.abs(A[1][2]) > maxVal) { p = 1; q = 2; maxVal = Math.abs(A[1][2]); }
      if (maxVal < 1e-14) break;

      const diff = A[q][q] - A[p][p];
      const t = Math.abs(diff) < 1e-15 ? 1 : (2 * A[p][q]) / (diff + Math.sign(diff) * Math.hypot(diff, 2 * A[p][q]));
      const c = 1 / Math.hypot(1, t);
      const s = t * c;

      const app = A[p][p], aqq = A[q][q], apq = A[p][q];
      A[p][p] = c * c * app - 2 * s * c * apq + s * s * aqq;
      A[q][q] = s * s * app + 2 * s * c * apq + c * c * aqq;
      A[p][q] = 0;
      A[q][p] = 0;
      for (let r = 0; r < 3; r++) {
        if (r !== p && r !== q) {
          const arp = A[r][p], arq = A[r][q];
          A[r][p] = A[p][r] = c * arp - s * arq;
          A[r][q] = A[q][r] = s * arp + c * arq;
        }
        const vrp = V[r][p], vrq = V[r][q];
        V[r][p] = c * vrp - s * vrq;
        V[r][q] = s * vrp + c * vrq;
      }
    }
    let minIdx = 0;
    if (A[1][1] < A[minIdx][minIdx]) minIdx = 1;
    if (A[2][2] < A[minIdx][minIdx]) minIdx = 2;
    return normalize3([V[0][minIdx], V[1][minIdx], V[2][minIdx]]);
  }

  /**
   * Computes the exact point x on the unit sphere S^2 minimizing the sum of squared
   * spherical distances sum_i [arcsin(|x . n_i|)]^2 to the great circles of the given mosques.
   * items: Array of { lat, lon, bearing }
   */
  function computeLeastSquaresOptimalPoint(items, kaaba, petra) {
    if (!items || items.length < 2) return null;

    const normals = [];
    const forwardHints = [];
    for (const item of items) {
      const p = latLonToVec(item.lat, item.lon);
      const t = tangentVectorAt(item.lat, item.lon, item.bearing);
      const n = normalize3(cross3(p, t));
      normals.push(n);
      // Forward point 15 degrees (~1668 km) along mosque's bearing helps disambiguate antipodes
      const s = 15 * DEG2RAD;
      forwardHints.push(normalize3([
        Math.cos(s) * p[0] + Math.sin(s) * t[0],
        Math.cos(s) * p[1] + Math.sin(s) * t[1],
        Math.cos(s) * p[2] + Math.sin(s) * t[2]
      ]));
    }

    // Build M = sum(n_i * n_i^T)
    const M = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0]
    ];
    for (const n of normals) {
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          M[r][c] += n[r] * n[c];
        }
      }
    }

    // Initial analytical solution minimizing sum(sin^2(d_i))
    let x = smallestEigenvector3x3(M);

    // Choose hemisphere matching the forward direction of the selected mosques
    let forwardScore = 0;
    for (const fh of forwardHints) {
      forwardScore += dot3(x, fh);
    }
    if (forwardScore < 0) {
      x = [-x[0], -x[1], -x[2]];
    }

    // Exact spherical L2 objective: F(x) = sum_i [arcsin(x . n_i)]^2
    function objective(v) {
      let sum = 0;
      for (const n of normals) {
        const u = Math.max(-0.999999999, Math.min(0.999999999, dot3(v, n)));
        const d = Math.asin(u);
        sum += d * d;
      }
      return sum;
    }

    // Riemannian gradient descent with Armijo backtracking on S^2
    let fVal = objective(x);
    for (let iter = 0; iter < 80; iter++) {
      let gx = 0, gy = 0, gz = 0;
      for (const n of normals) {
        const u = Math.max(-0.999999999, Math.min(0.999999999, dot3(x, n)));
        const d = Math.asin(u);
        const coeff = (2 * d) / Math.sqrt(Math.max(1e-12, 1 - u * u));
        gx += coeff * n[0];
        gy += coeff * n[1];
        gz += coeff * n[2];
      }
      // Project gradient onto tangent space T_x S^2
      const gDotX = gx * x[0] + gy * x[1] + gz * x[2];
      const tx = gx - gDotX * x[0];
      const ty = gy - gDotX * x[1];
      const tz = gz - gDotX * x[2];
      const gNorm = Math.hypot(tx, ty, tz);
      if (gNorm < 1e-11) break;

      let step = 0.5 / normals.length;
      let accepted = false;
      for (let ls = 0; ls < 18; ls++) {
        const cand = normalize3([x[0] - step * tx, x[1] - step * ty, x[2] - step * tz]);
        const fCand = objective(cand);
        if (fCand < fVal - 1e-4 * step * gNorm * gNorm) {
          x = cand;
          fVal = fCand;
          accepted = true;
          break;
        }
        step *= 0.5;
      }
      if (!accepted) break;
    }

    const [lon, lat] = vecToLonLat(x);
    const sumSqKm2 = fVal * EARTH_RADIUS_KM * EARTH_RADIUS_KM;
    const rmsKm = Math.sqrt(sumSqKm2 / normals.length);
    const distMakkaKm = sphericalQibla(lat, lon, kaaba.lat, kaaba.lon).distKm;
    const distPetraKm = sphericalQibla(lat, lon, petra.lat, petra.lon).distKm;

    return {
      lat,
      lon,
      count: normals.length,
      rmsKm,
      sumSqKm2,
      distMakkaKm,
      distPetraKm
    };
  }

  function signedAngleError(measured, trueBearing) {
    return ((measured - trueBearing + 540) % 360) - 180;
  }

  function formatQuadrant(deg) {
    const d = ((deg % 360) + 360) % 360;
    if (d <= 90) return `N ${d.toFixed(2)}° E`;
    if (d <= 180) return `S ${(180 - d).toFixed(2)}° E`;
    if (d <= 270) return `S ${(d - 180).toFixed(2)}° W`;
    return `N ${(360 - d).toFixed(2)}° W`;
  }

  function formatCoords(lat, lon) {
    const latStr = `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? 'E' : 'W'}`;
    return `${latStr}, ${lonStr}`;
  }

  return {
    DEG2RAD,
    RAD2DEG,
    EARTH_RADIUS_KM,
    latLonToVec,
    vecToLonLat,
    buildSplitGreatCircle,
    sphericalQibla,
    vincentyQibla,
    computeLeastSquaresOptimalPoint,
    signedAngleError,
    formatQuadrant,
    formatCoords
  };
})();

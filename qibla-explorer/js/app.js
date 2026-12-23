// Historical Qibla Explorer — Interactive Map, 3D Globe, Petra Debate & L2 Optimal Point UI
(function () {
  'use strict';

  const {
    KAABA,
    PETRA,
    MOSQUES,
    PRESET_CITIES,
    GIBSON_PETRA_IDS,
    CONTEMP_SAME_ERA_IDS,
    PRESET_GROUPS
  } = window.QIBLA_DATA;

  const {
    DEG2RAD,
    buildSplitGreatCircle,
    sphericalQibla,
    vincentyQibla,
    computeLeastSquaresOptimalPoint,
    signedAngleError,
    formatQuadrant,
    formatCoords
  } = window.QIBLA_GEODESY;

  const MAX_ZOOM = 45.0;
  const MIN_ZOOM = 0.65;

  // =========================================================================
  // 1. APPLICATION STATE
  // =========================================================================
  const state = {
    projectionType: 'orthographic',
    mode: 'mosque', // mosque | petra | world
    selectedMosqueIds: ['madina'],
    focusedMosqueId: 'madina',
    neyrizReading: 'A',
    regionFilter: 'all',
    sourceFilter: 'all',
    evidenceFilter: 'all',
    searchFilter: '',
    customLocation: {
      name: 'Amman, Jordan',
      lat: 31.94972,
      lon: 35.93278,
      source: 'Verified preset city'
    },
    showGraticule: true,
    showAllMosques: true,
    showTrueQiblaGC: true,   // Optional green True Qibla great circles (auto-off in Petra Debate)
    showPetraLine: false,    // Optional rose arc to Petra in Petra Debate
    showOptimalPoint: true,  // Plot L2 least-squares optimal point when >= 2 mosques selected
    globeRotation: [-46, -24, 0],
    zoomFactor: 1.25,
    panOffset: [0, 0],
    worldFeatures: null,
    lastOptimalPoint: null,
    researchPoints: [],
    researchReferences: []
  };

  function getMosqueBearing(m) {
    if (!m) return null;
    if (m.id === 'neyriz') {
      return state.neyrizReading === 'A' ? m.readingA : m.readingB;
    }
    return m.measuredBearing;
  }

  function escapeText(value) {
    return String(value ?? '').replace(/[&<>]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[character]);
  }

  function renderSourceNotes(active) {
    const panel = document.getElementById('inspector-sources');
    panel.replaceChildren();
    const addLink = (parent, label, url) => {
      if (!/^https?:\/\//i.test(url ?? '')) return;
      const link = document.createElement('a');
      link.className = 'text-sky-300 underline underline-offset-2 mr-2';
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = label;
      parent.appendChild(link);
    };
    for (const entry of active.catalogueSources ?? []) {
      const item = document.createElement('div');
      if (entry.record) {
        const description = document.createElement('div');
        const fields = [entry.record, entry.date && `Catalogue date ${entry.date} CE`,
          entry.bearing === null ? 'Bearing not reported' : `Reported axis ${entry.bearing}°`,
          entry.rebuilt && entry.rebuilt.toLowerCase() !== 'never' && `Rebuild listed as ${entry.rebuilt}`,
          entry.interpretation && `Gibson’s classification: ${entry.interpretation}`];
        description.textContent = fields.filter(Boolean).join(' · ');
        item.appendChild(description);
        addLink(item, 'Site entry', entry.url);
        addLink(item, entry.record.startsWith('L') ? 'Later Gibson catalogue' : 'January 2021 workbook', entry.edition);
      }
      if (entry.note) {
        const note = document.createElement('p');
        note.className = 'text-amber-300';
        note.textContent = entry.note;
        item.appendChild(note);
        addLink(item, 'Phase or bearing reference', entry.auditSource);
      }
      panel.appendChild(item);
    }
    if (active.source && !(active.catalogueSources ?? []).some(entry => entry.url === active.source)) {
      addLink(panel, 'Observation source', active.source);
    }
    if (active.alternateOf) {
      const reference = MOSQUES.find(m => m.id === active.alternateOf);
      if (!reference) return;
      const note = document.createElement('p');
      note.textContent = `Related observation: ${reference.name}. Check that both readings refer to different prayer spaces before using both in a fit.`;
      panel.appendChild(note);
    }
  }

  function getFocusedEntity() {
    if (state.mode === 'petra' && state.researchPoints.length && state.researchReferences.length) {
      const reference = state.researchReferences[0];
      return {
        ...reference, isMosque: true, name: reference.region + ' regional direction', location: reference.name,
        status: 'Fitted reference', activeMeasuredBearing: reference.bearing,
        history: 'A direction fitted from the region’s working observations at the stated reference location.',
        auditNote: 'Angular RMS ' + reference.rms.toFixed(1) + '°. See the regional circles and input tables in Petra Debate.'
      };
    }
    if (state.mode === 'mosque' || state.mode === 'petra') {
      const m = MOSQUES.find(x => x.id === state.focusedMosqueId) || MOSQUES[0];
      return {
        isMosque: true,
        ...m,
        activeMeasuredBearing: getMosqueBearing(m)
      };
    }
    return {
      isMosque: false,
      id: 'custom',
      name: state.customLocation.name,
      location: state.customLocation.source || 'Selected World Location',
      lat: state.customLocation.lat,
      lon: state.customLocation.lon,
      phase: 'Custom Location',
      status: 'World Point',
      activeMeasuredBearing: null,
      history:
        'Full 360° great circle computed dynamically through this location and the Kaaba in Makka (21.4225° N, 39.8262° E).',
      auditNote:
        'Switch between the 3D Globe, Equirectangular, Mercator, Natural Earth, and Makka-Centered Azimuthal projections to compare how spherical great circles project onto flat maps.'
    };
  }

  function computeActiveOptimalPoint() {
    if (state.researchPoints.length) return null;
    if (state.mode !== 'mosque' && state.mode !== 'petra') return null;
    const validItems = state.selectedMosqueIds
      .map(id => MOSQUES.find(m => m.id === id))
      .filter(Boolean)
      .map(m => ({ lat: m.lat, lon: m.lon, bearing: getMosqueBearing(m) }))
      .filter(item => item.bearing !== null);
    if (validItems.length < 2) return null;
    return computeLeastSquaresOptimalPoint(validItems, KAABA, PETRA);
  }

  // =========================================================================
  // 2. D3 MAP & 3D GLOBE RENDERING ENGINE (UP TO 45x ZOOM + 50m COASTLINES)
  // =========================================================================
  const svg = d3.select('#map-svg');
  const containerEl = document.getElementById('map-container');
  const tooltipEl = document.getElementById('map-tooltip');

  let width = 800;
  let height = 600;
  let currentProjection = null;
  let currentPath = null;
  const graticule = d3.geoGraticule().step([15, 15]);
  const fineGraticule = d3.geoGraticule().step([5, 5]);

  const defs = svg.append('defs');
  const oceanGrad = defs
    .append('radialGradient')
    .attr('id', 'globe-ocean-grad')
    .attr('cx', '40%')
    .attr('cy', '35%')
    .attr('r', '65%');
  oceanGrad.append('stop').attr('offset', '0%').attr('stop-color', '#15294a');
  oceanGrad.append('stop').attr('offset', '70%').attr('stop-color', '#0b172e');
  oceanGrad.append('stop').attr('offset', '100%').attr('stop-color', '#060c1a');

  const gBase = svg.append('g').attr('class', 'layer-base');
  const gGraticule = svg.append('g').attr('class', 'layer-graticule');
  const gLand = svg.append('g').attr('class', 'layer-land');
  const gLightPaths = svg.append('g').attr('class', 'layer-light-paths');
  const gThickPaths = svg.append('g').attr('class', 'layer-thick-paths');
  const gMarkers = svg.append('g').attr('class', 'layer-markers');

  function createProjection() {
    const minDim = Math.min(width, height);
    let proj;
    if (state.projectionType === 'orthographic') {
      proj = d3
        .geoOrthographic()
        .scale(minDim * 0.43 * state.zoomFactor)
        .translate([width / 2, height / 2])
        .rotate(state.globeRotation)
        .clipAngle(90);
    } else if (state.projectionType === 'equirectangular') {
      proj = d3
        .geoEquirectangular()
        .scale((width / (2 * Math.PI)) * 0.96 * state.zoomFactor)
        .translate([width / 2 + state.panOffset[0], height / 2 + state.panOffset[1]]);
    } else if (state.projectionType === 'mercator') {
      proj = d3
        .geoMercator()
        .scale((width / (2 * Math.PI)) * 0.92 * state.zoomFactor)
        .translate([width / 2 + state.panOffset[0], height / 2 + 20 + state.panOffset[1]]);
    } else if (state.projectionType === 'naturalEarth') {
      proj = d3
        .geoNaturalEarth1()
        .scale((width / 5.4) * state.zoomFactor)
        .translate([width / 2 + state.panOffset[0], height / 2 + state.panOffset[1]]);
    } else {
      proj = d3
        .geoAzimuthalEquidistant()
        .rotate([-KAABA.lon, -KAABA.lat, 0])
        .scale(minDim * 0.145 * state.zoomFactor)
        .translate([width / 2 + state.panOffset[0], height / 2 + state.panOffset[1]])
        .clipAngle(179);
    }
    currentProjection = proj;
    currentPath = d3.geoPath(proj);
    return proj;
  }

  function isPointVisible(lon, lat) {
    if (state.projectionType !== 'orthographic') {
      const p = currentProjection([lon, lat]);
      return p && Number.isFinite(p[0]) && Number.isFinite(p[1]);
    }
    const center = [-state.globeRotation[0], -state.globeRotation[1]];
    const dist = d3.geoDistance([lon, lat], center);
    return dist < Math.PI / 2 - 0.01;
  }

  function drawEntityGreatCircles(entity, isPrimary) {
    const sph = sphericalQibla(entity.lat, entity.lon, KAABA.lat, KAABA.lon);

    // 1. OPTIONAL GREEN TRUE QIBLA GREAT CIRCLE (always drawn in World mode; optional in Mosque/Petra modes)
    const drawGreen = state.mode === 'world' || state.showTrueQiblaGC;
    if (drawGreen) {
      const trueGC = buildSplitGreatCircle(entity.lat, entity.lon, sph.bearing, KAABA.lat, KAABA.lon);

      gLightPaths
        .append('path')
        .datum(trueGC.lightArc)
        .attr('d', currentPath)
        .attr('fill', 'none')
        .attr('stroke', isPrimary ? 'rgba(16, 185, 129, 0.28)' : 'rgba(16, 185, 129, 0.16)')
        .attr('stroke-width', isPrimary ? 1.1 : 0.85);

      gThickPaths
        .append('path')
        .datum(trueGC.thickArc)
        .attr('d', currentPath)
        .attr('fill', 'none')
        .attr('stroke', isPrimary ? 'rgba(16, 185, 129, 0.28)' : 'rgba(16, 185, 129, 0.15)')
        .attr('stroke-width', isPrimary ? 6.0 : 4.0)
        .attr('stroke-linecap', 'round');

      gThickPaths
        .append('path')
        .datum(trueGC.thickArc)
        .attr('d', currentPath)
        .attr('fill', 'none')
        .attr('stroke', '#10b981')
        .attr('stroke-width', isPrimary ? 2.6 : 1.9)
        .attr('stroke-linecap', 'round');

      if (isPrimary) {
        gThickPaths
          .append('path')
          .datum(trueGC.thickArc)
          .attr('d', currentPath)
          .attr('fill', 'none')
          .attr('stroke', '#a7f3d0')
          .attr('stroke-width', 1.2)
          .attr('class', 'qibla-flow');
      }
    }

    // 2. HISTORICAL MOSQUE BEARING GREAT CIRCLE (Amber: thick to nearest pt to Makka, light for rest of 360°)
    if (entity.isMosque && entity.activeMeasuredBearing !== null) {
      const mosqueGC = buildSplitGreatCircle(entity.lat, entity.lon, entity.activeMeasuredBearing, KAABA.lat, KAABA.lon);

      gLightPaths
        .append('path')
        .datum(mosqueGC.lightArc)
        .attr('d', currentPath)
        .attr('fill', 'none')
        .attr('stroke', isPrimary ? 'rgba(245, 158, 11, 0.34)' : 'rgba(245, 158, 11, 0.22)')
        .attr('stroke-width', isPrimary ? 1.15 : 0.9);

      gThickPaths
        .append('path')
        .datum(mosqueGC.thickArc)
        .attr('d', currentPath)
        .attr('fill', 'none')
        .attr('stroke', isPrimary ? 'rgba(245, 158, 11, 0.26)' : 'rgba(245, 158, 11, 0.14)')
        .attr('stroke-width', isPrimary ? 5.8 : 3.8)
        .attr('stroke-linecap', 'round');

      gThickPaths
        .append('path')
        .datum(mosqueGC.thickArc)
        .attr('d', currentPath)
        .attr('fill', 'none')
        .attr('stroke', '#f59e0b')
        .attr('stroke-width', isPrimary ? 2.6 : 1.9)
        .attr('stroke-linecap', 'round');

      // Nearest-point dot & subtle perpendicular cross-track link to Makka (only when Green GC is on or single mosque)
      const nPt = mosqueGC.nearestLonLat;
      if (isPointVisible(nPt[0], nPt[1]) && (state.showTrueQiblaGC || isPrimary)) {
        if (state.showTrueQiblaGC) {
          const pInterp = d3.geoInterpolate([KAABA.lon, KAABA.lat], nPt);
          const crossCoords = [];
          for (let i = 0; i <= 24; i++) crossCoords.push(pInterp(i / 24));
          gThickPaths
            .append('path')
            .datum({ type: 'LineString', coordinates: crossCoords })
            .attr('d', currentPath)
            .attr('fill', 'none')
            .attr('stroke', isPrimary ? 'rgba(244, 63, 94, 0.65)' : 'rgba(244, 63, 94, 0.35)')
            .attr('stroke-width', isPrimary ? 1.2 : 0.9)
            .attr('stroke-dasharray', '3 3');
        }
        const ptXY = currentProjection(nPt);
        if (ptXY) {
          gThickPaths
            .append('circle')
            .attr('cx', ptXY[0])
            .attr('cy', ptXY[1])
            .attr('r', isPrimary ? 3.5 : 2.5)
            .attr('fill', '#f59e0b')
            .attr('stroke', '#070d19')
            .attr('stroke-width', 1.1);
        }
      }
    }

    // 3. Optional Petra Reference Arc in Petra Debate mode
    if (state.mode === 'petra' && state.showPetraLine) {
      const pInterp = d3.geoInterpolate([entity.lon, entity.lat], [PETRA.lon, PETRA.lat]);
      const pCoords = [];
      for (let i = 0; i <= 64; i++) pCoords.push(pInterp(i / 64));
      gThickPaths
        .append('path')
        .datum({ type: 'LineString', coordinates: pCoords })
        .attr('d', currentPath)
        .attr('fill', 'none')
        .attr('stroke', isPrimary ? 'rgba(244, 63, 94, 0.85)' : 'rgba(244, 63, 94, 0.42)')
        .attr('stroke-width', isPrimary ? 1.8 : 1.1)
        .attr('stroke-dasharray', '5 4');
    }
  }

  function renderMap() {
    const rect = containerEl.getBoundingClientRect();
    width = Math.max(300, rect.width);
    height = Math.max(320, rect.height);
    svg.attr('viewBox', `0 0 ${width} ${height}`);

    createProjection();

    // Update zoom indicator badge
    const zoomReadout = document.getElementById('zoom-readout');
    if (zoomReadout) zoomReadout.textContent = `${state.zoomFactor.toFixed(1)}×`;

    // 1. Sphere / Ocean Backdrop
    gBase.selectAll('*').remove();
    gBase
      .append('path')
      .datum({ type: 'Sphere' })
      .attr('d', currentPath)
      .attr('fill', state.projectionType === 'orthographic' ? 'url(#globe-ocean-grad)' : '#0b162c')
      .attr('stroke', state.projectionType === 'orthographic' ? '#334155' : '#1e293b')
      .attr('stroke-width', state.projectionType === 'orthographic' ? 1.5 : 1);

    // 2. Graticule (finer 5° grid automatically at high zoom > 4x)
    gGraticule.selectAll('*').remove();
    if (state.showGraticule) {
      const gridData = state.zoomFactor >= 4.0 ? fineGraticule() : graticule();
      gGraticule
        .append('path')
        .datum(gridData)
        .attr('d', currentPath)
        .attr('fill', 'none')
        .attr('stroke', 'rgba(148, 163, 184, 0.14)')
        .attr('stroke-width', 0.7);
    }

    // 3. Land & Country Borders
    gLand.selectAll('*').remove();
    if (state.worldFeatures) {
      gLand
        .selectAll('path.country')
        .data(state.worldFeatures.features)
        .enter()
        .append('path')
        .attr('class', 'country')
        .attr('d', currentPath)
        .attr('fill', '#17253f')
        .attr('stroke', '#334b75')
        .attr('stroke-width', state.zoomFactor >= 6 ? 0.9 : 0.55);
    }

    // 4. Great Circles
    gLightPaths.selectAll('*').remove();
    gThickPaths.selectAll('*').remove();

    if (state.mode === 'mosque' || state.mode === 'petra') {
      const selectedList = state.selectedMosqueIds
        .map(id => MOSQUES.find(m => m.id === id))
        .filter(Boolean);

      selectedList.forEach(m => {
        if (m.id === state.focusedMosqueId) return;
        drawEntityGreatCircles({ isMosque: true, ...m, activeMeasuredBearing: getMosqueBearing(m) }, false);
      });

      const focused = MOSQUES.find(m => m.id === state.focusedMosqueId) || selectedList[0];
      if (focused) {
        drawEntityGreatCircles({ isMosque: true, ...focused, activeMeasuredBearing: getMosqueBearing(focused) }, true);
      }
      if (state.researchPoints.length) {
        for (const row of state.researchReferences) {
          const circle = buildSplitGreatCircle(row.lat, row.lon, row.bearing, KAABA.lat, KAABA.lon);
          for (const coordinates of [circle.thickArc, circle.lightArc]) {
            gLightPaths.append('path').datum({ type: 'LineString', coordinates }).attr('d', currentPath)
              .attr('fill', 'none').attr('stroke', '#fbbf24').attr('stroke-width', 1.2).attr('opacity', 0.65)
              .append('title').text(row.region + ' fitted great circle');
          }
        }
      }
    } else {
      drawEntityGreatCircles(getFocusedEntity(), true);
    }

    // 5. Markers (Kaaba, Petra, L2 Optimal Point, Mosques, Custom Point)
    gMarkers.selectAll('*').remove();

    // Kaaba Marker
    if (isPointVisible(KAABA.lon, KAABA.lat)) {
      const kXY = currentProjection([KAABA.lon, KAABA.lat]);
      if (kXY) {
        const gK = gMarkers.append('g').attr('transform', `translate(${kXY[0]}, ${kXY[1]})`);
        gK.append('circle').attr('r', 11).attr('fill', 'rgba(251, 191, 36, 0.18)');
        gK.append('rect')
          .attr('x', -5)
          .attr('y', -5)
          .attr('width', 10)
          .attr('height', 10)
          .attr('transform', 'rotate(45)')
          .attr('fill', '#fbbf24')
          .attr('stroke', '#091224')
          .attr('stroke-width', 1.6);
        gK.append('text')
          .attr('x', 10)
          .attr('y', 4)
          .attr('fill', '#fde68a')
          .attr('font-size', '11px')
          .attr('font-weight', '700')
          .attr('paint-order', 'stroke')
          .attr('stroke', '#070d19')
          .attr('stroke-width', 3)
          .text('Makka (Kaaba)');
      }
    }

    // Petra Marker (shown in Petra Debate mode)
    if (state.mode === 'petra' && isPointVisible(PETRA.lon, PETRA.lat)) {
      const pXY = currentProjection([PETRA.lon, PETRA.lat]);
      if (pXY) {
        const gP = gMarkers.append('g').attr('transform', `translate(${pXY[0]}, ${pXY[1]})`);
        gP.append('circle').attr('r', 11).attr('fill', 'rgba(244, 63, 94, 0.24)');
        gP.append('rect')
          .attr('x', -5)
          .attr('y', -5)
          .attr('width', 10)
          .attr('height', 10)
          .attr('transform', 'rotate(45)')
          .attr('fill', '#f43f5e')
          .attr('stroke', '#ffe4e6')
          .attr('stroke-width', 1.4);
        gP.append('text')
          .attr('x', -10)
          .attr('y', 4)
          .attr('text-anchor', 'end')
          .attr('fill', '#fda4af')
          .attr('font-size', '11px')
          .attr('font-weight', '700')
          .attr('paint-order', 'stroke')
          .attr('stroke', '#070d19')
          .attr('stroke-width', 3)
          .text('Petra (Jordan)');
      }
    }

    // Least-Squares Optimal Point Marker (Violet Star/Target)
    const optPt = state.lastOptimalPoint;
    if (!state.researchPoints.length && optPt && state.showOptimalPoint && (state.mode === 'mosque' || state.mode === 'petra') && isPointVisible(optPt.lon, optPt.lat)) {
      const oXY = currentProjection([optPt.lon, optPt.lat]);
      if (oXY) {
        const gO = gMarkers.append('g').attr('transform', `translate(${oXY[0]}, ${oXY[1]})`);
        gO.append('circle').attr('r', 14).attr('fill', 'rgba(192, 132, 252, 0.24)');
        gO.append('circle').attr('r', 8).attr('fill', 'none').attr('stroke', '#d8b4fe').attr('stroke-width', 1.6);
        gO.append('line').attr('x1', -11).attr('y1', 0).attr('x2', 11).attr('y2', 0).attr('stroke', '#e9d5ff').attr('stroke-width', 1.4);
        gO.append('line').attr('x1', 0).attr('y1', -11).attr('x2', 0).attr('y2', 11).attr('stroke', '#e9d5ff').attr('stroke-width', 1.4);
        gO.append('circle').attr('r', 3.5).attr('fill', '#c084fc').attr('stroke', '#070d19').attr('stroke-width', 1.2);
        gO.append('text')
          .attr('x', 13)
          .attr('y', -8)
          .attr('fill', '#e9d5ff')
          .attr('font-size', '11px')
          .attr('font-weight', '700')
          .attr('paint-order', 'stroke')
          .attr('stroke', '#070d19')
          .attr('stroke-width', 3)
          .text(`L2 Optimal Pt (${optPt.count})`);
      }
    }

    // Historical Mosque Markers
    const mosquesToDraw = state.showAllMosques
      ? MOSQUES
      : state.mode === 'mosque' || state.mode === 'petra'
      ? state.selectedMosqueIds.map(id => MOSQUES.find(m => m.id === id)).filter(Boolean)
      : [];

    const showAllLabelsAtHighZoom = state.zoomFactor >= 7.5;

    mosquesToDraw.forEach(m => {
      if (!m || !isPointVisible(m.lon, m.lat)) return;
      const xy = currentProjection([m.lon, m.lat]);
      if (!xy) return;

      const isSelected = (state.mode === 'mosque' || state.mode === 'petra') && state.selectedMosqueIds.includes(m.id);
      const isFocused = (state.mode === 'mosque' || state.mode === 'petra') && state.focusedMosqueId === m.id;
      const mSph = sphericalQibla(m.lat, m.lon, KAABA.lat, KAABA.lon);
      const mBearing = getMosqueBearing(m);
      const mErr = mBearing !== null ? signedAngleError(mBearing, mSph.bearing) : null;

      const gM = gMarkers
        .append('g')
        .attr('class', 'mosque-pin')
        .attr('transform', `translate(${xy[0]}, ${xy[1]})`);

      if (isFocused) {
        gM.append('circle').attr('r', 11).attr('fill', 'rgba(16, 185, 129, 0.25)');
      } else if (isSelected) {
        gM.append('circle').attr('r', 8.5).attr('fill', 'rgba(245, 158, 11, 0.22)');
      }

      gM.append('circle')
        .attr('r', isFocused ? 5.4 : isSelected ? 4.4 : state.zoomFactor >= 6 ? 3.8 : 3.2)
        .attr('fill', isFocused ? '#10b981' : isSelected ? '#34d399' : m.status === 'Excluded' ? '#64748b' : '#f59e0b')
        .attr('stroke', '#070d19')
        .attr('stroke-width', isSelected ? 1.5 : 1.0);

      if (isSelected || (showAllLabelsAtHighZoom && !m.alternateOf)) {
        gM.append('text')
          .attr('x', m.labelDx !== undefined ? m.labelDx : 8)
          .attr('y', m.labelDy !== undefined ? m.labelDy : -5)
          .attr('text-anchor', m.labelAnchor || 'start')
          .attr('fill', isFocused ? '#ffffff' : isSelected ? '#e2e8f0' : '#94a3b8')
          .attr('font-size', isFocused ? '11.5px' : isSelected ? '10.5px' : '9.5px')
          .attr('font-weight', isFocused ? '700' : isSelected ? '600' : '500')
          .attr('paint-order', 'stroke')
          .attr('stroke', '#070d19')
          .attr('stroke-width', 3)
          .text(m.shortName);
      }

      gM.on('mouseenter', function (event) {
        const errTxt = mErr !== null ? `${mErr >= 0 ? '+' : ''}${mErr.toFixed(2)}°` : 'Unmeasurable';
        tooltipEl.innerHTML = `
          <div class="font-semibold text-white">${escapeText(m.name)}</div>
          <div class="text-[11px] text-slate-400">${escapeText(m.location)} · ${escapeText(m.phase)}</div>
          <div class="mt-1 font-mono-num text-[11px] text-emerald-400">True Qibla: ${mSph.bearing.toFixed(2)}°</div>
          <div class="font-mono-num text-[11px] text-amber-400">Mosque Error: ${errTxt}</div>
          <div class="text-[10px] text-slate-500 mt-0.5">Click to focus · Shift+Click to add/remove</div>
        `;
        tooltipEl.classList.remove('hidden');
        positionTooltip(event);
      })
        .on('mousemove', positionTooltip)
        .on('mouseleave', () => tooltipEl.classList.add('hidden'))
        .on('click', function (event) {
          event.stopPropagation();
          if (event.shiftKey) {
            toggleMosqueSelection(m.id, state.mode === 'petra');
          } else {
            selectSingleOrFocusMosque(m.id, true);
          }
        });
    });

    if (state.mode === 'petra' && state.showOptimalPoint) {
      const colors = ['#5eead4', '#c4b5fd', '#fda4af', '#fde68a'];
      const plotted = [];
      state.researchPoints.forEach((point, index) => {
        if (!isPointVisible(point.lon, point.lat)) return;
        const xy = currentProjection([point.lon, point.lat]);
        if (!xy) return;
        const nearby = plotted.filter(other => Math.hypot(other[0] - xy[0], other[1] - xy[1]) < 28).length;
        plotted.push(xy);
        const g = gMarkers.append('g').attr('transform', `translate(${xy[0]}, ${xy[1]})`)
          .attr('class', 'research-fit-marker');
        g.append('title').text(`${point.name} · ${formatCoords(point.lat, point.lon)} · ${point.petra.toFixed(1)} km to Petra`);
        g.append('circle').attr('r', 5).attr('fill', colors[index]).attr('stroke', '#070d19').attr('stroke-width', 1.5);
        g.append('text').attr('x', 9).attr('y', -7 - 13 * nearby)
          .attr('fill', colors[index]).attr('font-size', '12px').attr('font-weight', '700')
          .attr('paint-order', 'stroke').attr('stroke', '#070d19').attr('stroke-width', 3).text(point.name);
      });
    }

    // Custom World Location Pin
    if (state.mode === 'world') {
      const active = getFocusedEntity();
      if (isPointVisible(active.lon, active.lat)) {
        const cXY = currentProjection([active.lon, active.lat]);
        if (cXY) {
          const gC = gMarkers.append('g').attr('transform', `translate(${cXY[0]}, ${cXY[1]})`);
          gC.append('circle').attr('r', 12).attr('fill', 'rgba(56, 189, 248, 0.25)');
          gC.append('circle').attr('r', 6).attr('fill', '#38bdf8').attr('stroke', '#070d19').attr('stroke-width', 1.8);
          gC.append('text')
            .attr('x', 10)
            .attr('y', -6)
            .attr('fill', '#e0f2fe')
            .attr('font-size', '11.5px')
            .attr('font-weight', '700')
            .attr('paint-order', 'stroke')
            .attr('stroke', '#070d19')
            .attr('stroke-width', 3)
            .text(active.name);
        }
      }
    }
  }

  function positionTooltip(event) {
    const rect = containerEl.getBoundingClientRect();
    const x = event.clientX - rect.left + 12;
    const y = event.clientY - rect.top - 12;
    tooltipEl.style.left = `${Math.min(rect.width - 265, Math.max(8, x))}px`;
    tooltipEl.style.top = `${Math.min(rect.height - 105, Math.max(8, y))}px`;
  }

  function centerMapOn(lon, lat, targetZoom, animate = true) {
    const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom));
    if (state.projectionType === 'orthographic') {
      const targetRot = [-lon, -Math.max(-75, Math.min(75, lat)), 0];
      if (!animate) {
        state.globeRotation = targetRot;
        state.zoomFactor = z;
        renderMap();
        return;
      }
      const rotInterp = d3.interpolate(state.globeRotation, targetRot);
      const zoomInterp = d3.interpolate(state.zoomFactor, z);
      d3.transition()
        .duration(600)
        .ease(d3.easeCubicOut)
        .tween('centerGlobe', () => t => {
          state.globeRotation = rotInterp(t);
          state.zoomFactor = zoomInterp(t);
          renderMap();
        });
    } else {
      state.zoomFactor = z;
      state.panOffset = [0, 0];
      createProjection();
      const pt = currentProjection([lon, lat]);
      if (pt && Number.isFinite(pt[0]) && Number.isFinite(pt[1])) {
        state.panOffset = [width / 2 - pt[0], height / 2 - pt[1]];
      }
      renderMap();
    }
  }

  function focusActivePath(animate = true) {
    const active = getFocusedEntity();
    const mid = d3.geoInterpolate([active.lon, active.lat], [KAABA.lon, KAABA.lat])(0.45);
    const sph = sphericalQibla(active.lat, active.lon, KAABA.lat, KAABA.lon);
    const multiCount = state.mode === 'mosque' || state.mode === 'petra' ? state.selectedMosqueIds.length : 1;

    if (state.projectionType === 'orthographic') {
      const targetZoom =
        multiCount > 2 ? 1.15 : sph.distKm < 1200 ? 1.45 : sph.distKm < 3500 ? 1.25 : sph.distKm < 7000 ? 1.08 : 0.96;
      centerMapOn(mid[0], mid[1], targetZoom, animate);
    } else if (state.projectionType === 'azimuthal') {
      state.panOffset = [0, 0];
      state.zoomFactor = multiCount > 2 ? 1.25 : sph.distKm < 1500 ? 2.4 : sph.distKm < 4500 ? 1.5 : 1.0;
      renderMap();
    } else {
      const targetZoom = multiCount > 2 ? 1.3 : sph.distKm < 2500 ? 2.2 : sph.distKm < 6000 ? 1.4 : 1.0;
      centerMapOn(mid[0], mid[1], targetZoom, false);
    }
  }

  // =========================================================================
  // 3. DRAG, WHEEL ZOOM (UP TO 45x) & CLICK-ANYWHERE HANDLERS
  // =========================================================================
  let dragStart = null;
  let dragMoved = false;

  const dragBehavior = d3
    .drag()
    .on('start', function (event) {
      dragStart = [event.x, event.y];
      dragMoved = false;
    })
    .on('drag', function (event) {
      const dx = event.dx;
      const dy = event.dy;
      if (Math.hypot(event.x - dragStart[0], event.y - dragStart[1]) > 4) {
        dragMoved = true;
      }
      if (state.projectionType === 'orthographic') {
        const sensitivity = 0.35 / Math.max(0.6, state.zoomFactor);
        state.globeRotation = [
          state.globeRotation[0] + dx * sensitivity,
          Math.max(-85, Math.min(85, state.globeRotation[1] - dy * sensitivity)),
          0
        ];
      } else {
        state.panOffset = [state.panOffset[0] + dx, state.panOffset[1] + dy];
      }
      renderMap();
    });

  svg.call(dragBehavior);

  svg.on('wheel', function (event) {
    event.preventDefault();
    const factor = event.deltaY < 0 ? 1.22 : 1 / 1.22;
    const oldZoom = state.zoomFactor;
    const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, oldZoom * factor));
    if (state.projectionType !== 'orthographic') {
      // Zoom smoothly toward cursor position on 2D maps
      const [mx, my] = d3.pointer(event, this);
      const ratio = newZoom / oldZoom;
      const cx = width / 2;
      const cy = height / 2 + (state.projectionType === 'mercator' ? 20 : 0);
      state.panOffset = [
        (state.panOffset[0] + cx - mx) * ratio + mx - cx,
        (state.panOffset[1] + cy - my) * ratio + my - cy
      ];
    }
    state.zoomFactor = newZoom;
    renderMap();
  });

  svg.on('click', function (event) {
    if (dragMoved || !currentProjection || !currentProjection.invert) return;
    const [mx, my] = d3.pointer(event, this);
    const coords = currentProjection.invert([mx, my]);
    if (!coords || !Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) return;
    const [lon, lat] = coords;
    if (Math.abs(lat) > 89.9 || Math.abs(lon) > 180) return;

    if (state.projectionType === 'orthographic') {
      const center = [width / 2, height / 2];
      const r = currentProjection.scale();
      if (Math.hypot(mx - center[0], my - center[1]) > r) return;
    }

    setCustomLocation(
      `Custom Point (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
      lat,
      lon,
      'Clicked on map / globe',
      false
    );
  });

  // =========================================================================
  // 4. COMPASS ROSE SVG & INSPECTOR UI RENDERING
  // =========================================================================
  function renderCompassRose(trueQibla, measuredBearing) {
    const cSvg = d3.select('#compass-svg');
    cSvg.selectAll('*').remove();

    const cx = 75, cy = 75, r = 56;
    cSvg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', r + 8).attr('fill', '#070d19').attr('stroke', '#1e293b').attr('stroke-width', 1.5);
    cSvg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', r).attr('fill', '#0b1426').attr('stroke', '#334155').attr('stroke-width', 1);
    cSvg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', r * 0.55).attr('fill', 'none').attr('stroke', '#1e293b').attr('stroke-dasharray', '2 2');

    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg - 90) * DEG2RAD;
      const isMajor = deg % 90 === 0;
      const isMed = deg % 45 === 0;
      const len = isMajor ? 7 : isMed ? 5 : 3;
      cSvg
        .append('line')
        .attr('x1', cx + (r - len) * Math.cos(rad))
        .attr('y1', cy + (r - len) * Math.sin(rad))
        .attr('x2', cx + r * Math.cos(rad))
        .attr('y2', cy + r * Math.sin(rad))
        .attr('stroke', isMajor ? '#94a3b8' : '#475569')
        .attr('stroke-width', isMajor ? 1.5 : 0.8);
    }

    [
      { t: 'N', x: cx, y: cy - r - 11, fill: '#f8fafc' },
      { t: 'E', x: cx + r + 12, y: cy + 3.5, fill: '#94a3b8' },
      { t: 'S', x: cx, y: cy + r + 16, fill: '#94a3b8' },
      { t: 'W', x: cx - r - 13, y: cy + 3.5, fill: '#94a3b8' }
    ].forEach(c => {
      cSvg.append('text').attr('x', c.x).attr('y', c.y).attr('text-anchor', 'middle').attr('fill', c.fill).attr('font-size', '10px').attr('font-weight', '700').text(c.t);
    });

    if (measuredBearing !== null) {
      const err = signedAngleError(measuredBearing, trueQibla);
      const startAngle = trueQibla * DEG2RAD;
      const endAngle = (trueQibla + err) * DEG2RAD;
      const arcGen = d3
        .arc()
        .innerRadius(0)
        .outerRadius(r - 4)
        .startAngle(Math.min(startAngle, endAngle))
        .endAngle(Math.max(startAngle, endAngle));

      cSvg
        .append('path')
        .attr('d', arcGen())
        .attr('transform', `translate(${cx}, ${cy})`)
        .attr('fill', 'rgba(244, 63, 94, 0.24)')
        .attr('stroke', 'rgba(244, 63, 94, 0.55)')
        .attr('stroke-width', 0.8);
    }

    function drawVector(deg, color, dashed, radius) {
      const rad = (deg - 90) * DEG2RAD;
      const x2 = cx + radius * Math.cos(rad);
      const y2 = cy + radius * Math.sin(rad);
      cSvg
        .append('line')
        .attr('x1', cx)
        .attr('y1', cy)
        .attr('x2', x2)
        .attr('y2', y2)
        .attr('stroke', color)
        .attr('stroke-width', 2.4)
        .attr('stroke-linecap', 'round')
        .attr('stroke-dasharray', dashed ? '4 3' : null);

      cSvg.append('circle').attr('cx', x2).attr('cy', y2).attr('r', 3.5).attr('fill', color).attr('stroke', '#070d19').attr('stroke-width', 1);
    }

    if (measuredBearing !== null) drawVector(measuredBearing, '#f59e0b', true, r - 6);
    drawVector(trueQibla, '#10b981', false, r - 4);
    cSvg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 3.5).attr('fill', '#e2e8f0').attr('stroke', '#070d19').attr('stroke-width', 1.2);
  }

  function updateInspector() {
    state.lastOptimalPoint = computeActiveOptimalPoint();

    const active = getFocusedEntity();
    const sph = sphericalQibla(active.lat, active.lon, KAABA.lat, KAABA.lon);
    const wgs = vincentyQibla(active.lat, active.lon, KAABA.lat, KAABA.lon);

    // Sync Green GC checkbox & toolbar button
    const greenCb = document.getElementById('toggle-green-gc');
    if (greenCb) greenCb.checked = state.showTrueQiblaGC;

    // Top-left map overlay
    document.getElementById('overlay-title').textContent = active.name;
    document.getElementById('overlay-dot').className = `w-2.5 h-2.5 rounded-full shrink-0 ${
      active.isMosque ? 'bg-emerald-400' : 'bg-sky-400'
    }`;

    const multiBadge = document.getElementById('overlay-multi-badge');
    if ((state.mode === 'mosque' || state.mode === 'petra') && state.selectedMosqueIds.length > 1) {
      multiBadge.textContent = `${state.selectedMosqueIds.length} plotted`;
      multiBadge.classList.remove('hidden');
    } else {
      multiBadge.classList.add('hidden');
    }

    let errSummary = '';
    if (active.isMosque && active.activeMeasuredBearing !== null) {
      const err = signedAngleError(active.activeMeasuredBearing, sph.bearing);
      errSummary = ` · Error ${err >= 0 ? '+' : ''}${err.toFixed(2)}°`;
    } else if (active.isMosque) {
      errSummary = ' · Excluded (Unmeasurable)';
    } else {
      errSummary = ` · Dist ${sph.distKm.toFixed(0)} km`;
    }
    document.getElementById('overlay-subtitle').textContent = `${formatCoords(active.lat, active.lon)} · True Qibla ${sph.bearing.toFixed(2)}°${errSummary}`;

    // Active count pill
    const countPill = document.getElementById('active-count-pill');
    if (state.mode === 'mosque' || state.mode === 'petra') {
      const n = state.selectedMosqueIds.length;
      countPill.textContent = state.researchPoints.length && state.researchReferences.length
        ? `${state.researchReferences.length} regional directions plotted`
        : `${n} mosque${n === 1 ? '' : 's'} plotted`;
    } else {
      countPill.textContent = 'Custom world location plotted';
    }

    // Least-Squares Optimal Point Card
    const optCard = document.getElementById('optimal-point-card');
    const optPt = state.lastOptimalPoint;
    if ((state.mode === 'mosque' || state.mode === 'petra') && optPt) {
      optCard.classList.remove('hidden');
      document.getElementById('opt-coords').textContent = formatCoords(optPt.lat, optPt.lon);
      document.getElementById('opt-rms').textContent = `RMS to ${optPt.count} GCs: ${optPt.rmsKm.toFixed(1)} km`;
      document.getElementById('opt-dist-makka').textContent = `${optPt.distMakkaKm.toFixed(1)} km`;
      document.getElementById('opt-dist-petra').textContent = `${optPt.distPetraKm.toFixed(1)} km`;
    } else {
      optCard.classList.add('hidden');
    }

    // Inspector header & badge
    document.getElementById('inspector-name').textContent = active.name;
    const badgeEl = document.getElementById('inspector-badge');
    badgeEl.textContent = active.evidence || active.status;
    const badgeStyles = {
      Measured: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      'Satellite estimate': 'bg-sky-500/15 text-sky-300 border-sky-500/30',
      'Dual-Reading': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      'Plan-Only': 'bg-violet-500/15 text-violet-300 border-violet-500/30',
      Excluded: 'bg-slate-700/40 text-slate-300 border-slate-600',
      'Modern Ref.': 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
      'World Point': 'bg-sky-500/15 text-sky-300 border-sky-500/30'
    };
    badgeEl.className = `px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${active.evidence ? badgeStyles['Dual-Reading'] : badgeStyles[active.status] || badgeStyles['World Point']}`;

    // Metrics
    document.getElementById('metric-true-qibla').textContent = `${sph.bearing.toFixed(2)}°`;
    document.getElementById('metric-quadrant').textContent = `${formatQuadrant(sph.bearing)} (WGS84: ${wgs.bearing.toFixed(2)}°)`;

    const errEl = document.getElementById('metric-mosque-err');
    const missEl = document.getElementById('metric-lateral-miss');
    if (active.isMosque && active.activeMeasuredBearing !== null) {
      const err = signedAngleError(active.activeMeasuredBearing, sph.bearing);
      const dirLabel = err >= 0 ? 'CW' : 'CCW';
      const mosqueGC = buildSplitGreatCircle(active.lat, active.lon, active.activeMeasuredBearing, KAABA.lat, KAABA.lon);
      errEl.textContent = `${active.activeMeasuredBearing.toFixed(1)}° (${err >= 0 ? '+' : ''}${err.toFixed(2)}° ${dirLabel})`;
      errEl.className = 'text-sm font-bold text-amber-400 font-mono-num';
      missEl.textContent = `Closest GC approach to Makka: ${mosqueGC.minDistKm.toFixed(1)} km`;
    } else if (active.isMosque) {
      errEl.textContent = 'No usable bearing';
      errEl.className = 'text-sm font-bold text-slate-400 font-mono-num';
      missEl.textContent = active.status === 'Context record' ? 'Site or architectural context' : 'See the site’s evidence notes';
    } else {
      errEl.textContent = 'N/A (World Location)';
      errEl.className = 'text-sm font-bold text-slate-400 font-mono-num';
      missEl.textContent = 'Compare with any historical mosque';
    }

    const miles = sph.distKm * 0.621371;
    document.getElementById('metric-distance').textContent = `${sph.distKm.toFixed(1)} km (${miles.toFixed(0)} mi)`;
    document.getElementById('metric-coords').textContent = formatCoords(active.lat, active.lon);

    document.getElementById('inspector-phase').textContent = active.phase;
    document.getElementById('inspector-history').textContent = active.history;
    document.getElementById('inspector-audit').textContent = active.auditNote;
    renderSourceNotes(active);

    // Neyriz toggle
    const neyrizBox = document.getElementById('neyriz-toggle-box');
    if ((state.mode === 'mosque' || state.mode === 'petra') && state.focusedMosqueId === 'neyriz') {
      neyrizBox.classList.remove('hidden');
      const btnA = document.getElementById('btn-neyriz-a');
      const btnB = document.getElementById('btn-neyriz-b');
      btnA.className =
        state.neyrizReading === 'A'
          ? 'px-2 py-1.5 rounded text-[11px] font-medium border transition bg-amber-500/20 border-amber-400 text-amber-200'
          : 'px-2 py-1.5 rounded text-[11px] font-medium border transition bg-slate-900 border-slate-700 text-slate-300 hover:text-white';
      btnB.className =
        state.neyrizReading === 'B'
          ? 'px-2 py-1.5 rounded text-[11px] font-medium border transition bg-amber-500/20 border-amber-400 text-amber-200'
          : 'px-2 py-1.5 rounded text-[11px] font-medium border transition bg-slate-900 border-slate-700 text-slate-300 hover:text-white';
    } else {
      neyrizBox.classList.add('hidden');
    }

    // Petra telemetry & legend toggle
    const petraCard = document.getElementById('metric-petra-card');
    const legendPetra = document.getElementById('legend-petra');
    if (state.mode === 'petra') {
      legendPetra.classList.remove('hidden');
      petraCard.classList.remove('hidden');
      const petraSph = sphericalQibla(active.lat, active.lon, PETRA.lat, PETRA.lon);
      if (active.activeMeasuredBearing !== null) {
        const pErr = signedAngleError(active.activeMeasuredBearing, petraSph.bearing);
        document.getElementById('metric-petra-val').textContent = `${petraSph.bearing.toFixed(2)}° (Diff: ${pErr >= 0 ? '+' : ''}${pErr.toFixed(2)}°)`;
      } else {
        document.getElementById('metric-petra-val').textContent = `${petraSph.bearing.toFixed(2)}°`;
      }
      document.getElementById('metric-petra-sub').textContent = `Dist to Petra: ${petraSph.distKm.toFixed(0)} km`;
    } else {
      legendPetra.classList.add('hidden');
      petraCard.classList.add('hidden');
    }

    renderCompassRose(sph.bearing, active.activeMeasuredBearing);
    renderMosqueList();
    renderPetraLists();
    renderComparisonStrip();
  }

  // =========================================================================
  // 5. LISTS, PETRA DEBATE SUBLISTS, COMPARISON STRIP & CITY SEARCH
  // =========================================================================
  function populateRegionFilter() {
    const selectEl = document.getElementById('region-filter');
    const counts = {};
    MOSQUES.forEach(m => {
      counts[m.region] = (counts[m.region] || 0) + 1;
    });
    selectEl.innerHTML = `<option value="all">All Regions (${MOSQUES.length})</option>`;
    Object.keys(counts).sort().forEach(r => {
      const opt = document.createElement('option');
      opt.value = r;
      opt.textContent = `${r} (${counts[r]})`;
      selectEl.appendChild(opt);
    });
  }

  function renderMosqueList() {
    const listEl = document.getElementById('mosque-list');
    const q = state.searchFilter.trim().toLowerCase();
    const recordSearch = /^(?:l\d+\.\d+|g\d+)$/.test(q);
    const filtered = MOSQUES.filter(m => {
      if (state.regionFilter !== 'all' && m.region !== state.regionFilter) return false;
      if (state.sourceFilter === 'gibson' && !m.gibsonCatalogue) return false;
      if (state.sourceFilter === 'other' && m.gibsonCatalogue) return false;
      if (state.evidenceFilter === 'flagged' && !m.evidence) return false;
      if (state.evidenceFilter === 'bearing' && getMosqueBearing(m) === null) return false;
      if (state.evidenceFilter === 'unknown' && getMosqueBearing(m) !== null) return false;
      if (recordSearch) return m.catalogueSources.some(source => source.record?.toLowerCase() === q) || m.id.toLowerCase() === q;
      if (q && !`${m.name} ${m.location} ${m.region} ${m.phase} ${m.id} ${m.evidence}`.toLowerCase().includes(q)) return false;
      return true;
    });

    document.getElementById('filtered-count').textContent = `${filtered.length} shown`;
    listEl.innerHTML = '';

    filtered.forEach(m => {
      const sph = sphericalQibla(m.lat, m.lon, KAABA.lat, KAABA.lon);
      const measured = getMosqueBearing(m);
      const err = measured !== null ? signedAngleError(measured, sph.bearing) : null;
      const isChecked = (state.mode === 'mosque' || state.mode === 'petra') && state.selectedMosqueIds.includes(m.id);
      const isFocused = (state.mode === 'mosque' || state.mode === 'petra') && state.focusedMosqueId === m.id;

      const row = document.createElement('div');
      row.className = `w-full px-2 py-1.5 rounded-lg border transition flex items-center gap-2 ${
        isFocused
          ? 'bg-emerald-500/15 border-emerald-500/55 text-white'
          : isChecked
          ? 'bg-amber-500/10 border-amber-500/40 text-slate-100'
          : 'bg-slate-950/60 border-slate-800/90 text-slate-300 hover:bg-slate-800/70'
      }`;

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = isChecked;
      cb.className = 'w-3.5 h-3.5 accent-emerald-500 rounded cursor-pointer shrink-0';
      cb.addEventListener('change', e => {
        e.stopPropagation();
        toggleMosqueSelection(m.id, false);
      });

      const infoBtn = document.createElement('button');
      infoBtn.type = 'button';
      infoBtn.className = 'flex-1 min-w-0 text-left flex items-center justify-between gap-2';
      infoBtn.innerHTML = `
        <div class="min-w-0">
          <div class="text-xs font-semibold truncate">${escapeText(m.name)}</div>
          <div class="text-[10px] text-slate-400 truncate">${escapeText(m.location)} · ${escapeText(m.phase)}</div>
        </div>
        <div class="text-right shrink-0">
          <div class="font-mono-num text-[11px] font-semibold ${
            err === null ? 'text-slate-500' : Math.abs(err) < 5 ? 'text-emerald-400' : 'text-amber-400'
          }">${err === null ? '—' : `${err >= 0 ? '+' : ''}${err.toFixed(1)}°`}</div>
          <div class="text-[9px] ${m.evidence ? 'text-amber-300' : 'text-slate-500'}">${escapeText(m.evidence || m.status)}</div>
        </div>
      `;
      infoBtn.addEventListener('click', () => selectSingleOrFocusMosque(m.id, true));

      row.appendChild(cb);
      row.appendChild(infoBtn);
      listEl.appendChild(row);
    });
  }

  function renderPetraLists() {
    const gibsonEl = document.getElementById('petra-gibson-list');
    const contempEl = document.getElementById('petra-contemp-list');
    if (!gibsonEl || !contempEl) return;

    function buildRow(m, accent) {
      const sphM = sphericalQibla(m.lat, m.lon, KAABA.lat, KAABA.lon);
      const sphP = sphericalQibla(m.lat, m.lon, PETRA.lat, PETRA.lon);
      const measured = getMosqueBearing(m);
      const errM = measured !== null ? signedAngleError(measured, sphM.bearing) : null;
      const errP = measured !== null ? signedAngleError(measured, sphP.bearing) : null;
      const isChecked = state.selectedMosqueIds.includes(m.id);
      const isFocused = state.focusedMosqueId === m.id;

      const row = document.createElement('div');
      row.className = `w-full px-2 py-1.5 rounded-lg border transition flex items-center gap-2 ${
        isFocused
          ? 'bg-rose-500/15 border-rose-400/60 text-white'
          : isChecked
          ? 'bg-slate-800/90 border-slate-600 text-slate-100'
          : 'bg-slate-950/60 border-slate-800/90 text-slate-300 hover:bg-slate-800/70'
      }`;

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = isChecked;
      cb.className = `w-3.5 h-3.5 ${accent === 'rose' ? 'accent-rose-500' : 'accent-emerald-500'} rounded cursor-pointer shrink-0`;
      cb.addEventListener('change', e => {
        e.stopPropagation();
        toggleMosqueSelection(m.id, true);
      });

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'flex-1 min-w-0 text-left flex items-center justify-between gap-1.5';
      btn.innerHTML = `
        <div class="min-w-0">
          <div class="text-[11px] font-semibold truncate">${m.shortName} <span class="font-normal text-slate-400">(${m.phase.split(' ')[0]})</span></div>
          <div class="text-[10px] text-slate-400 truncate">${m.location}</div>
        </div>
        <div class="text-right shrink-0 font-mono-num text-[10px] leading-tight">
          <div class="text-emerald-400">M:${errM === null ? '—' : (errM >= 0 ? '+' : '') + errM.toFixed(1) + '°'}</div>
          <div class="text-rose-300">P:${errP === null ? '—' : (errP >= 0 ? '+' : '') + errP.toFixed(1) + '°'}</div>
        </div>
      `;
      btn.addEventListener('click', () => {
        state.mode = 'petra';
        if (!state.selectedMosqueIds.includes(m.id)) {
          state.selectedMosqueIds.push(m.id);
        }
        state.focusedMosqueId = m.id;
        updateInspector();
        renderMap();
      });

      row.appendChild(cb);
      row.appendChild(btn);
      return row;
    }

    gibsonEl.innerHTML = '';
    GIBSON_PETRA_IDS.forEach(id => {
      const m = MOSQUES.find(x => x.id === id);
      if (m) gibsonEl.appendChild(buildRow(m, 'rose'));
    });

    contempEl.innerHTML = '';
    CONTEMP_SAME_ERA_IDS.forEach(id => {
      const m = MOSQUES.find(x => x.id === id);
      if (m) contempEl.appendChild(buildRow(m, 'emerald'));
    });
  }

  function renderComparisonStrip() {
    const stripEl = document.getElementById('comparison-strip');
    stripEl.innerHTML = '';
    const selectedSet = new Set(state.selectedMosqueIds);
    const ordered = [
      ...state.selectedMosqueIds.map(id => MOSQUES.find(m => m.id === id)).filter(Boolean),
      ...MOSQUES.filter(m => !selectedSet.has(m.id))
    ];

    ordered.forEach(m => {
      const sph = sphericalQibla(m.lat, m.lon, KAABA.lat, KAABA.lon);
      const measured = getMosqueBearing(m);
      const err = measured !== null ? signedAngleError(measured, sph.bearing) : null;
      const isSelected = (state.mode === 'mosque' || state.mode === 'petra') && selectedSet.has(m.id);
      const isFocused = (state.mode === 'mosque' || state.mode === 'petra') && state.focusedMosqueId === m.id;
      const absPct = err !== null ? Math.min(100, (Math.abs(err) / 60) * 100) : 0;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `shrink-0 w-[112px] text-left p-2 rounded-lg border transition flex flex-col justify-between ${
        isFocused
          ? 'bg-emerald-500/15 border-emerald-500/65'
          : isSelected
          ? 'bg-amber-500/10 border-amber-500/45'
          : 'bg-slate-950/70 border-slate-800 hover:border-slate-600'
      }`;
      card.innerHTML = `
        <div class="flex items-center justify-between gap-1">
          <span class="text-[11px] font-semibold text-white truncate">${escapeText(m.shortName)}</span>
          ${isSelected ? '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>' : ''}
        </div>
        <div class="font-mono-num text-xs font-bold mt-1 ${
          err === null ? 'text-slate-500' : Math.abs(err) < 5 ? 'text-emerald-400' : Math.abs(err) < 20 ? 'text-amber-300' : 'text-rose-400'
        }">${err === null ? 'N/A' : `${err >= 0 ? '+' : ''}${err.toFixed(1)}°`}</div>
        <div class="w-full h-1.5 rounded-full bg-slate-800 mt-1.5 overflow-hidden">
          <div class="h-full rounded-full ${
            err === null ? 'bg-slate-600' : Math.abs(err) < 5 ? 'bg-emerald-400' : Math.abs(err) < 20 ? 'bg-amber-400' : 'bg-rose-400'
          }" style="width: ${absPct}%"></div>
        </div>
      `;
      card.addEventListener('click', () => selectSingleOrFocusMosque(m.id, true));
      stripEl.appendChild(card);
    });
  }

  function renderPresetCities() {
    const container = document.getElementById('preset-cities');
    container.innerHTML = '';
    PRESET_CITIES.forEach(c => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'px-2 py-1 rounded-md bg-slate-950 border border-slate-700/90 text-[11px] text-slate-300 hover:text-white hover:border-sky-500 transition';
      btn.textContent = c.name.split(',')[0];
      btn.addEventListener('click', () => setCustomLocation(c.name, c.lat, c.lon, 'Verified world city', true));
      container.appendChild(btn);
    });
  }

  function toggleMosqueSelection(id, keepPetra = false) {
    state.researchPoints = [];
    if (!keepPetra && state.mode !== 'petra') {
      state.mode = 'mosque';
      setActiveTab('mosques');
    } else if (keepPetra) {
      state.mode = 'petra';
      setActiveTab('petra');
    }
    const idx = state.selectedMosqueIds.indexOf(id);
    if (idx >= 0) {
      if (state.selectedMosqueIds.length > 1) {
        state.selectedMosqueIds.splice(idx, 1);
        if (state.focusedMosqueId === id) {
          state.focusedMosqueId = state.selectedMosqueIds[0];
        }
      }
    } else {
      state.selectedMosqueIds.push(id);
      state.focusedMosqueId = id;
    }
    updateInspector();
    renderMap();
  }

  function selectSingleOrFocusMosque(id, shouldFocus = true) {
    if (!state.selectedMosqueIds.includes(id)) state.researchPoints = [];
    if (state.mode !== 'petra') {
      state.mode = 'mosque';
      setActiveTab('mosques');
    }
    if (!state.selectedMosqueIds.includes(id)) {
      if (state.selectedMosqueIds.length <= 1) {
        state.selectedMosqueIds = [id];
      } else {
        state.selectedMosqueIds.push(id);
      }
    }
    state.focusedMosqueId = id;
    updateInspector();
    if (shouldFocus) {
      focusActivePath(true);
    } else {
      renderMap();
    }
  }

  function applyMosqueGroup(groupKey) {
    const ids = PRESET_GROUPS[groupKey];
    if (!ids || !ids.length) return;
    state.researchPoints = [];
    state.mode = 'mosque';
    state.selectedMosqueIds = [...ids];
    state.focusedMosqueId = ids[0];
    setActiveTab('mosques');
    updateInspector();
    focusActivePath(true);
  }

  function setCustomLocation(name, lat, lon, source, shouldFocus = true) {
    state.researchPoints = [];
    state.mode = 'world';
    state.customLocation = { name, lat, lon, source };
    document.getElementById('input-lat').value = lat.toFixed(4);
    document.getElementById('input-lon').value = lon.toFixed(4);
    setActiveTab('world');
    updateInspector();
    if (shouldFocus) {
      focusActivePath(true);
    } else {
      renderMap();
    }
  }

  function setActiveTab(tab) {
    const tabMosques = document.getElementById('tab-mosques');
    const tabPetra = document.getElementById('tab-petra');
    const tabWorld = document.getElementById('tab-world');
    const panelMosques = document.getElementById('panel-mosques');
    const panelPetra = document.getElementById('panel-petra');
    const panelWorld = document.getElementById('panel-world');

    const activeCls = 'py-2 px-2 rounded-lg text-[11px] font-semibold transition bg-slate-800 text-white shadow-sm flex items-center justify-center gap-1';
    const idleCls = 'py-2 px-2 rounded-lg text-[11px] font-semibold transition text-slate-400 hover:text-white flex items-center justify-center gap-1';

    tabMosques.className = tab === 'mosques' ? activeCls : idleCls;
    tabPetra.className = tab === 'petra' ? activeCls : idleCls;
    tabWorld.className = tab === 'world' ? activeCls : idleCls;

    panelMosques.classList.toggle('hidden', tab !== 'mosques');
    panelPetra.classList.toggle('hidden', tab !== 'petra');
    panelWorld.classList.toggle('hidden', tab !== 'world');
  }

  async function searchCity(query) {
    const statusEl = document.getElementById('search-status');
    const resultsEl = document.getElementById('search-results');
    const q = query.trim();
    if (!q) return;

    statusEl.textContent = 'Searching worldwide...';
    statusEl.classList.remove('hidden');
    resultsEl.innerHTML = '';

    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const data = await resp.json();
      if (data && Array.isArray(data.results) && data.results.length > 0) {
        statusEl.classList.add('hidden');
        data.results.forEach(item => {
          const label = [item.name, item.admin1, item.country].filter(Boolean).join(', ');
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'w-full text-left px-2.5 py-1.5 rounded-md bg-slate-950 border border-slate-800 hover:border-sky-500 text-xs text-slate-200 flex items-center justify-between gap-2 transition';
          btn.innerHTML = `<span class="truncate">${label}</span><span class="font-mono-num text-[10px] text-slate-400 shrink-0">${item.latitude.toFixed(2)}°, ${item.longitude.toFixed(2)}°</span>`;
          btn.addEventListener('click', () => setCustomLocation(label, item.latitude, item.longitude, 'Geocoded world city', true));
          resultsEl.appendChild(btn);
        });
        return;
      }
      statusEl.textContent = 'No matching city found. Try another spelling or click anywhere on the map.';
    } catch (err) {
      const matches = PRESET_CITIES.filter(c => c.name.toLowerCase().includes(q.toLowerCase()));
      if (matches.length > 0) {
        statusEl.textContent = 'Showing matching built-in cities:';
        matches.forEach(c => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'w-full text-left px-2.5 py-1.5 rounded-md bg-slate-950 border border-slate-800 hover:border-sky-500 text-xs text-slate-200 flex items-center justify-between gap-2 transition';
          btn.innerHTML = `<span>${c.name}</span><span class="font-mono-num text-[10px] text-slate-400">${c.lat.toFixed(2)}°, ${c.lon.toFixed(2)}°</span>`;
          btn.addEventListener('click', () => setCustomLocation(c.name, c.lat, c.lon, 'Verified world city', true));
          resultsEl.appendChild(btn);
        });
      } else {
        statusEl.textContent = 'City lookup unavailable offline. Pick a preset city, enter coordinates, or click the map.';
      }
    }
  }

  // =========================================================================
  // 6. EVENT WIRING & INITIALIZATION
  // =========================================================================
  document.querySelectorAll('.proj-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.projectionType = btn.dataset.proj;
      state.panOffset = [0, 0];
      state.zoomFactor = 1.0;

      document.querySelectorAll('.proj-btn').forEach(b => {
        b.className =
          b.dataset.proj === state.projectionType
            ? 'proj-btn px-2.5 py-1.5 rounded-md text-xs font-medium transition whitespace-nowrap bg-emerald-600 text-white shadow-sm'
            : 'proj-btn px-2.5 py-1.5 rounded-md text-xs font-medium transition whitespace-nowrap text-slate-300 hover:text-white hover:bg-slate-800';
      });
      focusActivePath(false);
    });
  });

  document.querySelectorAll('.group-btn').forEach(btn => {
    btn.addEventListener('click', () => applyMosqueGroup(btn.dataset.group));
  });

  document.getElementById('btn-clear-multi').addEventListener('click', () => {
    state.researchPoints = [];
    state.selectedMosqueIds = [state.focusedMosqueId || 'madina'];
    updateInspector();
    focusActivePath(true);
  });

  document.getElementById('region-filter').addEventListener('change', e => {
    state.regionFilter = e.target.value;
    renderMosqueList();
  });

  document.getElementById('mosque-source-filter').addEventListener('change', e => {
    state.sourceFilter = e.target.value;
    renderMosqueList();
  });

  document.getElementById('mosque-evidence-filter').addEventListener('change', e => {
    state.evidenceFilter = e.target.value;
    renderMosqueList();
  });

  document.getElementById('mosque-filter-input').addEventListener('input', e => {
    state.searchFilter = e.target.value;
    renderMosqueList();
  });

  document.getElementById('tab-mosques').addEventListener('click', () => {
    state.researchPoints = [];
    state.mode = 'mosque';
    setActiveTab('mosques');
    updateInspector();
    renderMap();
  });

  document.getElementById('tab-petra').addEventListener('click', () => {
    state.researchPoints = [];
    state.mode = 'petra';
    // Turn off distracting green True Qibla segments by default in Petra Debate (user can still re-enable!)
    state.showTrueQiblaGC = false;
    setActiveTab('petra');
    const earlyPool = new Set([...GIBSON_PETRA_IDS, ...CONTEMP_SAME_ERA_IDS]);
    if (!state.selectedMosqueIds.some(id => earlyPool.has(id)) || state.selectedMosqueIds.length < 2) {
      state.selectedMosqueIds = ['aqaba_ayla', 'jerash_umayyad', 'khirbat_mafjar', 'al_aqsa', 'damascus_umayyad'];
      state.focusedMosqueId = 'khirbat_mafjar';
    }
    updateInspector();
    centerMapOn(36.0, 31.6, 8.5, true);
    window.QIBLA_WORKSPACE.open();
  });

  document.getElementById('tab-world').addEventListener('click', () => {
    setActiveTab('world');
    if (state.mode !== 'world') {
      setCustomLocation(state.customLocation.name, state.customLocation.lat, state.customLocation.lon, state.customLocation.source, true);
    }
  });

  // Global optional Green True Qibla GC toggle
  document.getElementById('toggle-green-gc').addEventListener('change', e => {
    state.showTrueQiblaGC = e.target.checked;
    renderMap();
  });

  document.getElementById('toggle-petra-line').addEventListener('change', e => {
    state.showPetraLine = e.target.checked;
    renderMap();
  });

  document.getElementById('toggle-opt-point').addEventListener('change', e => {
    state.showOptimalPoint = e.target.checked;
    renderMap();
  });

  document.getElementById('btn-focus-opt').addEventListener('click', () => {
    if (state.lastOptimalPoint) {
      centerMapOn(state.lastOptimalPoint.lon, state.lastOptimalPoint.lat, Math.max(5.5, state.zoomFactor), true);
    }
  });

  document.getElementById('btn-zoom-levant').addEventListener('click', () => {
    centerMapOn(36.0, 31.6, 11.0, true);
  });

  document.getElementById('btn-petra-gibson').addEventListener('click', () => {
    state.researchPoints = [];
    state.mode = 'petra';
    state.selectedMosqueIds = ['aqaba_ayla', 'jerash_umayyad', 'khirbat_mafjar', 'al_aqsa', 'damascus_umayyad'];
    state.focusedMosqueId = 'aqaba_ayla';
    updateInspector();
    centerMapOn(36.0, 31.6, 8.5, true);
  });

  document.getElementById('btn-petra-add-contemp').addEventListener('click', () => {
    state.researchPoints = [];
    state.mode = 'petra';
    ['amman_citadel', 'hallabat', 'banbhore', 'kufa'].forEach(id => {
      if (!state.selectedMosqueIds.includes(id)) state.selectedMosqueIds.push(id);
    });
    state.focusedMosqueId = 'amman_citadel';
    updateInspector();
    renderMap();
  });

  document.getElementById('btn-neyriz-a').addEventListener('click', () => {
    state.neyrizReading = 'A';
    updateInspector();
    renderMap();
  });

  document.getElementById('btn-neyriz-b').addEventListener('click', () => {
    state.neyrizReading = 'B';
    updateInspector();
    renderMap();
  });

  document.getElementById('btn-zoom-in').addEventListener('click', () => {
    state.zoomFactor = Math.min(MAX_ZOOM, state.zoomFactor * 1.45);
    renderMap();
  });

  document.getElementById('btn-zoom-out').addEventListener('click', () => {
    state.zoomFactor = Math.max(MIN_ZOOM, state.zoomFactor / 1.45);
    renderMap();
  });

  document.getElementById('btn-focus').addEventListener('click', () => focusActivePath(true));

  document.getElementById('btn-reset').addEventListener('click', () => {
    state.zoomFactor = 1.0;
    state.panOffset = [0, 0];
    state.globeRotation = [-45, -22, 0];
    renderMap();
  });

  document.getElementById('btn-toggle-graticule').addEventListener('click', function () {
    state.showGraticule = !state.showGraticule;
    this.classList.toggle('text-emerald-400', state.showGraticule);
    this.classList.toggle('text-slate-500', !state.showGraticule);
    renderMap();
  });

  document.getElementById('btn-toggle-mosques').addEventListener('click', function () {
    state.showAllMosques = !state.showAllMosques;
    this.classList.toggle('text-emerald-400', state.showAllMosques);
    this.classList.toggle('text-slate-500', !state.showAllMosques);
    renderMap();
  });

  document.getElementById('city-search-form').addEventListener('submit', e => {
    e.preventDefault();
    searchCity(document.getElementById('city-search-input').value);
  });

  document.getElementById('coord-form').addEventListener('submit', e => {
    e.preventDefault();
    const lat = parseFloat(document.getElementById('input-lat').value);
    const lon = parseFloat(document.getElementById('input-lon').value);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      const st = document.getElementById('search-status');
      st.textContent = 'Enter valid coordinates: Latitude (-90 to 90) and Longitude (-180 to 180).';
      st.classList.remove('hidden');
      return;
    }
    setCustomLocation(`Custom (${lat.toFixed(3)}°, ${lon.toFixed(3)}°)`, lat, lon, 'Manual coordinates', true);
  });

  // Modals: References & Petra Debate Comprehensive Essay
  const refsModal = document.getElementById('refs-modal');
  document.getElementById('btn-open-refs').addEventListener('click', () => refsModal.classList.remove('hidden'));
  document.getElementById('btn-close-refs').addEventListener('click', () => refsModal.classList.add('hidden'));
  refsModal.addEventListener('click', e => { if (e.target === refsModal) refsModal.classList.add('hidden'); });

  const workspace = window.QIBLA_WORKSPACE;
  workspace.connect(({ ids, points, references = [] }) => {
    state.mode = 'petra';
    state.researchPoints = points;
    state.researchReferences = references;
    state.showOptimalPoint = true;
    state.selectedMosqueIds = ids;
    state.focusedMosqueId = state.selectedMosqueIds[0];
    setActiveTab('petra');
    updateInspector();
    if (points.length) {
      const center = points[0];
      if (points.some(point => sphericalQibla(center.lat, center.lon, point.lat, point.lon).distKm > 8000)) {
        document.querySelector('[data-proj="naturalEarth"]').click();
        state.panOffset = [0, 0];
        state.zoomFactor = 1;
        renderMap();
        return;
      }
      centerMapOn(center.lon, center.lat, 1.2, false);
    } else {
      focusActivePath(false);
    }
  });

  window.addEventListener('resize', () => renderMap());

  async function init() {
    if (window.lucide) window.lucide.createIcons();
    populateRegionFilter();
    renderPresetCities();
    document.getElementById('input-lat').value = state.customLocation.lat.toFixed(4);
    document.getElementById('input-lon').value = state.customLocation.lon.toFixed(4);
    updateInspector();

    try {
      // Load 50m high-resolution coastlines for clean high-zoom inspection of Levant/Cairo/Bosnia
      const topo = await d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json');
      state.worldFeatures = topojson.feature(topo, topo.objects.countries);
    } catch (err50) {
      try {
        const topo110 = await d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json');
        state.worldFeatures = topojson.feature(topo110, topo110.objects.countries);
      } catch (err110) {
        state.worldFeatures = { type: 'FeatureCollection', features: [] };
      }
    } finally {
      const loadEl = document.getElementById('map-loading');
      if (loadEl) {
        loadEl.classList.add('opacity-0', 'pointer-events-none');
        setTimeout(() => loadEl.remove(), 350);
      }
      focusActivePath(false);
    }
  }

  init();
})();

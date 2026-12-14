(function () {
  'use strict';

  const radians = Math.PI / 180;
  const degrees = 180 / Math.PI;
  const wrapLongitude = (value) => ((value + 180) % 360 + 360) % 360 - 180;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const landmarks = [
    { lat: 21.4225, lon: 39.8262, label: 'Makka', color: '#fbbf24' },
    { lat: 30.3286, lon: 35.4419, label: 'Petra', color: '#fb8ba6' },
  ];
  let worldRequest;

  function world() {
    if (!window.d3?.json || !window.topojson?.feature) return Promise.resolve(null);
    if (!worldRequest) {
      worldRequest = window.d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json')
        .then((topology) => window.topojson.feature(topology, topology.objects.countries))
        .catch(() => null);
    }
    return worldRequest;
  }

  function mount(canvas, { onAdd, onMove, onSelect } = {}) {
    const ctx = canvas.getContext('2d');
    const projection = window.d3?.geoOrthographic?.();
    const graticule = window.d3?.geoGraticule10?.();
    const events = new AbortController();
    const state = {
      lat: 24, lon: 47, zoom: 1, width: 0, height: 0, radius: 0, ratio: 1, x: 0, y: 0,
      points: [], results: [], selectedId: null, land: null, addMode: false, gesture: null,
    };
    let frame = 0;
    canvas.tabIndex = 0;
    canvas.style.touchAction = 'none';

    function updateProjection() {
      projection?.rotate([-state.lon, -state.lat])
        .scale(state.radius).translate([state.x, state.y]).clipAngle(90);
    }

    function project(point) {
      const lat = point.lat * radians;
      const view = state.lat * radians;
      const difference = (point.lon - state.lon) * radians;
      const depth = Math.sin(view) * Math.sin(lat) +
        Math.cos(view) * Math.cos(lat) * Math.cos(difference);
      if (depth < -1e-7) return null;
      return {
        x: state.x + state.radius * Math.cos(lat) * Math.sin(difference),
        y: state.y - state.radius * (Math.cos(view) * Math.sin(lat) -
          Math.sin(view) * Math.cos(lat) * Math.cos(difference)),
      };
    }

    function invert(point, clampToGlobe = false) {
      if (!state.radius) return null;
      let x = (point.x - state.x) / state.radius;
      let y = (state.y - point.y) / state.radius;
      const distance = Math.hypot(x, y);
      if (distance > 1) {
        if (!clampToGlobe) return null;
        x *= 0.99999 / distance;
        y *= 0.99999 / distance;
      }
      const view = state.lat * radians;
      const depth = Math.sqrt(Math.max(0, 1 - x*x - y*y));
      return {
        lat: Math.asin(clamp(depth * Math.sin(view) + y * Math.cos(view), -1, 1)) * degrees,
        lon: wrapLongitude(state.lon +
          Math.atan2(x, depth * Math.cos(view) - y * Math.sin(view)) * degrees),
      };
    }

    function circle(x, y, radius) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
    }

    function drawLine(points) {
      ctx.beginPath();
      let started = false;
      for (const point of points) {
        const screen = project(point);
        if (!screen) {
          started = false;
          continue;
        }
        if (started) ctx.lineTo(screen.x, screen.y);
        else ctx.moveTo(screen.x, screen.y);
        started = true;
      }
      ctx.stroke();
    }

    function drawSurface() {
      circle(state.x, state.y, state.radius);
      ctx.fillStyle = '#102433';
      ctx.fill();
      ctx.save();
      ctx.clip();
      if (projection && window.d3?.geoPath) {
        const path = window.d3.geoPath(projection, ctx);
        if (state.land) {
          ctx.beginPath();
          path(state.land);
          ctx.fillStyle = '#244450';
          ctx.fill();
          ctx.strokeStyle = '#3b5865';
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
        ctx.beginPath();
        if (graticule) path(graticule);
        ctx.strokeStyle = '#58758282';
        ctx.lineWidth = 0.65;
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#58758282';
        ctx.lineWidth = 0.65;
        for (let lat = -60; lat <= 60; lat += 30) {
          drawLine(Array.from({ length: 181 }, (_, i) => ({ lat, lon: -180 + i * 2 })));
        }
        for (let lon = -180; lon < 180; lon += 30) {
          drawLine(Array.from({ length: 91 }, (_, i) => ({ lon, lat: -90 + i * 2 })));
        }
      }
      ctx.restore();
      circle(state.x, state.y, state.radius);
      ctx.strokeStyle = '#7098a895';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }

    function label(point, text, color) {
      if (!text) return;
      ctx.font = '600 12px system-ui, sans-serif';
      const left = point.x + 9 + ctx.measureText(text).width > state.width - 4;
      ctx.textAlign = left ? 'right' : 'left';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#10202e';
      ctx.lineWidth = 4;
      const x = point.x + (left ? -9 : 9);
      ctx.strokeText(text, x, point.y);
      ctx.fillStyle = color;
      ctx.fillText(text, x, point.y);
    }

    function draw() {
      frame = 0;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      state.ratio = Math.min(2, window.devicePixelRatio || 1);
      state.width = rect.width;
      state.height = rect.height;
      state.radius = state.zoom * Math.max(1, Math.min(rect.width, rect.height) / 2 - 12);
      state.x = rect.width / 2;
      state.y = rect.height / 2;
      const width = Math.round(rect.width * state.ratio);
      const height = Math.round(rect.height * state.ratio);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      ctx.setTransform(state.ratio, 0, 0, state.ratio, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      updateProjection();
      drawSurface();
      for (const mark of [...landmarks, ...state.results]) {
        const screen = project(mark);
        if (!screen) continue;
        const color = mark.color || '#c4b5fd';
        ctx.fillStyle = color;
        ctx.strokeStyle = '#10202e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(screen.x, screen.y - 6);
        ctx.lineTo(screen.x + 6, screen.y);
        ctx.lineTo(screen.x, screen.y + 6);
        ctx.lineTo(screen.x - 6, screen.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        label(screen, mark.label, color);
      }
      for (const point of state.points) {
        const screen = project(point);
        if (!screen) continue;
        const selected = point.id === state.selectedId;
        circle(screen.x, screen.y, selected ? 7 : 4.6);
        ctx.fillStyle = selected ? '#e0faff' : '#5bd8dc';
        ctx.fill();
        ctx.lineWidth = selected ? 2.3 : 1.3;
        ctx.strokeStyle = selected ? '#0494a4' : '#10202e';
        ctx.stroke();
        if (selected) label(screen, point.label || '', '#e0faff');
      }
    }

    function repaint() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function pointer(event) {
      const bounds = canvas.getBoundingClientRect();
      return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    }

    function handleAt(screen) {
      let hit = null;
      let limit = 15;
      for (const point of state.points) {
        const mark = project(point);
        if (!mark) continue;
        const distance = Math.hypot(mark.x - screen.x, mark.y - screen.y);
        if (distance < limit) {
          hit = { id: point.id, ...mark };
          limit = distance;
        }
      }
      return hit;
    }

    function center(lat, lon) {
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
      state.lat = clamp(lat, -89.9, 89.9);
      state.lon = wrapLongitude(lon);
      repaint();
    }

    function listen(type, callback) {
      canvas.addEventListener(type, callback, { signal: events.signal });
    }

    listen('contextmenu', (event) => {
      const point = invert(pointer(event));
      if (!point) return;
      event.preventDefault();
      onAdd?.(point);
    });
    listen('pointerdown', (event) => {
      if (event.button !== 0 || state.gesture) return;
      const screen = pointer(event);
      const initial = invert(screen);
      if (!initial) return;
      const handle = handleAt(screen);
      state.gesture = {
        id: event.pointerId, screen, initial, handle, moved: false, lastPoint: null,
        lat: state.lat, lon: state.lon,
      };
      if (handle) onSelect?.(handle.id);
      canvas.setPointerCapture(event.pointerId);
    });
    listen('pointermove', (event) => {
      const screen = pointer(event);
      const gesture = state.gesture;
      if (!gesture) {
        canvas.style.cursor = handleAt(screen) ? 'grab' : state.addMode ? 'crosshair' : 'grab';
        return;
      }
      if (gesture.id !== event.pointerId) return;
      const dx = screen.x - gesture.screen.x;
      const dy = screen.y - gesture.screen.y;
      gesture.moved ||= Math.hypot(dx, dy) > 3;
      if (!gesture.moved) return;
      canvas.style.cursor = 'grabbing';
      if (gesture.handle) {
        const point = invert(screen, true);
        if (point) {
          gesture.lastPoint = point;
          onMove?.(gesture.handle.id, point, false);
        }
      } else {
        const scale = 60 / state.radius;
        center(gesture.lat + dy * scale, gesture.lon - dx * scale);
      }
    });

    function finish(event, canceled) {
      const gesture = state.gesture;
      if (!gesture || gesture.id !== event.pointerId) return;
      state.gesture = null;
      const point = canceled ? gesture.lastPoint : invert(pointer(event), Boolean(gesture.handle));
      if (gesture.handle && gesture.moved) {
        if (point) onMove?.(gesture.handle.id, point, true);
        else onMove?.(gesture.handle.id, gesture.initial, true);
      } else if (!canceled && !gesture.handle && !gesture.moved && state.addMode && point) {
        onAdd?.(point);
      }
      canvas.style.cursor = state.addMode ? 'crosshair' : 'grab';
    }
    listen('pointerup', (event) => finish(event, false));
    listen('pointercancel', (event) => finish(event, true));
    listen('lostpointercapture', (event) => finish(event, true));
    listen('keydown', (event) => {
      const offset = {
        ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [1, 0], ArrowDown: [-1, 0],
      }[event.key];
      if (offset) {
        event.preventDefault();
        if (event.shiftKey) {
          const selected = state.points.find((point) => point.id === state.selectedId);
          if (selected) onMove?.(selected.id, {
            lat: clamp(selected.lat + offset[0], -90, 90),
            lon: wrapLongitude(selected.lon + offset[1]),
          }, true);
        } else {
          center(state.lat + 10 * offset[0], state.lon + 10 * offset[1]);
        }
      } else if ((event.key === 'Enter' || event.key === ' ') && state.addMode) {
        event.preventDefault();
        onAdd?.({ lat: state.lat, lon: state.lon });
      }
    });

    const observer = new ResizeObserver(repaint);
    observer.observe(canvas);
    world().then((land) => {
      if (events.signal.aborted) return;
      state.land = land;
      repaint();
    });
    repaint();
    return {
      render({ points = [], results = [], selectedId = null } = {}) {
        state.points = points;
        state.results = results;
        state.selectedId = selectedId;
        repaint();
      },
      setAddMode(value) {
        state.addMode = Boolean(value);
        canvas.style.cursor = state.addMode ? 'crosshair' : 'grab';
      },
      center,
      setZoom(value) {
        state.zoom = clamp(Number(value) || 1, 1, 32);
        repaint();
      },
      destroy() {
        events.abort();
        observer.disconnect();
        if (frame) cancelAnimationFrame(frame);
      },
    };
  }

  window.CentroidLabGlobe = { mount };
})();

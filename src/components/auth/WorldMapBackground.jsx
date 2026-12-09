import React, { useEffect, useRef } from "react";

const DOT_SPACING = 12;
const BASE_RADIUS = 1.5;
const REVEAL_RADIUS = 340;
const MAGNIFY_RADIUS = 130;
const IDLE_DELAY_MS = 2500;
const SAFE_HALF_W = 230; // 460px center box
const SAFE_HALF_H = 290; // 580px center box
const MAX_ARCS = 4;

/**
 * Equirectangular [lon, lat] continental polygons (self-contained, zero external fetches).
 * Coordinates span longitude -180..180 and latitude 90..-60.
 */
const CONTINENT_POLYGONS = [
  // North America
  [
    [-168, 65], [-162, 70], [-140, 70], [-125, 72], [-105, 74], [-82, 72],
    [-64, 63], [-54, 52], [-60, 46], [-67, 45], [-70, 41], [-75, 36],
    [-81, 31], [-80, 25], [-83, 29], [-89, 30], [-97, 26], [-96, 19],
    [-87, 21], [-88, 16], [-83, 14], [-83, 9], [-78, 8], [-80, 7],
    [-85, 10], [-92, 14], [-105, 19], [-110, 24], [-114, 31], [-117, 32],
    [-123, 38], [-125, 48], [-132, 54], [-140, 60], [-152, 59], [-161, 55],
    [-166, 60],
  ],
  // Greenland
  [
    [-72, 77], [-55, 82], [-22, 82], [-18, 76], [-24, 70], [-42, 60],
    [-52, 64], [-56, 72],
  ],
  // Cuba / Greater Antilles
  [[-85, 22], [-74, 20], [-76, 22], [-83, 23]],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -13],
    [-40, -21], [-48, -26], [-53, -33], [-62, -40], [-66, -47], [-68, -55],
    [-73, -53], [-75, -46], [-72, -36], [-71, -20], [-77, -12], [-81, -5],
    [-79, 2],
  ],
  // Great Britain & Ireland
  [[-6, 58], [-2, 58], [1.7, 52.5], [-5, 50], [-6, 54]],
  [[-10.5, 54], [-6, 54.5], [-6.5, 52], [-10, 51.5]],
  // Continental Europe & Scandinavia
  [
    [-9.5, 37], [-9, 43], [-2, 43.5], [-4.5, 48], [2, 51], [8, 54],
    [8.5, 57], [5, 61], [10, 64], [18, 69], [28, 71], [32, 69],
    [28, 60], [21, 55], [14, 54], [24, 59], [30, 60], [42, 66],
    [55, 68], [60, 62], [52, 54], [44, 47], [38, 45], [30, 46],
    [28, 41], [24, 38], [22, 37], [19, 40], [15, 38], [12, 42],
    [13.5, 45.5], [9, 44], [5, 43], [3, 42], [0, 39], [-5.5, 36],
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 35.8], [10, 37], [12, 33], [24, 32],
    [32.5, 31.5], [38, 22], [43, 12], [51, 11.8], [45, 2], [40, -5],
    [40, -15], [35, -24], [28, -33], [18.4, -34.4], [15, -26], [12, -16],
    [12, -5], [9, 4], [2, 6], [-8, 4.5], [-15, 11],
  ],
  // Madagascar
  [[49, -12], [50, -18], [47, -25], [44, -24], [44, -17]],
  // Asia
  [
    [26, 41], [36, 41], [41, 42], [44, 47], [55, 46], [58, 55],
    [60, 68], [72, 73], [104, 77], [135, 72], [170, 66], [178, 65],
    [162, 60], [156, 51], [142, 54], [136, 45], [129, 40], [127, 35],
    [122, 38], [122, 31], [118, 24], [109, 20], [109, 12], [104, 2],
    [100, 5], [98, 15], [91, 22], [85, 19], [80, 13], [77.5, 8],
    [73, 19], [68, 23], [61, 25], [56, 26], [59, 22], [52, 16],
    [43.5, 12.6], [39, 21], [34.5, 29], [35.5, 35], [27, 36.5],
  ],
  // Japan
  [[130, 32], [136, 34], [141, 38], [145, 44], [141, 45], [139, 39], [132, 35]],
  // Sumatra / Java / Borneo / Philippines
  [[95, 5], [105, -5], [114, -8], [106, -7], [98, 2]],
  [[109, 1], [118, 6], [117, -3], [111, -3]],
  [[120, 18], [126, 8], [122, 6], [120, 14]],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [141, -16], [142, -11],
    [146, -18], [153, -27], [150, -37], [141, -38], [135, -34], [129, -32],
    [115, -34], [114, -27],
  ],
  // New Zealand
  [[173, -35], [178, -38], [172, -43], [167, -46], [170, -41]],
];

const TELEMETRY_PINS = [
  { id: "jai", label: "26.91°N 75.78°E", lat: 26.91, lon: 75.78, accent: "#38BDF8" },
  { id: "lon", label: "51.50°N 0.12°W", lat: 51.5, lon: -0.12, accent: "#8B5CF6" },
  { id: "nyc", label: "40.71°N 74.00°W", lat: 40.71, lon: -74.0, accent: "#38BDF8" },
  { id: "sfo", label: "37.77°N 122.41°W", lat: 37.77, lon: -122.41, accent: "#8B5CF6" },
  { id: "tyo", label: "35.67°N 139.65°E", lat: 35.67, lon: 139.65, accent: "#38BDF8" },
  { id: "dxb", label: "25.20°N 55.27°E", lat: 25.2, lon: 55.27, accent: "#8B5CF6" },
  { id: "sin", label: "1.35°N 103.81°E", lat: 1.35, lon: 103.81, accent: "#38BDF8" },
  { id: "syd", label: "33.86°S 151.20°E", lat: -33.86, lon: 151.2, accent: "#8B5CF6" },
  { id: "gru", label: "23.55°S 46.63°W", lat: -23.55, lon: -46.63, accent: "#38BDF8" },
  { id: "mex", label: "19.43°N 99.13°W", lat: 19.43, lon: -99.13, accent: "#8B5CF6" },
];

const HUB_ROUTES = [
  ["jai", "dxb"],
  ["dxb", "lon"],
  ["lon", "nyc"],
  ["nyc", "sfo"],
  ["sfo", "tyo"],
  ["tyo", "sin"],
  ["sin", "syd"],
  ["nyc", "gru"],
  ["sfo", "mex"],
  ["jai", "sin"],
];

function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function getProjection(width, height) {
  const lonSpan = 355;
  const latSpan = 140;
  const aspect = lonSpan / latSpan;

  let mapW = width * 0.98;
  let mapH = mapW / aspect;
  if (mapH < height * 0.78) {
    mapH = height * 0.78;
    mapW = mapH * aspect;
  }

  const offsetX = (width - mapW) * 0.5;
  const offsetY = (height - mapH) * 0.52;

  return (lon, lat) => {
    const nx = (lon + 175) / lonSpan;
    const ny = (82 - lat) / latSpan;
    return [offsetX + nx * mapW, offsetY + ny * mapH];
  };
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function quadBezierPoint(p0, p1, p2, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function intersectsCenterSafeZone(rx, ry, rw, rh, width, height) {
  const safeLeft = width * 0.5 - SAFE_HALF_W;
  const safeRight = width * 0.5 + SAFE_HALF_W;
  const safeTop = height * 0.5 - SAFE_HALF_H;
  const safeBottom = height * 0.5 + SAFE_HALF_H;
  return rx < safeRight && rx + rw > safeLeft && ry < safeBottom && ry + rh > safeTop;
}

function centerAttenuation(x, y, width, height) {
  const dx = Math.abs(x - width * 0.5);
  const dy = Math.abs(y - height * 0.5);
  const norm = Math.sqrt((dx / SAFE_HALF_W) ** 2 + (dy / SAFE_HALF_H) ** 2);
  if (norm >= 1.25) return 1;
  if (norm <= 0.75) return 0.16;
  return 0.16 + ((norm - 0.75) / 0.5) * 0.84;
}

export function WorldMapBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = null;
    let lastArcSpawn = 0;

    let landDots = [];
    let projectedPins = [];
    let allHubMap = new Map();
    let activeArcs = [];
    let shockwaves = [];

    const pointer = {
      targetX: width * 0.25,
      targetY: height * 0.44,
      spotX: width * 0.25,
      spotY: height * 0.44,
      isHovering: false,
      hoverMix: 0.48,
      lastMoveAt: 0,
    };

    const rebuildMapGeometry = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const project = getProjection(width, height);

      const screenPolys = CONTINENT_POLYGONS.map((poly) => {
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        const pts = poly.map(([lon, lat]) => {
          const [px, py] = project(lon, lat);
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
          if (py < minY) minY = py;
          if (py > maxY) maxY = py;
          return [px, py];
        });
        return { pts, minX, minY, maxX, maxY };
      });

      const nextDots = [];
      const startX = (width % DOT_SPACING) * 0.5;
      const startY = (height % DOT_SPACING) * 0.5;

      for (let gx = startX; gx < width; gx += DOT_SPACING) {
        for (let gy = startY; gy < height; gy += DOT_SPACING) {
          let onLand = false;
          for (let p = 0; p < screenPolys.length; p++) {
            const sp = screenPolys[p];
            if (gx < sp.minX || gx > sp.maxX || gy < sp.minY || gy > sp.maxY) continue;
            if (pointInPolygon(gx, gy, sp.pts)) {
              onLand = true;
              break;
            }
          }
          if (onLand) {
            nextDots.push({ x: gx, y: gy });
          }
        }
      }
      landDots = nextDots;

      ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      allHubMap = new Map();
      const allProjected = TELEMETRY_PINS.map((pin, idx) => {
        const [x, y] = project(pin.lon, pin.lat);
        const textWidth = ctx.measureText(pin.label).width;
        const pillW = textWidth + 14;
        const pillH = 18;
        const flipLeft = x + 12 + pillW > width - 16;
        const pillX = flipLeft ? x - 8 - pillW : x + 8;
        const pillY = y - pillH * 0.5;
        const item = {
          ...pin,
          x,
          y,
          pillX,
          pillY,
          pillW,
          pillH,
          textWidth,
          flipLeft,
          phase: idx * 0.9,
        };
        allHubMap.set(pin.id, item);
        return item;
      });

      projectedPins = allProjected.filter((p) => {
        if (p.x < 16 || p.x > width - 16 || p.y < 20 || p.y > height - 20) return false;
        return !intersectsCenterSafeZone(
          Math.min(p.x - 4, p.pillX),
          p.pillY,
          Math.max(p.x + 4, p.pillX + p.pillW) - Math.min(p.x - 4, p.pillX),
          p.pillH,
          width,
          height
        );
      });
      activeArcs = [];
    };

    const spawnArc = () => {
      if (activeArcs.length >= MAX_ARCS) return;
      const route = HUB_ROUTES[Math.floor(Math.random() * HUB_ROUTES.length)];
      const reverse = Math.random() > 0.5;
      const from = allHubMap.get(reverse ? route[1] : route[0]);
      const to = allHubMap.get(reverse ? route[0] : route[1]);
      if (!from || !to) return;

      const midX = (from.x + to.x) * 0.5;
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      const lift = Math.min(140, Math.max(40, dist * 0.24));
      const ctrl = { x: midX, y: Math.min(from.y, to.y) - lift };

      activeArcs.push({
        from,
        to,
        ctrl,
        progress: 0,
        speed: 0.008 + Math.random() * 0.006,
        color: Math.random() > 0.45 ? "#38BDF8" : "#A855F7",
      });
    };

    const drawFrame = (timestamp) => {
      ctx.clearRect(0, 0, width, height);

      const idleElapsed = timestamp - pointer.lastMoveAt;
      const isIdle = !pointer.isHovering || idleElapsed > IDLE_DELAY_MS;

      if (!reduceMotion && isIdle) {
        const t = timestamp * 0.00028;
        pointer.targetX = width * (0.5 + Math.sin(t) * 0.34);
        pointer.targetY = height * (0.48 + Math.sin(t * 1.45) * 0.19);
      }

      const targetMix = pointer.isHovering ? 1 : 0.5;
      if (reduceMotion) {
        pointer.spotX = width * 0.25;
        pointer.spotY = height * 0.44;
        pointer.hoverMix = 0.65;
      } else {
        pointer.spotX = lerp(pointer.spotX, pointer.targetX, 0.08);
        pointer.spotY = lerp(pointer.spotY, pointer.targetY, 0.08);
        pointer.hoverMix = lerp(pointer.hoverMix, targetMix, 0.06);
      }

      // Update click shockwaves
      if (!reduceMotion && shockwaves.length > 0) {
        shockwaves = shockwaves
          .map((sw) => ({ ...sw, radius: sw.radius + 5.2, alpha: sw.alpha * 0.965 }))
          .filter((sw) => sw.radius < 280 && sw.alpha > 0.02);
      }

      const sx = pointer.spotX;
      const sy = pointer.spotY;
      const revealSq = REVEAL_RADIUS * REVEAL_RADIUS;

      // 1. Obsidian Dotted World Map Matrix + Shimmer Wave + Click Shockwave
      for (let i = 0; i < landDots.length; i++) {
        const d = landDots[i];
        const dx = d.x - sx;
        const dy = d.y - sy;
        const distSq = dx * dx + dy * dy;

        const wave = reduceMotion
          ? 0
          : Math.sin(d.x * 0.011 + d.y * 0.007 - timestamp * 0.0014);
        let alpha = 0.5 + wave * 0.07;
        let radius = BASE_RADIUS;
        let r = 30;
        let g = 38;
        let b = 49; // #1E2631

        if (distSq < revealSq) {
          const dist = Math.sqrt(distSq);
          const revealT = 1 - dist / REVEAL_RADIUS;
          const easedReveal = revealT * revealT * (3 - 2 * revealT);
          alpha = Math.max(alpha, 0.55 + easedReveal * 0.4 * pointer.hoverMix);

          if (dist < MAGNIFY_RADIUS) {
            const magT = 1 - dist / MAGNIFY_RADIUS;
            const easedMag = magT * magT * (3 - 2 * magT);
            radius = BASE_RADIUS * (1 + 0.8 * easedMag * pointer.hoverMix);

            const tCol = easedMag * pointer.hoverMix;
            if (tCol < 0.5) {
              const k = tCol * 2;
              r = Math.round(lerp(56, 99, k));
              g = Math.round(lerp(189, 102, k));
              b = Math.round(lerp(248, 241, k));
            } else {
              const k = (tCol - 0.5) * 2;
              r = Math.round(lerp(99, 168, k));
              g = Math.round(lerp(102, 85, k));
              b = Math.round(lerp(241, 247, k));
            }

            if (easedMag > 0.35) {
              ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(0.16 * easedMag * pointer.hoverMix).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(d.x, d.y, radius * 2.1, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            const cyanBlend = easedReveal * 0.55 * pointer.hoverMix;
            r = Math.round(lerp(30, 56, cyanBlend));
            g = Math.round(lerp(38, 189, cyanBlend));
            b = Math.round(lerp(49, 248, cyanBlend));
          }
        }

        // Apply interactive click shockwaves to passing dots
        if (shockwaves.length > 0) {
          for (let s = 0; s < shockwaves.length; s++) {
            const sw = shockwaves[s];
            const sDist = Math.hypot(d.x - sw.x, d.y - sw.y);
            const band = Math.abs(sDist - sw.radius);
            if (band < 28) {
              const swFactor = (1 - band / 28) * sw.alpha;
              radius = Math.max(radius, BASE_RADIUS * (1 + 0.9 * swFactor));
              alpha = Math.min(0.98, alpha + swFactor * 0.65);
              r = Math.round(lerp(r, 56, swFactor));
              g = Math.round(lerp(g, 189, swFactor));
              b = Math.round(lerp(b, 248, swFactor));
            }
          }
        }

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Geodesic Hub Telemetry Arcs + Comet Packets
      if (!reduceMotion) {
        if (timestamp - lastArcSpawn > 1300) {
          spawnArc();
          lastArcSpawn = timestamp;
        }

        const nextArcs = [];
        for (let i = 0; i < activeArcs.length; i++) {
          const arc = activeArcs[i];
          arc.progress += arc.speed;
          if (arc.progress >= 1.15) continue;

          const headT = Math.min(1, arc.progress);
          const tailT = Math.max(0, arc.progress - 0.28);
          const fade = arc.progress > 0.9 ? Math.max(0, (1.15 - arc.progress) / 0.25) : 1;

          // Subtle curved guide line
          ctx.save();
          ctx.globalAlpha = 0.14 * fade;
          ctx.strokeStyle = arc.color;
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 5]);
          ctx.beginPath();
          ctx.moveTo(arc.from.x, arc.from.y);
          ctx.quadraticCurveTo(arc.ctrl.x, arc.ctrl.y, arc.to.x, arc.to.y);
          ctx.stroke();
          ctx.restore();

          // Glowing animated comet tail + head along Bezier arc
          const steps = 10;
          for (let k = 0; k < steps; k++) {
            const t0 = lerp(tailT, headT, k / steps);
            const t1 = lerp(tailT, headT, (k + 1) / steps);
            const pt0 = quadBezierPoint(arc.from, arc.ctrl, arc.to, t0);
            const pt1 = quadBezierPoint(arc.from, arc.ctrl, arc.to, t1);
            const atten = centerAttenuation(pt1.x, pt1.y, width, height);

            ctx.save();
            ctx.globalAlpha = ((k + 1) / steps) * 0.72 * fade * atten;
            ctx.strokeStyle = arc.color;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(pt0.x, pt0.y);
            ctx.lineTo(pt1.x, pt1.y);
            ctx.stroke();
            ctx.restore();
          }

          const headPt = quadBezierPoint(arc.from, arc.ctrl, arc.to, headT);
          const headAtten = centerAttenuation(headPt.x, headPt.y, width, height);
          if (headT < 1) {
            ctx.save();
            ctx.globalAlpha = 0.92 * fade * headAtten;
            ctx.fillStyle = "#F8FAFC";
            ctx.shadowColor = arc.color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(headPt.x, headPt.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          nextArcs.push(arc);
        }
        activeArcs = nextArcs;
      }

      // Draw expanding click shockwave rings
      for (let s = 0; s < shockwaves.length; s++) {
        const sw = shockwaves[s];
        ctx.save();
        ctx.globalAlpha = sw.alpha * 0.35;
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Coordinate Telemetry Pins with Radar Pulse Rings & Pill Backdrops
      ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      ctx.textBaseline = "middle";

      for (let i = 0; i < projectedPins.length; i++) {
        const pin = projectedPins[i];
        const dx = pin.x - sx;
        const dy = pin.y - sy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const prox = Math.max(0, 1 - dist / (REVEAL_RADIUS * 1.1));
        const pinAlpha = 0.28 + prox * 0.72 * pointer.hoverMix;

        // Expanding Radar Pulse Ring
        if (!reduceMotion) {
          const radarT = ((timestamp * 0.00045 + pin.phase) % 1);
          const radarR = 4 + radarT * 20;
          const radarAlpha = (1 - radarT) * (0.22 + prox * 0.38);
          ctx.save();
          ctx.globalAlpha = radarAlpha;
          ctx.strokeStyle = pin.accent;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(pin.x, pin.y, radarR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Pill backdrop
        ctx.save();
        ctx.globalAlpha = pinAlpha;
        drawRoundedRect(ctx, pin.pillX, pin.pillY, pin.pillW, pin.pillH, 5);
        ctx.fillStyle = "rgba(9, 11, 14, 0.85)";
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle =
          prox > 0.25 ? "rgba(56, 189, 248, 0.35)" : "rgba(56, 189, 248, 0.2)";
        ctx.stroke();

        // Glowing 4px x 4px square marker
        ctx.fillStyle = pin.accent;
        ctx.shadowColor = pin.accent;
        ctx.shadowBlur = prox > 0.2 ? 8 : 3;
        ctx.fillRect(pin.x - 2, pin.y - 2, 4, 4);
        ctx.restore();

        // Crisp 10px monospace coordinate label
        ctx.fillStyle = `rgba(226, 232, 240, ${(0.45 + prox * 0.52 * pointer.hoverMix).toFixed(3)})`;
        ctx.fillText(pin.label, pin.pillX + 7, pin.y + 0.5);
      }
    };

    const loop = (timestamp) => {
      drawFrame(timestamp);
      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const handleMouseMove = (e) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.isHovering = true;
      pointer.lastMoveAt = performance.now();
    };

    const handleMouseLeave = () => {
      pointer.isHovering = false;
    };

    const handlePointerDown = (e) => {
      if (reduceMotion) return;
      // Only trigger shockwave if click isn't inside form inputs/buttons
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "button") return;
      shockwaves.push({ x: e.clientX, y: e.clientY, radius: 8, alpha: 0.9 });
    };

    const handleMotionChange = (e) => {
      reduceMotion = e.matches;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (reduceMotion) {
        drawFrame(performance.now());
      } else {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    rebuildMapGeometry();
    window.addEventListener("resize", rebuildMapGeometry);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    if (motionQuery.addEventListener) {
      motionQuery.addEventListener("change", handleMotionChange);
    }

    if (reduceMotion) {
      drawFrame(performance.now());
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", rebuildMapGeometry);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("pointerdown", handlePointerDown);
      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener("change", handleMotionChange);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#090B0E]"
    >
      {/* Top-center ambient obsidian aurora glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 45% at 50% 0%, rgba(56, 189, 248, 0.10), rgba(124, 58, 237, 0.06) 45%, transparent 75%)",
        }}
      />

      {/* Interactive Dotted World Map, Telemetry Arcs & Radar Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

      {/* Smooth outer edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, transparent 40%, #090B0E 96%)",
        }}
      />
    </div>
  );
}

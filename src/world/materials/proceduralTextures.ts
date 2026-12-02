// Procedural CanvasTexture factories — zero external images or stock photos.
// Every texture is deterministic and cached cleanly as a singleton.

import * as THREE from 'three';

function hash2d(x: number, y: number, seed = 1337): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

const cache = new Map<string, THREE.CanvasTexture>();

function cached(key: string, builder: () => THREE.CanvasTexture): THREE.CanvasTexture {
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = builder();
  cache.set(key, tex);
  return tex;
}

// ─── Wood Plank Texture & Bump ────────────────────────────────────────────────
export function getWoodTextures(
  variant: 'aged' | 'dark' | 'deck' | 'floor' = 'aged',
  repeatX = 2,
  repeatY = 2
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const key = `wood-${variant}-${repeatX}-${repeatY}`;
  const bumpKey = `wood-bump-${repeatX}-${repeatY}`;

  const palettes = {
    aged: { base: '#7B6148', dark: '#543F2D', grain: '#3D2B1D', moss: '#4C6440' },
    dark: { base: '#55402E', dark: '#3A2A1D', grain: '#281C13', moss: '#3B5234' },
    deck: { base: '#69533E', dark: '#463526', grain: '#312418', moss: '#4A653D' },
    floor: { base: '#755339', dark: '#593D27', grain: '#3F2918', moss: '#593D27' },
  }[variant];

  const map = cached(key, () => {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = palettes.base;
    ctx.fillRect(0, 0, 512, 512);

    const plankCount = 8;
    const plankH = 512 / plankCount;
    for (let p = 0; p < plankCount; p++) {
      const y = p * plankH;
      const shade = (hash2d(p, 1) - 0.5) * 18;
      ctx.fillStyle = palettes.base;
      ctx.fillRect(0, y, 512, plankH - 2);
      ctx.fillStyle = shade > 0 ? `rgba(255,235,205,${shade / 255})` : `rgba(20,12,6,${-shade / 255})`;
      ctx.fillRect(0, y, 512, plankH - 2);

      // Wood grain streaks
      for (let g = 0; g < 18; g++) {
        const gy = y + 4 + hash2d(p, g + 10) * (plankH - 10);
        ctx.strokeStyle = palettes.grain;
        ctx.globalAlpha = 0.22 + hash2d(g, p) * 0.22;
        ctx.lineWidth = 1 + hash2d(p, g + 30) * 2;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + (hash2d(p, g) - 0.5) * 6, 340, gy - (hash2d(g, p) - 0.5) * 6, 512, gy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Subtle moss / damp stains on weathered deck & exterior timber
      if (variant === 'deck' || variant === 'aged') {
        for (let m = 0; m < 4; m++) {
          const mx = hash2d(p, m + 99) * 480;
          const mr = 14 + hash2d(m, p) * 24;
          const grad = ctx.createRadialGradient(mx, y + plankH * 0.5, 2, mx, y + plankH * 0.5, mr);
          grad.addColorStop(0, 'rgba(78, 108, 62, 0.35)');
          grad.addColorStop(1, 'rgba(78, 108, 62, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(mx - mr, y, mr * 2, plankH);
        }
      }

      // Seam gap & nail heads
      ctx.fillStyle = palettes.dark;
      ctx.fillRect(0, y + plankH - 3, 512, 3);
      const joinX = ((p * 173 + 64) % 440) + 32;
      ctx.fillRect(joinX, y, 2, plankH);
      ctx.fillStyle = '#2A221C';
      ctx.beginPath();
      ctx.arc(joinX - 8, y + plankH * 0.3, 2.2, 0, Math.PI * 2);
      ctx.arc(joinX - 8, y + plankH * 0.7, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTexture(c, repeatX, repeatY, true);
  });

  const bumpMap = cached(bumpKey, () => {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = '#909090';
    ctx.fillRect(0, 0, 512, 512);
    const plankCount = 8;
    const plankH = 512 / plankCount;
    for (let p = 0; p < plankCount; p++) {
      const y = p * plankH;
      for (let g = 0; g < 16; g++) {
        const gy = y + hash2d(p, g + 10) * plankH;
        ctx.strokeStyle = 'rgba(40,40,40,0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(512, gy);
        ctx.stroke();
      }
      ctx.fillStyle = '#202020';
      ctx.fillRect(0, y + plankH - 4, 512, 4);
      const joinX = ((p * 173 + 64) % 440) + 32;
      ctx.fillRect(joinX, y, 3, plankH);
    }
    return finalizeTexture(c, repeatX, repeatY, false);
  });

  return { map, bumpMap };
}

// ─── Stone Masonry Texture ────────────────────────────────────────────────────
export function getStoneTextures(repeatX = 2, repeatY = 2): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const map = cached(`stone-map-${repeatX}-${repeatY}`, () => {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = '#40463E';
    ctx.fillRect(0, 0, 512, 512);

    const rows = 6;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 4;
      const offset = (r % 2) * 64;
      const cw = 512 / cols;
      for (let col = -1; col <= cols; col++) {
        const x = col * cw + offset;
        const y = r * rh;
        const v = Math.floor(82 + hash2d(r, col + 20) * 32);
        const g = Math.floor(v + 4);
        const b = Math.floor(v - 6);
        ctx.fillStyle = `rgb(${v},${g},${b})`;
        ctx.fillRect(x + 4, y + 4, cw - 8, rh - 8);

        // Speckled stone grit
        for (let s = 0; s < 16; s++) {
          ctx.fillStyle = hash2d(r * 10 + s, col) > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.14)';
          ctx.fillRect(
            x + 6 + hash2d(s, r) * (cw - 14),
            y + 6 + hash2d(col, s) * (rh - 14),
            4,
            4
          );
        }

        // Moss in mortar seams
        if (hash2d(r, col + 55) > 0.45) {
          ctx.fillStyle = 'rgba(84, 120, 68, 0.48)';
          ctx.fillRect(x + 2, y + rh - 9, cw * 0.55, 7);
        }
      }
    }
    return finalizeTexture(c, repeatX, repeatY, true);
  });

  const bumpMap = cached(`stone-bump-${repeatX}-${repeatY}`, () => {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = '#303030';
    ctx.fillRect(0, 0, 512, 512);
    const rows = 6;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 4;
      const offset = (r % 2) * 64;
      const cw = 512 / cols;
      for (let col = -1; col <= cols; col++) {
        ctx.fillStyle = '#B8B8B8';
        ctx.fillRect(col * cw + offset + 5, r * rh + 5, cw - 10, rh - 10);
      }
    }
    return finalizeTexture(c, repeatX, repeatY, false);
  });

  return { map, bumpMap };
}

// ─── Mud & Moss Swamp Ground Texture ──────────────────────────────────────────
export function getMudGroundTexture(): THREE.CanvasTexture {
  return cached('mud-ground', () => {
    const [c, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = '#4B3E2E';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 160; i++) {
      const x = hash2d(i, 1) * 512;
      const y = hash2d(i, 2) * 512;
      const r = 12 + hash2d(i, 3) * 44;
      const isMoss = hash2d(i, 4) > 0.45;
      const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(0, isMoss ? 'rgba(72, 102, 58, 0.45)' : 'rgba(54, 42, 30, 0.5)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTexture(c, 8, 8, true);
  });
}

// ─── Interior Wainscot / Plaster Wall Texture ─────────────────────────────────
export function getInteriorWallTexture(style: 'warm' | 'library' | 'lab' = 'warm'): THREE.CanvasTexture {
  return cached(`wall-${style}`, () => {
    const [c, ctx] = makeCanvas(512, 512);
    if (style === 'lab') {
      ctx.fillStyle = '#25353B';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(90, 185, 210, 0.16)';
      ctx.lineWidth = 2;
      for (let x = 0; x <= 512; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 512);
        ctx.stroke();
      }
      for (let y = 0; y <= 512; y += 128) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(64, 210, 195, 0.25)';
      ctx.fillRect(0, 240, 512, 3);
      return finalizeTexture(c, 3, 1, true);
    }

    // Warm plaster upper + timber wainscot lower
    ctx.fillStyle = style === 'library' ? '#4F3D2E' : '#5E4B39';
    ctx.fillRect(0, 0, 512, 320);
    for (let i = 0; i < 90; i++) {
      const x = hash2d(i, 7) * 512;
      const y = hash2d(i, 8) * 320;
      ctx.fillStyle = hash2d(i, 9) > 0.5 ? 'rgba(255,225,185,0.04)' : 'rgba(20,12,6,0.06)';
      ctx.fillRect(x, y, 28, 16);
    }
    // Lower wainscoting
    ctx.fillStyle = '#3E2B1C';
    ctx.fillRect(0, 320, 512, 192);
    ctx.fillStyle = '#6B4D32';
    ctx.fillRect(0, 316, 512, 10);
    for (let x = 16; x < 512; x += 84) {
      ctx.strokeStyle = '#2C1D12';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, 340, 62, 148);
    }
    return finalizeTexture(c, 3, 1, true);
  });
}

// ─── Woven Study / Gallery Carpet Texture ─────────────────────────────────────
export function getRugTexture(variant: 'study' | 'gallery' | 'library' = 'study'): THREE.CanvasTexture {
  return cached(`rug-${variant}`, () => {
    const [c, ctx] = makeCanvas(512, 512);
    const colors = {
      study: { main: '#244636', border: '#8D693A', inner: '#1A3227' },
      gallery: { main: '#5A2727', border: '#B28C4A', inner: '#3E1919' },
      library: { main: '#283E46', border: '#9C7842', inner: '#1D2D34' },
    }[variant];

    ctx.fillStyle = colors.main;
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 18;
    ctx.strokeRect(24, 24, 464, 464);
    ctx.lineWidth = 5;
    ctx.strokeRect(48, 48, 416, 416);
    ctx.fillStyle = colors.inner;
    ctx.fillRect(72, 72, 368, 368);

    // Subtle diamond centerpiece
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(256, 110);
    ctx.lineTo(402, 256);
    ctx.lineTo(256, 402);
    ctx.lineTo(110, 256);
    ctx.closePath();
    ctx.stroke();

    return finalizeTexture(c, 1, 1, true);
  });
}

// ─── Soft Radial Mist / Glow Sprite Texture ───────────────────────────────────
export function getSoftMistTexture(): THREE.CanvasTexture {
  return cached('soft-mist', () => {
    const [c, ctx] = makeCanvas(256, 256);
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0, 'rgba(185, 220, 205, 0.34)');
    grad.addColorStop(0.5, 'rgba(135, 180, 165, 0.14)');
    grad.addColorStop(1, 'rgba(100, 145, 130, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

// ─── Certificate Parchment Canvas Texture ─────────────────────────────────────
export function getCertificateTexture(
  id: string,
  name: string,
  issuer: string,
  category: string
): THREE.CanvasTexture {
  return cached(`cert-${id}`, () => {
    const [c, ctx] = makeCanvas(512, 384);
    ctx.fillStyle = '#EFE6CC';
    ctx.fillRect(0, 0, 512, 384);

    // Ornate double border
    ctx.strokeStyle = '#8C6B32';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, 484, 356);
    ctx.strokeStyle = '#3C5945';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 464, 336);

    // Category header ribbon
    const accent =
      category === 'Cybersecurity' ? '#1E6B47'
        : category === 'Training' ? '#4C2B73'
        : category === 'Networking' ? '#1D4E7A'
        : '#8A5620';
    ctx.fillStyle = accent;
    ctx.fillRect(36, 40, 440, 32);

    ctx.fillStyle = '#F7F2E3';
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(category.toUpperCase(), 256, 62);

    ctx.fillStyle = '#2B2418';
    ctx.font = 'bold 25px Georgia, serif';
    const words = name.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > 26) {
        lines.push(cur.trim());
        cur = w;
      } else {
        cur += ' ' + w;
      }
    }
    if (cur.trim()) lines.push(cur.trim());
    lines.forEach((line, idx) => {
      ctx.fillText(line, 256, 138 + idx * 34);
    });

    ctx.fillStyle = '#6A5B40';
    ctx.font = '18px Inter, sans-serif';
    ctx.fillText(`Issued by ${issuer}`, 256, 252);

    ctx.fillStyle = '#4A3F2A';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Awarded to Aksht Rana', 256, 294);

    // Gold wax seal
    ctx.fillStyle = '#C99A32';
    ctx.beginPath();
    ctx.arc(420, 306, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#825D15';
    ctx.lineWidth = 3;
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

// ─── Procedural Cyber Monitor / Terminal Screen Texture ───────────────────────
export function getMonitorTexture(
  key: string,
  header: string,
  lines: string[],
  accent = '#38E89A',
  bg = '#071712'
): THREE.CanvasTexture {
  return cached(`mon-${key}`, () => {
    const [c, ctx] = makeCanvas(512, 320);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 320);

    // Subtle scanline grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 320; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Header bar
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.16;
    ctx.fillRect(14, 14, 484, 34);
    ctx.globalAlpha = 1;

    ctx.fillStyle = accent;
    ctx.font = 'bold 17px monospace';
    ctx.fillText(header, 24, 37);

    // Log lines / bars
    ctx.font = '14px monospace';
    lines.forEach((l, i) => {
      ctx.fillStyle = i % 2 === 0 ? '#D4F5E4' : accent;
      ctx.fillText(l, 24, 78 + i * 26);
    });

    // Mini telemetry waveform bar at bottom
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 24; x <= 488; x += 18) {
      const y = 276 + Math.sin(x * 0.05 + header.length) * 18;
      if (x === 24) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

// ─── Study Pinboard Texture ───────────────────────────────────────────────────
export function getPinboardTexture(): THREE.CanvasTexture {
  return cached('study-pinboard', () => {
    const [c, ctx] = makeCanvas(512, 320);
    ctx.fillStyle = '#735334';
    ctx.fillRect(0, 0, 512, 320);

    const notes = [
      { x: 26, y: 26, w: 130, h: 100, col: '#F2E5A8', title: 'THREAT DETECTION', body: 'URL · Email · PCAP\nDeepfake Checks' },
      { x: 185, y: 34, w: 140, h: 104, col: '#D6ECE2', title: 'WAZUH SIEM LAB', body: 'Linux Agents\nLog Triage & Rules' },
      { x: 355, y: 24, w: 130, h: 98, col: '#F2D4B6', title: 'B.TECH CSE', body: 'Blue Team Focus\nPython Security Tools' },
      { x: 64, y: 168, w: 165, h: 112, col: '#DCE8F5', title: 'SOC WORKFLOWS', body: 'Alert Investigation\nIncident Response' },
      { x: 274, y: 170, w: 180, h: 112, col: '#EFE2B8', title: 'CERTIFICATIONS', body: 'CEH · LetsDefend\nCisco · THM SOC L1' },
    ];

    // Connection strings
    ctx.strokeStyle = '#C94040';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(90, 44);
    ctx.lineTo(255, 52);
    ctx.lineTo(420, 42);
    ctx.moveTo(255, 52);
    ctx.lineTo(146, 184);
    ctx.lineTo(360, 186);
    ctx.stroke();

    notes.forEach((n) => {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(n.x + 4, n.y + 4, n.w, n.h);
      ctx.fillStyle = n.col;
      ctx.fillRect(n.x, n.y, n.w, n.h);
      ctx.fillStyle = '#201B14';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(n.title, n.x + 10, n.y + 24);
      ctx.font = '11px sans-serif';
      n.body.split('\n').forEach((b, bi) => {
        ctx.fillText(b, n.x + 10, n.y + 48 + bi * 18);
      });
      // Red pin
      ctx.fillStyle = '#D93838';
      ctx.beginPath();
      ctx.arc(n.x + n.w * 0.5, n.y + 8, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

// ─── Open Book Page Canvas Texture (per blog article) ─────────────────────────
export function getBookPageTexture(id: string, title: string, category: string, readingTime?: string): THREE.CanvasTexture {
  return cached(`book-page-${id}`, () => {
    const [c, ctx] = makeCanvas(512, 384);
    ctx.fillStyle = '#F6EDD2';
    ctx.fillRect(0, 0, 512, 384);

    // Center spine crease
    const spineGrad = ctx.createLinearGradient(236, 0, 276, 0);
    spineGrad.addColorStop(0, 'rgba(60,40,20,0)');
    spineGrad.addColorStop(0.5, 'rgba(60,40,20,0.38)');
    spineGrad.addColorStop(1, 'rgba(60,40,20,0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(236, 0, 40, 384);

    // Left page: Category & ornamental emblem
    ctx.strokeStyle = '#9C7B42';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 206, 336);
    ctx.fillStyle = '#2A5942';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(category.split('|')[0].trim().toUpperCase(), 127, 82);
    ctx.fillStyle = '#6A5335';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText(readingTime ? `${readingTime} read` : 'Security Essay', 127, 118);

    // Ornamental diamond on left page
    ctx.strokeStyle = '#2A5942';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(127, 165);
    ctx.lineTo(170, 215);
    ctx.lineTo(127, 265);
    ctx.lineTo(84, 215);
    ctx.closePath();
    ctx.stroke();

    // Right page: Full wrapped article title
    ctx.strokeStyle = '#9C7B42';
    ctx.strokeRect(282, 24, 206, 336);
    ctx.fillStyle = '#221B12';
    ctx.font = 'bold 19px Georgia, serif';
    const words = title.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > 16) {
        lines.push(cur.trim());
        cur = w;
      } else {
        cur += ' ' + w;
      }
    }
    if (cur.trim()) lines.push(cur.trim());
    lines.slice(0, 6).forEach((ln, idx) => {
      ctx.fillText(ln, 385, 86 + idx * 30);
    });

    ctx.fillStyle = '#6D5234';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('CLICK TO READ →', 385, 322);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

// ─── Brass / Oak Doorway Sign Texture ─────────────────────────────────────────
export function getSignTexture(title: string, subtitle?: string, dark = false): THREE.CanvasTexture {
  return cached(`sign-${title}-${subtitle ?? ''}-${dark}`, () => {
    const [c, ctx] = makeCanvas(512, 128);
    ctx.fillStyle = dark ? '#10242B' : '#3C2A1A';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = dark ? '#45C8D8' : '#C99B52';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 112);

    const maxW = 456;
    const upper = title.toUpperCase();
    let titleSize = 34;
    ctx.font = `bold ${titleSize}px Inter, sans-serif`;
    while (titleSize > 20 && ctx.measureText(upper).width > maxW) {
      titleSize -= 2;
      ctx.font = `bold ${titleSize}px Inter, sans-serif`;
    }

    ctx.fillStyle = dark ? '#CFF8FF' : '#F4DFB4';
    ctx.textAlign = 'center';
    ctx.fillText(upper, 256, subtitle ? 58 : 76, maxW);

    if (subtitle) {
      let subSize = 20;
      ctx.font = `${subSize}px monospace`;
      while (subSize > 14 && ctx.measureText(subtitle).width > maxW) {
        subSize -= 1;
        ctx.font = `${subSize}px monospace`;
      }
      ctx.fillStyle = dark ? '#70D8E8' : '#C7A972';
      ctx.fillText(subtitle, 256, 96, maxW);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

// ─── Moonlit Window Exterior Night View Texture ───────────────────────────────
export function getWindowViewTexture(): THREE.CanvasTexture {
  return cached('window-moonlit-view', () => {
    const [c, ctx] = makeCanvas(256, 384);
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 384);
    skyGrad.addColorStop(0, '#0D222B');
    skyGrad.addColorStop(0.55, '#193C47');
    skyGrad.addColorStop(0.85, '#275358');
    skyGrad.addColorStop(1, '#122923');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 256, 384);

    // Pale glowing moon & halo
    const moonGlow = ctx.createRadialGradient(184, 82, 8, 184, 82, 72);
    moonGlow.addColorStop(0, 'rgba(232, 248, 255, 0.95)');
    moonGlow.addColorStop(0.35, 'rgba(154, 214, 232, 0.45)');
    moonGlow.addColorStop(1, 'rgba(25, 60, 71, 0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(90, 0, 166, 170);
    ctx.fillStyle = '#EAF7FF';
    ctx.beginPath();
    ctx.arc(184, 82, 22, 0, Math.PI * 2);
    ctx.fill();

    // Faint night stars
    ctx.fillStyle = '#D8F0FF';
    [[34, 42], [72, 28], [116, 66], [48, 108], [220, 40], [142, 34]].forEach(([sx, sy]) => {
      ctx.fillRect(sx, sy, 3, 3);
    });

    // Distant swamp tree silhouettes
    ctx.fillStyle = '#0B1D19';
    ctx.beginPath();
    ctx.moveTo(0, 384);
    ctx.lineTo(0, 290);
    ctx.lineTo(35, 220);
    ctx.lineTo(68, 285);
    ctx.lineTo(105, 240);
    ctx.lineTo(148, 300);
    ctx.lineTo(192, 215);
    ctx.lineTo(232, 280);
    ctx.lineTo(256, 255);
    ctx.lineTo(256, 384);
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });
}

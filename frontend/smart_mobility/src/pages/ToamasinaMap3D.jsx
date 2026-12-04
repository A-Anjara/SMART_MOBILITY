import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { API_URL } from "../config/api";

/**
 * Maquette 3D – les 5 arrondissements de Toamasina I et leurs fokontany
 * positionnés selon les cartes du PDF (Atlas électoral INSTAT/SACEM/CENI).
 */

const YEL = 0xfde047, RED = 0xef4444, ORA = 0xf97316, NAVY = 0x0f172a, BG = 0xfffdf9;
const PALETTE = [YEL, RED, ORA, NAVY];
const FOK_PALETTE = [0xffffff, 0xfef08a, 0xffedd5, 0xe0f2fe, 0xf1f5f9, 0xfce7f3];

// Chaque fokontany : { name, rx, ry }
// rx : 0 (Ouest) -> 1 (Est) ; ry : 0 (Nord) -> 1 (Sud) sur l'emprise de l'arrondissement.
// [nom, polygone, fokontanyCount, bureauxCount, electeursCount, fokontanyItems]
const ARRS = [
  [
    "Ankirihiry",
    [
      [44, 2], [56, 2], [58, 16], [66, 30], [74, 44],
      [62, 48], [50, 52], [38, 44], [24, 54], [20, 44],
      [34, 30], [42, 18],
    ],
    38, 110, 61728,
    [
      // Nord / Nord-Est (Analamboanio, Ambohijafy Nord/Sud, Salazamay)
      { name: "Analamboanio", rx: 0.78, ry: 0.14 },
      { name: "Ambohijafy Nord", rx: 0.45, ry: 0.16 },
      { name: "Ambohijafy Sud", rx: 0.48, ry: 0.30 },
      { name: "Salazamay Nord", rx: 0.76, ry: 0.36 },
      { name: "Salazamay Sud", rx: 0.80, ry: 0.52 },
      // Centre / Ouest / Est (Andranomadio, Mangarano I/II, Cité Haras, Morafeno)
      { name: "Ankirihiry Nord", rx: 0.55, ry: 0.25 },
      { name: "Andranomadio", rx: 0.52, ry: 0.52 },
      { name: "Mangarano I", rx: 0.26, ry: 0.54 },
      { name: "Mangarano II", rx: 0.22, ry: 0.72 },
      { name: "Cité Haras", rx: 0.36, ry: 0.66 },
      { name: "Morafeno", rx: 0.64, ry: 0.66 },
      { name: "Ampangalana", rx: 0.66, ry: 0.44 },
      { name: "Analakininina", rx: 0.62, ry: 0.80 },
      // Sud (Ankirihiry Sud, Mangarivotra Nord)
      { name: "Ankirihiry Sud", rx: 0.44, ry: 0.84 },
      { name: "Mangarivotra Nord", rx: 0.30, ry: 0.86 },
    ],
  ],
  [
    "Morarano",
    [
      [20, 44], [24, 54], [38, 44], [50, 52], [44, 66],
      [36, 78], [22, 70], [10, 62],
    ],
    26, 71, 39170,
    [
      // Nord / Ouest (Morarano I-IV, Ambalakisoa)
      { name: "Morarano I", rx: 0.32, ry: 0.22 },
      { name: "Morarano II", rx: 0.54, ry: 0.26 },
      { name: "Ambalakisoa", rx: 0.20, ry: 0.38 },
      { name: "Morarano III", rx: 0.46, ry: 0.46 },
      { name: "Morarano IV", rx: 0.66, ry: 0.48 },
      // Centre / Est (Ambolomadinika I-V)
      { name: "Ambolomadinika I", rx: 0.34, ry: 0.58 },
      { name: "Ambolomadinika II", rx: 0.56, ry: 0.62 },
      { name: "Ambolomadinika III", rx: 0.74, ry: 0.66 },
      { name: "Ambolomadinika IV", rx: 0.44, ry: 0.76 },
      { name: "Ambolomadinika V", rx: 0.64, ry: 0.80 },
      // Sud / Sud-Est (Tanambao Verrerie, Mangarivotra Sud)
      { name: "Tanambao Verrerie", rx: 0.28, ry: 0.76 },
      { name: "Mangarivotra Sud", rx: 0.54, ry: 0.90 },
    ],
  ],
  [
    "Tanambao V",
    [
      [50, 52], [62, 48], [74, 44], [82, 54], [70, 64],
      [56, 70], [44, 66],
    ],
    34, 54, 25998,
    [
      // Nord / Nord-Ouest (Tanamakoa, Ambalalaka Poudrette, Tanambao V)
      { name: "Tanamakoa", rx: 0.32, ry: 0.24 },
      { name: "Ambalalaka Poudrette", rx: 0.20, ry: 0.48 },
      { name: "Tanambao V", rx: 0.54, ry: 0.26 },
      // Nord-Est / Est (Cité Immobilière, Cité Provinciale)
      { name: "Cité Immobilière", rx: 0.78, ry: 0.28 },
      { name: "Cité Provinciale", rx: 0.82, ry: 0.54 },
      // Centre / Sud (Béryl Rose, Béryl Rouge, Ambolomadinika)
      { name: "Béryl Rose", rx: 0.38, ry: 0.62 },
      { name: "Ambolomadinika", rx: 0.60, ry: 0.56 },
      { name: "Béryl Rouge", rx: 0.58, ry: 0.80 },
    ],
  ],
  [
    "Ambodimanga",
    [
      [74, 44], [82, 54], [95, 52], [90, 64], [78, 70],
      [70, 64],
    ],
    19, 27, 13777,
    [
      // Ouest / Nord-Ouest (Anjoma Ambalabe, Anjoma MPF-Est/Sud, Béryl-Rose Bazar Kely)
      { name: "Anjoma Ambalabe", rx: 0.20, ry: 0.24 },
      { name: "Anjoma MPF-Est", rx: 0.36, ry: 0.28 },
      { name: "Anjoma MPF-Sud", rx: 0.26, ry: 0.52 },
      { name: "Béryl-Rose Bazar Kely", rx: 0.16, ry: 0.74 },
      // Centre (Tanambao I/II, Bazar-Be, Cité Douanes)
      { name: "Tanambao II", rx: 0.46, ry: 0.22 },
      { name: "Tanambao I", rx: 0.52, ry: 0.44 },
      { name: "Bazar-Be", rx: 0.42, ry: 0.68 },
      { name: "Cité Douanes", rx: 0.60, ry: 0.64 },
      // Est / Sud-Est (Cité Procoops, Duplex, Marabout, Mangues, Ampasimazava Est/Ouest)
      { name: "Cité Procoops", rx: 0.68, ry: 0.26 },
      { name: "Cité Duplex", rx: 0.84, ry: 0.24 },
      { name: "Cité Marabout", rx: 0.74, ry: 0.46 },
      { name: "Cité des Mangues", rx: 0.88, ry: 0.46 },
      { name: "Ampasimazava-Ouest", rx: 0.68, ry: 0.80 },
      { name: "Ampasimazava-Est", rx: 0.84, ry: 0.74 },
    ],
  ],
  [
    "Anjoma",
    [
      [44, 66], [56, 70], [70, 64], [78, 70], [64, 82],
      [46, 94], [28, 98], [24, 90], [36, 78],
    ],
    21, 46, 21761,
    [
      // Nord / Nord-Est (Androranga, Cité Canada, Dépôt Analakininina)
      { name: "Androranga", rx: 0.26, ry: 0.22 },
      { name: "Cité Canada", rx: 0.54, ry: 0.22 },
      { name: "Dépôt Analakininina", rx: 0.80, ry: 0.34 },
      // Centre / Sud (Tanamborozano-Ouest, Tanamborozano-Est, Anjoma I)
      { name: "Tanamborozano-Ouest", rx: 0.32, ry: 0.54 },
      { name: "Tanamborozano-Est", rx: 0.64, ry: 0.54 },
      { name: "Anjoma I", rx: 0.46, ry: 0.82 },
    ],
  ],
];

const sameP = (a, b) => a[0] === b[0] && a[1] === b[1];
const ADJ = ARRS.map((a, i) =>
  ARRS.map((b, j) => i !== j && a[1].filter((p) => b[1].some((q) => sameP(p, q))).length >= 2)
);
const COLOR_OF = (() => {
  const res = new Array(ARRS.length).fill(-1);
  [...ARRS.keys()]
    .sort((a, b) => ADJ[b].filter(Boolean).length - ADJ[a].filter(Boolean).length)
    .forEach((i) => {
      const used = ADJ[i].map((v, j) => (v ? res[j] : -1));
      res[i] = [0, 1, 2, 3].find((k) => !used.includes(k)) ?? 0;
    });
  return res;
})();

const S = 0.18, C0 = 50, FLAT = -Math.PI / 2;
const DEFAULT_CAM_POS = new THREE.Vector3(0, 24, 14);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0);

const toWorldXZ = (p) => [(p[0] - C0) * S, (p[1] - C0) * S];
const toShape = (pts) => new THREE.Shape(pts.map((p) => new THREE.Vector2((p[0] - C0) * S, -(p[1] - C0) * S)));

// Rétrécit un polygone pour laisser un espace net entre les bordures
function shrinkPolygon(pts, worldMargin) {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const marginData = worldMargin / S;

  return pts.map((p) => {
    const dx = p[0] - cx;
    const dy = p[1] - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const ratio = Math.max(0.5, (dist - marginData) / dist);
    return [cx + dx * ratio, cy + dy * ratio];
  });
}


// Test point-in-polygon (2D ray-casting)
function pointInPoly(pt, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect =
      yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// Projette un point vers l'intérieur du polygone si nécessaire
function clampToPoly(pt, poly, cx, cy) {
  if (pointInPoly(pt, poly)) return pt;
  let best = [cx, cy];
  for (let t = 0.85; t >= 0.05; t -= 0.1) {
    const cand = [cx + (pt[0] - cx) * t, cy + (pt[1] - cy) * t];
    if (pointInPoly(cand, poly)) {
      best = cand;
      break;
    }
  }
  return best;
}

function getPolygonRadius(pts, cx, cy) {
  const [wx0, wz0] = toWorldXZ([cx, cy]);
  let maxR = 2.5;
  for (const p of pts) {
    const [wx, wz] = toWorldXZ(p);
    const d = Math.hypot(wx - wx0, wz - wz0);
    if (d > maxR) maxR = d;
  }
  return maxR;
}

// Garde la partie du polygone plus proche de `a` que de `b` (demi-plan médiateur)
function clipHalfPlane(poly, a, b) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const nx = b[0] - a[0], ny = b[1] - a[1];
  const side = (p) => (p[0] - mx) * nx + (p[1] - my) * ny;
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const sp = side(p), sq = side(q);
    if (sp <= 0) out.push(p);
    if ((sp < 0 && sq > 0) || (sp > 0 && sq < 0)) {
      const t = sp / (sp - sq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return out.filter((p, i) => {
    const o = out[(i + out.length - 1) % out.length];
    return Math.hypot(p[0] - o[0], p[1] - o[1]) > 1e-6;
  });
}

// Chaque fokontany = cellule de Voronoï autour de son point, découpée dans l'arrondissement :
// les cellules se touchent sans se chevaucher et remplissent tout l'arrondissement.
function buildFokontanyCells(pts, items) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const spanX = Math.max(4, maxX - minX);
  const spanY = Math.max(4, maxY - minY);
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;

  const seeds = items.map((item) =>
    clampToPoly([minX + item.rx * spanX, minY + item.ry * spanY], pts, cx, cy)
  );

  return items.map((item, k) => {
    let poly = pts;
    seeds.forEach((s, j) => {
      if (j !== k && poly.length >= 3) poly = clipHalfPlane(poly, seeds[k], s);
    });
    if (poly.length < 3) {
      const [px, py] = seeds[k];
      poly = [[px - 1, py - 1], [px + 1, py - 1], [px, py + 1]];
    }
    return { name: item.name, poly, labelPt: seeds[k] };
  });
}

const fmt = (n) => n.toLocaleString("fr-FR");
const hex = (n) => `#${n.toString(16).padStart(6, "0")}`;
const TOTAL_ELEC = ARRS.reduce((s, a) => s + a[4], 0);

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800";

const statsText = (i) =>
  `${ARRS[i][0]} · ${ARRS[i][5].length} fokontany représentés sur ${ARRS[i][2]} · ${ARRS[i][3]} bureaux de vote · ${fmt(ARRS[i][4])} électeurs`;

/**
 * Props (inchangées) :
 *  - transparent : fond transparent (pour la page d'accueil)
 *  - onHover     : (texte | null) => void — texte décrivant l'élément survolé
 *  - onSelectArr : (arrondissement | null) => void
 *  - labels      : afficher les noms sur la carte
 *
 * Évènement window "toamasina-reset-arr" toujours pris en charge.
 */
export default function ToamasinaMap3D({ transparent = false, onHover, onSelectArr, labels = true }) {
  const hostRef = useRef(null);
  const hoverCb = useRef(onHover);
  hoverCb.current = onHover;
  const selectCb = useRef(onSelectArr);
  selectCb.current = onSelectArr;
  const labelsRef = useRef(labels);
  labelsRef.current = labels;

  const [selectedArrIdx, setSelectedArrIdx] = useState(-1);
  const [hoveredFok, setHoveredFok] = useState(null); // survol souris / focus clavier
  const [pinnedFok, setPinnedFok] = useState(null); // fokontany choisi (clic ou toucher)
  const [hintVisible, setHintVisible] = useState(true);
  const [noGL, setNoGL] = useState(false);

  const selectedRef = useRef(-1);
  const activeFokRef = useRef(null);
  const activeFok = hoveredFok ?? pinnedFok;
  activeFokRef.current = activeFok;
  const apiRef = useRef({ focus: () => {} });
  

  const pinFok = useCallback((name) => setPinnedFok((p) => (p === name ? null : name)), []);

  // Point d'entrée unique pour changer d'arrondissement (carte, boutons, clavier)
  const selectArr = useCallback((i) => {
    selectedRef.current = i;
    setSelectedArrIdx(i);
    setPinnedFok(null);
    setHoveredFok(null);
    apiRef.current.focus(i);
    if (i >= 0) {
      const [name, , fokCount, burCount, elecCount, items] = ARRS[i];
      selectCb.current?.({ name, fokCount, burCount, elecCount, fokList: items.map((x) => x.name) });
    } else {
      selectCb.current?.(null);
    }
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: transparent });
    } catch {
      setNoGL(true); // la liste d'arrondissements reste utilisable
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const camK = reduce ? 1 : 0.12;
    const liftK = reduce ? 1 : 0.18;
    const fadeK = reduce ? 1 : 0.2;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    if (!transparent) scene.background = new THREE.Color(BG);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    camera.position.copy(DEFAULT_CAM_POS);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.minDistance = 4;
    controls.maxDistance = 45;
    controls.maxPolarAngle = Math.PI / 2.1;
    controls.minPolarAngle = 0.25;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xddd6c8, 0.8));
    const sun = new THREE.DirectionalLight(0xffffff, 0.85);
    sun.position.set(-10, 20, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 });
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      transparent ? new THREE.ShadowMaterial({ opacity: 0.18 }) : new THREE.MeshStandardMaterial({ color: BG })
    );
    ground.rotation.x = FLAT;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    scene.add(ground);

    const disposables = [];
    const meshes = [];
    const arrMeta = [];
    const subCellGroups = [];

    const lblLayer = document.createElement("div");
    lblLayer.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
    host.appendChild(lblLayer);
    const lbls = [];
    const fokLblGroups = [];

    const desiredCamPos = DEFAULT_CAM_POS.clone();
    const desiredTarget = DEFAULT_TARGET.clone();
    let narrow = false;

    const syncZoomTarget = (idx) => {
      if (idx < 0) {
        desiredTarget.copy(DEFAULT_TARGET);
        desiredCamPos.copy(DEFAULT_CAM_POS);
        return;
      }
      const meta = arrMeta[idx];
      const w = host.clientWidth || 1, h = host.clientHeight || 1;
      const aspect = w / h;
      const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      // Espace réellement libre : la fiche occupe la droite (bureau) ou le bas (mobile)
      const panelW = narrow ? 0 : 340;
      const availW = w - panelW;
      const availH = narrow ? h * 0.5 : h - 80;
      const frac = Math.min(availH / h, (aspect * availW) / w);
      const dist = THREE.MathUtils.clamp((meta.radius * 1.25) / (tanV * frac), 9, 34);
      const visW = 2 * dist * tanV * aspect;
      const visH = 2 * dist * tanV;
      const shiftX = (panelW / 2 / w) * visW; // décale l'arrondissement vers la gauche
      const shiftZ = ((h - availH) / 2 / h) * visH; // et vers le haut
      desiredTarget.set(meta.wx + shiftX, 0.6, meta.wz + shiftZ);
      desiredCamPos.set(meta.wx + shiftX, dist * 0.81, meta.wz + shiftZ + dist * 0.59);
    };
    apiRef.current.focus = syncZoomTarget;

    ARRS.forEach((a, i) => {
      const [name, pts, fokCount, burCount, elecCount, fokItems] = a;
      const fokList = fokItems.map((x) => x.name);
      const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
      const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
      const [wx, wz] = toWorldXZ([cx, cy]);
      const radius = getPolygonRadius(pts, cx, cy);
      arrMeta.push({ wx, wz, radius });

         const basePoly = shrinkPolygon(pts, 0.04);
   const bGeo = new THREE.ExtrudeGeometry(toShape(basePoly), { depth: 0.35, bevelEnabled: false });
   const bMat = new THREE.MeshStandardMaterial({ color: NAVY });
   const b = new THREE.Mesh(bGeo, bMat);
   b.rotation.x = FLAT;
   b.castShadow = b.receiveShadow = true;
   scene.add(b);

   const inset = shrinkPolygon(pts, 0.11);
   const geo = new THREE.ExtrudeGeometry(toShape(inset), {
     depth: 0.45, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2,
   });


      const col = PALETTE[COLOR_OF[i]];
      const mats = [
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.55, emissive: col, emissiveIntensity: 0 }),
        new THREE.MeshStandardMaterial({ color: NAVY, roughness: 0.7 }),
      ];
      const m = new THREE.Mesh(geo, mats);
      m.rotation.x = FLAT;
      m.position.y = 0.35;
      m.castShadow = m.receiveShadow = true;
      m.userData = { i, name, fokCount, burCount, elecCount, fokList };
      scene.add(m);
      meshes.push(m);
      disposables.push(bGeo, bMat, geo, ...mats);

      const subGroup = new THREE.Group();
      subGroup.visible = false;
      const cells = buildFokontanyCells(inset, fokItems);
      const fokLblItems = [];

      cells.forEach((cell, fIdx) => {
        const fokName = cell.name;
        // Face colorée rétrécie + socle noir légèrement plus bas : le socle dessine le contour
        // (même principe que la séparation entre arrondissements).
      const fokBasePoly = shrinkPolygon(cell.poly, 0.03);
      const topPoly = shrinkPolygon(cell.poly, 0.08);
      const fGeo = new THREE.ExtrudeGeometry(toShape(topPoly), { depth: 0.14, bevelEnabled: false });
      const oGeo = new THREE.ExtrudeGeometry(toShape(fokBasePoly), { depth: 0.11, bevelEnabled: false });

        const oMat = new THREE.MeshStandardMaterial({ color: NAVY, roughness: 0.7 });
        const cellColor = FOK_PALETTE[fIdx % FOK_PALETTE.length];
        const fMat = new THREE.MeshStandardMaterial({
          color: cellColor,
          emissive: cellColor,
          emissiveIntensity: 0.08,
          roughness: 0.45,
        });
        const fMesh = new THREE.Mesh(fGeo, fMat);
        fMesh.rotation.x = FLAT;
        fMesh.position.y = 0.84;
        fMesh.userData = { arrIdx: i, fokName, fokIdx: fIdx, baseColor: cellColor };
        const outline = new THREE.Mesh(oGeo, oMat);
        outline.userData = fMesh.userData; // un clic sur le contour compte pour le fokontany
        fMesh.add(outline);
        subGroup.add(fMesh);
        disposables.push(fGeo, fMat, oGeo, oMat);

        const elFok = document.createElement("div");
        elFok.textContent = `${fIdx + 1}. ${fokName}`;
        elFok.style.cssText =
          "position:absolute;left:0;top:0;display:none;font:700 10px/1.1 system-ui,sans-serif;" +
          "color:#0F172A;background:rgba(255,253,249,0.95);border:1px solid #0F172A;" +
          "padding:2px 5px;border-radius:3px;white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,0.12)";
        lblLayer.appendChild(elFok);

        const [lwx, lwz] = toWorldXZ(cell.labelPt);
        fokLblItems.push({ el: elFok, fokName, pos: new THREE.Vector3(lwx, 1.05, lwz) });
      });

      scene.add(subGroup);
      subCellGroups.push(subGroup);
      fokLblGroups.push(fokLblItems);

      const d = document.createElement("div");
      d.textContent = name;
      d.style.cssText =
        "position:absolute;left:0;top:0;font:800 12px/1.1 system-ui,sans-serif;color:#0F172A;background:#FFFDF9;" +
        "border:1.5px solid #0F172A;padding:3px 7px;border-radius:3px;white-space:nowrap";
      lblLayer.appendChild(d);
      lbls.push({ el: d, pos: new THREE.Vector3(wx, 0.95, wz) });
    });

    const ray = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let hover = -1, down = null, lastReported;

    const setPointerNDC = (e) => {
      const r = renderer.domElement.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
    };
    const pickArr = (e) => {
      setPointerNDC(e);
      const h = ray.intersectObjects(meshes)[0];
      return h ? h.object.userData.i : -1;
    };
    const pickFok = (e) => {
      const curSel = selectedRef.current;
      if (curSel < 0) return null;
      setPointerNDC(e);
      const h = ray.intersectObjects(subCellGroups[curSel].children)[0];
      return h ? h.object.userData.fokName : null;
    };

    const el = renderer.domElement;
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return; // pas de survol au toucher
      hover = pickArr(e);
      const fok = pickFok(e);
      setHoveredFok(fok);
      if (!down) el.style.cursor = hover >= 0 || fok ? "pointer" : "grab";
    };
    const onLeave = () => {
      hover = -1;
      setHoveredFok(null);
    };
    const onDown = (e) => {
      down = [e.clientX, e.clientY];
      setHintVisible(false);
      el.style.cursor = "grabbing";
    };
    const onUp = (e) => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) {
        const fok = pickFok(e);
        if (fok) {
          // Cliquer un fokontany le met en évidence sans quitter l'arrondissement
          pinFok(fok);
        } else {
          const clicked = pickArr(e);
          if (clicked !== selectedRef.current) selectArr(clicked);
          else setPinnedFok(null);
        }
      }
      down = null;
      el.style.cursor = hover >= 0 ? "pointer" : "grab";
    };

    el.style.cursor = "grab";
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);

    const resize = () => {
      const w = host.clientWidth || 1, h = host.clientHeight || 1;
      narrow = w < 640;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (selectedRef.current >= 0) syncZoomTarget(selectedRef.current);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    // Ne rien dessiner quand la carte est hors écran ou l'onglet masqué
    let visible = true;
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
    });
    io.observe(host);

    const v = new THREE.Vector3();
    let raf;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;

      const curSel = selectedRef.current;
      const curFok = activeFokRef.current;

      controls.target.lerp(desiredTarget, camK);
      camera.position.lerp(desiredCamPos, camK);

      meshes.forEach((m) => {
        const i = m.userData.i;
        const on = i === hover || i === curSel;
        const targetY = 0.35 + (i === hover ? 0.25 : i === curSel ? 0.18 : 0);
        m.position.y += (targetY - m.position.y) * liftK;

        const subGrp = subCellGroups[i];
        if (subGrp) {
          subGrp.visible = i === curSel;
          subGrp.position.y = m.position.y - 0.35;
          if (i === curSel) {
            subGrp.children.forEach((fMesh) => {
              const isOn = curFok && fMesh.userData.fokName === curFok;
              fMesh.material.emissiveIntensity += ((isOn ? 0.45 : 0.08) - fMesh.material.emissiveIntensity) * fadeK;
              fMesh.scale.y += ((isOn ? 1.45 : 1.0) - fMesh.scale.y) * fadeK;
            });
          }
        }

        const mat = m.material[0];
        mat.emissiveIntensity += ((on ? 0.3 : 0) - mat.emissiveIntensity) * fadeK;
      });

      // On ne signale que le survol : la sélection a sa propre fiche.
      const msg =
        curSel >= 0 && curFok ? `Fokontany ${curFok} · ${ARRS[curSel][0]}` : hover >= 0 ? statsText(hover) : null;
      if (msg !== lastReported) {
        lastReported = msg;
        hoverCb.current?.(msg);
      }

      controls.update();
      const w = host.clientWidth, h = host.clientHeight;
      const showArrLabels = labelsRef.current && curSel < 0;

      lbls.forEach((l, k) => {
        if (!showArrLabels) {
          l.el.style.display = "none";
          return;
        }
        v.copy(l.pos);
        v.y += meshes[k].position.y - 0.35;
        v.project(camera);
        l.el.style.transform = `translate(-50%,-50%) translate(${(v.x * 0.5 + 0.5) * w}px,${(-v.y * 0.5 + 0.5) * h}px)`;
        l.el.style.display = v.z < 1 ? "" : "none";
      });

      fokLblGroups.forEach((items, arrIdx) => {
        const isActive = arrIdx === curSel;
        items.forEach((item) => {
        // Seule l'étiquette du fokontany survolé (ou choisi) s'affiche
         const on = isActive && curFok === item.fokName;
         if (!on) {
           item.el.style.display = "none";
           return;
         }
         const arrName = ARRS[arrIdx][0].trim().toLowerCase();
         const fokTarget = item.fokName.trim().toLowerCase();
         const nbVeh = vehiculesRef.current.filter(
           (vh) =>
             (vh.arrondissement || "").trim().toLowerCase().includes(arrName) &&
             (vh.fokontany || "").trim().toLowerCase() === fokTarget
         ).length;
  
         item.el.textContent = `${item.fokName} · ${nbVeh} véh.`;
         v.copy(item.pos);

          v.y += meshes[arrIdx].position.y - 0.35;
          v.project(camera);
          item.el.style.background = on ? "#fde047" : "rgba(255,253,249,0.95)";
          item.el.style.transform = `translate(-50%,-50%) translate(${(v.x * 0.5 + 0.5) * w}px,${(-v.y * 0.5 + 0.5) * h}px) scale(${on ? 1.08 : 1})`;
          item.el.style.display = v.z < 1 ? "" : "none";
        });
      });

      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      ground.geometry.dispose();
      ground.material.dispose();
      renderer.dispose();
      host.removeChild(renderer.domElement);
      host.removeChild(lblLayer);
      apiRef.current.focus = () => {};
      hoverCb.current?.(null);
    };
  }, [transparent, selectArr, pinFok]);

  // VEHICULES API INTEGRATION
  const [vehicules, setVehicules] = useState([]);
  const [loadingVehicules, setLoadingVehicules] = useState(true);
  const vehiculesRef = useRef([]);
  vehiculesRef.current = vehicules;

  useEffect(() => {
    let isMounted = true;
    fetch(`${API_URL}/api/vehicules/`)
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) => {
        if (isMounted) setVehicules(data.vehicules || []);
      })
      .catch((err) => console.error("Erreur chargement résumé véhicules:", err))
      .finally(() => {
        if (isMounted) setLoadingVehicules(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);



  // Compatibilité : réinitialisation depuis l'extérieur
  useEffect(() => {
    const onReset = () => selectArr(-1);
    window.addEventListener("toamasina-reset-arr", onReset);
    return () => window.removeEventListener("toamasina-reset-arr", onReset);
  }, [selectArr]);

      const activeArr = selectedArrIdx >= 0 ? ARRS[selectedArrIdx] : null;

  const arrStats = (() => {
  if (!activeArr) {
    return { scopeLabel: "Arrondissement", scopeName: "", total: 0, tukTuks: 0, cycloPousses: 0, expires: 0, part: 0 };
  }
  const targetArr = activeArr[0].trim().toLowerCase();
  const arrList = vehicules.filter((v) =>
    (v.arrondissement || "").trim().toLowerCase().includes(targetArr)
  );

  // Si un fokontany est cliqué (pinnedFok), on filtre uniquement sur ce fokontany
  const list = pinnedFok
    ? arrList.filter((v) => (v.fokontany || "").trim().toLowerCase() === pinnedFok.trim().toLowerCase())
    : arrList;

  const tukTuks = list.filter((v) => v.type === "TUK_TUK").length;
  const cycloPousses = list.filter((v) => v.type === "CYCLO_POUSSE").length;
  const expires = list.filter((v) => v.statusKey === "expired").length;
  const part = vehicules.length > 0 ? Math.round((list.length / vehicules.length) * 100) : 0;

  return {
    scopeLabel: pinnedFok ? `Fokontany · ${activeArr[0]}` : "Arrondissement",
    scopeName: pinnedFok || activeArr[0],
    total: list.length,
    tukTuks,
    cycloPousses,
    expires,
    part,
  };
})();



  const chipBase = `inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors duration-150 motion-reduce:transition-none ${FOCUS}`;

  return (
    <div
      className="relative h-full w-full"
      onKeyDown={(e) => {
        if (e.key === "Escape" && selectedRef.current >= 0) selectArr(-1);
      }}
    >
      {/* Canvas + étiquettes : décoratifs pour les lecteurs d'écran, les boutons ci-dessous font foi */}
      <div ref={hostRef} aria-hidden="true" className="absolute inset-0" />

      {noGL && (
        <p
          role="status"
          className="absolute inset-x-6 top-1/3 text-center text-sm font-semibold text-slate-700"
        >
          La vue 3D n’est pas disponible sur cet appareil. Choisissez un arrondissement ci-dessous pour
          consulter ses chiffres.
        </p>
      )}

      {hintVisible && !noGL && !activeArr && (
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[4.25rem] mx-auto w-fit max-w-[90%] rounded-full bg-white/75 px-3 py-1 text-center text-xs font-semibold text-slate-700"
        >
          Glissez pour tourner, molette ou pincement pour zoomer
        </p>
      )}

            {activeArr && (
        <aside
          role="region"
          aria-label={`Détails de l’arrondissement ${activeArr[0]}`}
          className="absolute inset-x-2 bottom-[4.25rem] z-10 flex max-h-[48%] flex-col overflow-hidden rounded-2xl border border-slate-300/80 bg-[#FFFDF9]/95 p-4 text-[#334155] shadow-lg backdrop-blur sm:inset-x-auto sm:bottom-auto sm:right-3 sm:top-3 sm:max-h-[calc(100%-5.5rem)] sm:w-80"
        >
          {/* En-tête */}
                 
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {arrStats.scopeLabel}
              </span>
              <h3 className="text-lg font-extrabold leading-tight text-[#334155]">
                {arrStats.scopeName}
              </h3>
              {pinnedFok && (
                <button
                  type="button"
                  onClick={() => setPinnedFok(null)}
                  className="mt-1 inline-flex items-center gap-1 rounded bg-slate-200/80 px-2 py-0.5 text-[11px] font-bold text-[#334155] hover:bg-[#FDE047]"
                >
                  ← Tout {activeArr[0]}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => selectArr(-1)}
              aria-label="Fermer et revenir à la vue d’ensemble"
              className={`-mr-1 -mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-base font-bold hover:bg-slate-200/70 ${FOCUS}`}
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>


          {/* Compteur global + répartition */}
          <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">Total recensé</span>
              <span className="rounded-full bg-[#FDE047] px-2.5 py-0.5 text-xs font-extrabold text-[#334155]">
                {loadingVehicules
                  ? "Chargement..."
                  : `${arrStats.total} véhicule${arrStats.total > 1 ? "s" : ""}`}
              </span>
            </div>

            <dl className="mt-2.5 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-[#FFFDF9] p-2 ring-1 ring-slate-200/80">
                <dt className="text-[11px] font-medium text-slate-500">Tuk-Tuks (Bajaj)</dt>
                <dd className="mt-0.5 text-lg font-extrabold tabular-nums text-[#334155]">
                  {loadingVehicules ? "—" : arrStats.tukTuks}
                </dd>
              </div>
              <div className="rounded-lg bg-[#FFFDF9] p-2 ring-1 ring-slate-200/80">
                <dt className="text-[11px] font-medium text-slate-500">Cyclo-pousses</dt>
                <dd className="mt-0.5 text-lg font-extrabold tabular-nums text-[#334155]">
                  {loadingVehicules ? "—" : arrStats.cycloPousses}
                </dd>
              </div>
            </dl>

            {/* Alerte expirés si > 0 */}
            {!loadingVehicules && arrStats.expires > 0 && (
              <div className="mt-2 flex items-center justify-between rounded-lg bg-[#F87171]/15 px-2.5 py-1.5 text-xs font-bold text-[#991B1B]">
                <span>Dossiers expirés</span>
                <span className="rounded bg-[#F87171] px-1.5 py-0.5 text-[11px] font-extrabold text-white">
                  {arrStats.expires}
                </span>
              </div>
            )}
          </div>

          {/* Barre de proportion par rapport au parc de Toamasina I */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Part du parc Toamasina I</span>
              <span className="font-bold tabular-nums text-[#334155]">
                {loadingVehicules ? "—" : `${arrStats.part} %`}
              </span>
            </div>
            <div aria-hidden="true" className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-[#334155] transition-all duration-300"
                style={{ width: `${arrStats.part}%` }}
              />
            </div>
          </div>

          {/* Liste des Fokontany */}
          <p className="mt-3 text-xs font-semibold text-slate-500">
            Fokontany ({activeArr[5].length} sur {activeArr[2]})
          </p>

          <ol className="mt-1.5 min-h-0 flex-1 space-y-0.5 overflow-y-auto text-sm">
            {activeArr[5].map((fokItem, idx) => {
              const fok = fokItem.name;
              const on = activeFok === fok;
              return (
                <li key={fok}>
                  <button
                    type="button"
                    aria-pressed={pinnedFok === fok}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setHoveredFok(fok)}
                    onPointerLeave={(e) => e.pointerType === "mouse" && setHoveredFok(null)}
                    onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHoveredFok(fok)}
                    onBlur={() => setHoveredFok(null)}
                    onClick={() => pinFok(fok)}
                    className={`flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2 text-left transition-colors duration-150 motion-reduce:transition-none ${
                      on ? "bg-[#FDE047] font-bold" : "hover:bg-slate-200/60"
                    } ${FOCUS}`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#334155] text-[10px] font-bold text-white"
                    >
                      {idx + 1}
                    </span>
                    <span className="truncate">{fok}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
      )}


      {/* Navigation par boutons : accessible au clavier, au toucher et sans WebGL */}
      <nav aria-label="Arrondissements de Toamasina I" className="absolute inset-x-0 bottom-0 z-10">
        <div className="flex gap-2 overflow-x-auto px-2 pb-2 pt-1">
          <button
            type="button"
            aria-pressed={selectedArrIdx < 0}
            onClick={() => selectArr(-1)}
            className={`${chipBase} ml-auto ${
              selectedArrIdx < 0
                ? "border-slate-800 bg-slate-800 text-white"
                : "border-slate-300/80 bg-white/85 text-slate-800 hover:bg-white"
            }`}
          >
            Vue d’ensemble
          </button>
          {ARRS.map((a, i) => (
            <button
              key={a[0]}
              type="button"
              aria-pressed={selectedArrIdx === i}
              onClick={() => selectArr(i)}
              className={`${chipBase} ${i === ARRS.length - 1 ? "mr-auto" : ""} ${
                selectedArrIdx === i
                  ? "border-slate-800 bg-slate-800 text-white"
                  : "border-slate-300/80 bg-white/85 text-slate-800 hover:bg-white"
              }`}
            >
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full ring-1 ring-slate-800/40"
                style={{ background: hex(PALETTE[COLOR_OF[i]]) }}
              />
              {a[0]}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
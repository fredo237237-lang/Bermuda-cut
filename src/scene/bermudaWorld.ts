import * as THREE from "three";
import type { BermudaLocation, LightingPreset } from "../data/bermuda";
import { createClockFaceTexture, createGroundTexture } from "./textures";

export interface BermudaWorld {
  root: THREE.Group;
  applyLocation: (location: BermudaLocation) => void;
  applyLighting: (lighting: LightingPreset) => void;
  dispose: () => void;
}

function clearGroup(group: THREE.Group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}

function addPalmTrees(group: THREE.Group, count: number, minRadius: number, maxRadius: number) {
  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.24, 5.2, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#5c422c", roughness: 0.92 });
  const leafGeo = new THREE.ConeGeometry(1.9, 1.35, 7);
  const leafMat = new THREE.MeshStandardMaterial({ color: "#2d5a34", roughness: 0.85 });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const leaves = new THREE.InstancedMesh(leafGeo, leafMat, count);
  trunks.castShadow = true;
  leaves.castShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
    const dist = minRadius + Math.random() * (maxRadius - minRadius);
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    const s = 0.78 + Math.random() * 0.45;
    const tilt = (Math.random() - 0.5) * 0.16;

    dummy.position.set(x, 2.5 * s, z);
    dummy.rotation.set(tilt, Math.random() * Math.PI * 2, tilt * 0.7);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + tilt * 2.2, 5.1 * s, z);
    dummy.scale.set(s * 1.1, s * 0.85, s * 1.1);
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);

    color.setHSL(0.3 + Math.random() * 0.05, 0.36, 0.24 + Math.random() * 0.1);
    leaves.setColorAt(i, color);
  }
  trunks.computeBoundingSphere();
  leaves.computeBoundingSphere();
  group.add(trunks, leaves);
}

function addDistantHills(group: THREE.Group, isCoastal: boolean) {
  const mat = new THREE.MeshStandardMaterial({
    color: isCoastal ? "#31543d" : "#2e392d",
    roughness: 0.94,
    metalness: 0.04,
  });
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    if (isCoastal && Math.sin(angle) > 0.2) continue; // Open sea horizon
    const r = 40 + Math.random() * 14;
    const h = 8 + Math.random() * 14;
    const w = 14 + Math.random() * 10;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(w, h, 7), mat);
    hill.position.set(Math.cos(angle) * r, h * 0.38 - 1.5, Math.sin(angle) * r);
    hill.rotation.y = Math.random() * Math.PI;
    group.add(hill);
  }
}

function buildPeakLandmark(group: THREE.Group) {
  const stone = new THREE.MeshStandardMaterial({ color: "#75726a", roughness: 0.86 });
  const dark = new THREE.MeshStandardMaterial({ color: "#3d3b37", roughness: 0.9 });
  // Ruined villa archways overlooking Bermuda
  for (const [px, pz, ry] of [
    [-7.5, -10.5, 0.25],
    [8.2, -9.8, -0.35],
  ]) {
    const archGroup = new THREE.Group();
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1), stone);
    p1.position.set(-2.2, 2.6, 0);
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1), stone);
    p2.position.set(2.2, 2.6, 0);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.0, 1.2), dark);
    beam.position.set(0, 5.4, 0);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.2, 0.8), stone);
    wall.position.set(4.5, 1.1, 0.4);
    archGroup.add(p1, p2, beam, wall);
    archGroup.position.set(px, 0, pz);
    archGroup.rotation.y = ry;
    archGroup.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    group.add(archGroup);
  }
}

function buildClockTowerLandmark(group: THREE.Group, anisotropy: number) {
  const brick = new THREE.MeshStandardMaterial({ color: "#685c52", roughness: 0.88 });
  const trim = new THREE.MeshStandardMaterial({ color: "#34373f", roughness: 0.6, metalness: 0.3 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#4a2c24", roughness: 0.82 });

  const tower = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.6, 5.8), trim);
  base.position.y = 1.8;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(4.2, 12.2, 4.2), brick);
  shaft.position.y = 9.4;
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.7, 5.1), trim);
  ledge.position.y = 15.6;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 4.4, 4), roofMat);
  roof.position.y = 18.1;
  roof.rotation.y = Math.PI / 4;

  const dialTex = createClockFaceTexture(anisotropy);
  const dialMat = new THREE.MeshBasicMaterial({ map: dialTex });
  for (const [dx, dz, ry] of [
    [0, 2.13, 0],
    [0, -2.13, Math.PI],
    [2.13, 0, Math.PI / 2],
    [-2.13, 0, -Math.PI / 2],
  ]) {
    const dial = new THREE.Mesh(new THREE.CircleGeometry(1.38, 28), dialMat);
    dial.position.set(dx, 13.4, dz);
    dial.rotation.y = ry;
    tower.add(dial);
  }

  tower.add(base, shaft, ledge, roof);
  tower.position.set(0, 0, -13.5);
  tower.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  group.add(tower);
}

function buildFactoryLandmark(group: THREE.Group) {
  const steel = new THREE.MeshStandardMaterial({ color: "#3b424c", metalness: 0.7, roughness: 0.42 });
  const rust = new THREE.MeshStandardMaterial({ color: "#7c3f24", roughness: 0.8 });
  const hazard = new THREE.MeshStandardMaterial({ color: "#f59e0b", roughness: 0.55 });

  const hall = new THREE.Mesh(new THREE.BoxGeometry(15, 7.5, 8.5), steel);
  hall.position.set(0, 3.75, -13.5);
  hall.castShadow = true;
  hall.receiveShadow = true;
  group.add(hall);

  for (const sx of [-4.5, 4.5]) {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 15, 14), rust);
    stack.position.set(sx, 7.5, -14.8);
    stack.castShadow = true;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.1, 0.7, 14), hazard);
    band.position.set(sx, 12.2, -14.8);
    group.add(stack, band);
  }

  // Steel girders flanking foreground
  for (const sx of [-8, 8]) {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 2.4), hazard);
    crate.position.set(sx, 1.1, -6.5);
    crate.castShadow = true;
    group.add(crate);
  }
}

function buildObservatoryLandmark(group: THREE.Group) {
  const whiteMat = new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.42, metalness: 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.55, metalness: 0.5 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.5, 4.2, 28), darkMat);
  base.position.set(0, 2.1, -13);
  base.castShadow = true;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(6.6, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2),
    whiteMat
  );
  dome.position.set(0, 4.2, -13);
  dome.castShadow = true;
  const slot = new THREE.Mesh(new THREE.BoxGeometry(1.8, 4.4, 5.2), darkMat);
  slot.position.set(0, 6.2, -9.8);
  group.add(base, dome, slot);

  // Radar tower
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.45, 11, 8), darkMat);
  mast.position.set(9.5, 5.5, -10);
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.4),
    whiteMat
  );
  dish.position.set(9.5, 10.6, -9.6);
  dish.rotation.x = Math.PI * 0.65;
  group.add(mast, dish);
}

function buildShipyardLandmark(group: THREE.Group) {
  const colors = ["#b91c1c", "#1d4ed8", "#d97706", "#0f766e"];
  const boxGeo = new THREE.BoxGeometry(5.6, 2.5, 2.4);
  const positions: [number, number, number, number][] = [
    [-6.5, 1.25, -8.5, 0.15],
    [-6.5, 3.75, -8.5, 0.15],
    [6.8, 1.25, -8.0, -0.2],
    [0.2, 1.25, -12.5, 0.0],
    [0.2, 3.75, -12.5, 0.0],
  ];
  positions.forEach(([x, y, z, ry], idx) => {
    const m = new THREE.Mesh(
      boxGeo,
      new THREE.MeshStandardMaterial({
        color: colors[idx % colors.length],
        roughness: 0.62,
        metalness: 0.35,
      })
    );
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  });

  // Port crane
  const craneMat = new THREE.MeshStandardMaterial({ color: "#eab308", metalness: 0.55, roughness: 0.45 });
  const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 14, 0.9), craneMat);
  leg1.position.set(-10.5, 7, -15);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(16, 1.0, 1.1), craneMat);
  arm.position.set(-4.5, 13.8, -15);
  group.add(leg1, arm);
}

function buildHangarLandmark(group: THREE.Group) {
  const metal = new THREE.MeshStandardMaterial({ color: "#3f4652", metalness: 0.68, roughness: 0.45 });
  const lightMat = new THREE.MeshBasicMaterial({ color: "#fbbf24" });

  // Open curved hangar arch
  const arch = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 8.5, 14, 24, 1, true, 0, Math.PI),
    metal
  );
  arch.rotation.z = Math.PI / 2;
  arch.rotation.y = Math.PI / 2;
  arch.position.set(0, 0.2, -14.5);
  arch.material.side = THREE.DoubleSide;
  group.add(arch);

  // Runway lights
  for (let i = -3; i <= 3; i++) {
    for (const sx of [-4.8, 4.8]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.45), lightMat);
      lamp.position.set(sx, 0.08, i * 3.8);
      group.add(lamp);
    }
  }
}

function buildCoastalLandmark(group: THREE.Group, isCape: boolean) {
  // Tropical ocean plane behind dock
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 80),
    new THREE.MeshStandardMaterial({
      color: "#0b6e8a",
      metalness: 0.5,
      roughness: 0.22,
    })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(0, -0.35, -48);
  group.add(ocean);

  if (isCape) {
    // Lighthouse
    const white = new THREE.MeshStandardMaterial({ color: "#f1f5f9", roughness: 0.45 });
    const red = new THREE.MeshStandardMaterial({ color: "#dc2626", roughness: 0.5 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.4, 9.5, 18), white);
    base.position.set(8.5, 4.75, -14);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.02, 2.2, 18), red);
    band.position.set(8.5, 6.2, -14);
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 1.25, 1.4, 16),
      new THREE.MeshBasicMaterial({ color: "#fef08a" })
    );
    beacon.position.set(8.5, 10.2, -14);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.5, 16), red);
    cap.position.set(8.5, 11.6, -14);
    group.add(base, band, beacon, cap);
  } else {
    // Stilt huts
    const wood = new THREE.MeshStandardMaterial({ color: "#6d4c33", roughness: 0.9 });
    const thatch = new THREE.MeshStandardMaterial({ color: "#b69864", roughness: 0.95 });
    for (const hx of [-8.2, 8.2]) {
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 3.8), wood);
      cabin.position.set(hx, 2.6, -11.5);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 2.2, 4), thatch);
      roof.position.set(hx, 4.9, -11.5);
      roof.rotation.y = Math.PI / 4;
      group.add(cabin, roof);
    }
  }
}

function buildUrbanLandmark(group: THREE.Group, tall: boolean) {
  const concrete = new THREE.MeshStandardMaterial({ color: "#525864", roughness: 0.85 });
  const warmWall = new THREE.MeshStandardMaterial({ color: "#705c4d", roughness: 0.88 });
  const winMat = new THREE.MeshBasicMaterial({ color: "#fde68a" });

  const blds: [number, number, number, number][] = tall
    ? [
        [-8.5, 14, -14, 5.2],
        [8.5, 16, -14, 5.2],
        [0, 10, -18, 6.2],
      ]
    : [
        [-7.5, 5.5, -11.5, 5.2],
        [7.5, 4.8, -11.0, 5.2],
        [0, 6.8, -14.5, 6.4],
      ];

  for (const [bx, bh, bz, bw] of blds) {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, bw * 0.8),
      tall ? concrete : warmWall
    );
    b.position.set(bx, bh / 2, bz);
    b.castShadow = true;
    b.receiveShadow = true;
    group.add(b);

    // Subtle lit window dots
    for (let r = 1; r <= Math.min(3, Math.floor(bh / 3.5)); r++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), winMat);
      win.position.set(bx, r * 3.0, bz + bw * 0.41);
      group.add(win);
    }
  }
}

function buildMarsElectricLandmark(group: THREE.Group) {
  const steel = new THREE.MeshStandardMaterial({ color: "#475569", metalness: 0.78, roughness: 0.36 });
  const glow = new THREE.MeshBasicMaterial({ color: "#facc15" });
  for (const px of [-7.5, 7.5]) {
    const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.4, 15, 4), steel);
    pylon.position.set(px, 7.5, -12.5);
    pylon.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 0.45), steel);
    arm.position.set(px, 12.2, -12.5);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), glow);
    orb.position.set(px, 15.2, -12.5);
    group.add(pylon, arm, orb);
  }
}

export function createBermudaWorld(anisotropy: number): BermudaWorld {
  const root = new THREE.Group();
  root.name = "bermuda-world";

  const groundMat = new THREE.MeshStandardMaterial({
    color: "#48513c",
    roughness: 0.92,
    metalness: 0.04,
  });

  const ground = new THREE.Mesh(new THREE.CircleGeometry(78, 64), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  root.add(ground);

  const landmarkGroup = new THREE.Group();
  landmarkGroup.name = "location-landmarks";
  root.add(landmarkGroup);

  let currentGroundTex: THREE.CanvasTexture | null = null;

  return {
    root,
    applyLocation(location: BermudaLocation) {
      if (currentGroundTex) currentGroundTex.dispose();
      currentGroundTex = createGroundTexture(location.groundColor, location.biome, anisotropy);
      groundMat.map = currentGroundTex;
      groundMat.color.set("#ffffff");
      groundMat.needsUpdate = true;

      clearGroup(landmarkGroup);

      switch (location.id) {
        case "peak":
          buildPeakLandmark(landmarkGroup);
          break;
        case "clock-tower":
          buildClockTowerLandmark(landmarkGroup, anisotropy);
          break;
        case "factory":
        case "mill":
          buildFactoryLandmark(landmarkGroup);
          break;
        case "observatory":
          buildObservatoryLandmark(landmarkGroup);
          break;
        case "shipyard":
          buildShipyardLandmark(landmarkGroup);
          break;
        case "hangar":
          buildHangarLandmark(landmarkGroup);
          break;
        case "rim-nam":
          buildCoastalLandmark(landmarkGroup, false);
          break;
        case "cape-town":
          buildCoastalLandmark(landmarkGroup, true);
          break;
        case "bimasakti":
          buildUrbanLandmark(landmarkGroup, true);
          break;
        case "pochinok":
          buildUrbanLandmark(landmarkGroup, false);
          break;
        case "mars-electric":
          buildMarsElectricLandmark(landmarkGroup);
          break;
      }

      addPalmTrees(landmarkGroup, 26, 11.5, 29);
      addDistantHills(landmarkGroup, location.biome === "coastal" || location.biome === "dock");
    },
    applyLighting(lighting: LightingPreset) {
      groundMat.envMapIntensity = lighting.id === "tropical" ? 0.65 : 0.45;
    },
    dispose() {
      if (currentGroundTex) currentGroundTex.dispose();
      ground.geometry.dispose();
      groundMat.dispose();
      clearGroup(landmarkGroup);
    },
  };
}

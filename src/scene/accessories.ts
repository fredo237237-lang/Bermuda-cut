import * as THREE from "three";
import type { CharacterRig } from "./characterRig";
import {
  createBooyahBannerTexture,
  createGlooTexture,
  createParticleTexture,
} from "./textures";

export interface AccessoryManager {
  scenePropsGroup: THREE.Group;
  updateAccessories: (activeIds: string[], tagline: string) => void;
  updateEffects: (elapsed: number, delta: number) => void;
  dispose: () => void;
}

function buildWeaponMesh(id: string): THREE.Group {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({
    color: "#222730",
    metalness: 0.85,
    roughness: 0.28,
  });

  if (id === "mp40-cobra") {
    const red = new THREE.MeshStandardMaterial({
      color: "#dc2626",
      metalness: 0.65,
      roughness: 0.3,
    });
    const gold = new THREE.MeshStandardMaterial({
      color: "#f59e0b",
      emissive: "#ea580c",
      emissiveIntensity: 0.9,
      metalness: 0.9,
      roughness: 0.2,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.68), red);
    body.position.set(0, 0.02, 0.25);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.36, 12), metal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.04, 0.7);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.08), gold);
    mag.position.set(0, -0.15, 0.36);
    mag.rotation.x = 0.15;
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.3), metal);
    stock.position.set(0, 0.0, -0.18);
    g.add(body, barrel, mag, stock);
  } else if (id === "ak47-dragon") {
    const cyan = new THREE.MeshStandardMaterial({
      color: "#0284c7",
      emissive: "#38bdf8",
      emissiveIntensity: 0.85,
      metalness: 0.75,
      roughness: 0.25,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.82), metal);
    body.position.set(0, 0.02, 0.32);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.44, 12), cyan);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.04, 0.9);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.09), cyan);
    mag.position.set(0, -0.16, 0.42);
    mag.rotation.x = 0.35;
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.26, 4), cyan);
    fin.position.set(0, 0.14, 0.56);
    fin.rotation.x = -0.6;
    g.add(body, barrel, mag, fin);
  } else if (id === "awm-sniper") {
    const green = new THREE.MeshStandardMaterial({
      color: "#3f6212",
      metalness: 0.35,
      roughness: 0.58,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.13, 0.98), green);
    body.position.set(0, 0.02, 0.38);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.68, 12), metal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.04, 1.15);
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.38, 14), metal);
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0, 0.14, 0.32);
    const lens = new THREE.Mesh(
      new THREE.CircleGeometry(0.038, 16),
      new THREE.MeshBasicMaterial({ color: "#38bdf8" })
    );
    lens.position.set(0, 0.14, 0.515);
    g.add(body, barrel, scope, lens);
  } else if (id === "m1014-shotgun") {
    const orange = new THREE.MeshStandardMaterial({
      color: "#ea580c",
      emissive: "#ff6b1a",
      emissiveIntensity: 0.55,
      metalness: 0.7,
      roughness: 0.3,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.78), metal);
    body.position.set(0, 0.02, 0.3);
    const barrelTop = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 12), orange);
    barrelTop.rotation.x = Math.PI / 2;
    barrelTop.position.set(0, 0.07, 0.8);
    const barrelLow = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.52, 12), metal);
    barrelLow.rotation.x = Math.PI / 2;
    barrelLow.position.set(0, 0.0, 0.78);
    g.add(body, barrelTop, barrelLow);
  } else if (id === "scar-titan") {
    const titanium = new THREE.MeshStandardMaterial({
      color: "#cbd5e1",
      metalness: 0.92,
      roughness: 0.18,
    });
    const gold = new THREE.MeshStandardMaterial({
      color: "#eab308",
      emissive: "#ca8a04",
      emissiveIntensity: 0.5,
      metalness: 0.88,
      roughness: 0.22,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.84), titanium);
    body.position.set(0, 0.03, 0.34);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.4, 12), metal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.04, 0.92);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.24, 0.1), gold);
    mag.position.set(0, -0.15, 0.42);
    g.add(body, barrel, mag);
  } else if (id === "katana-neon") {
    const bladeMat = new THREE.MeshStandardMaterial({
      color: "#ff9248",
      emissive: "#ff4d00",
      emissiveIntensity: 1.5,
      metalness: 0.9,
      roughness: 0.12,
    });
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 12), metal);
    hilt.rotation.x = Math.PI / 2;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.03), bladeMat);
    guard.position.z = 0.17;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.07, 1.38), bladeMat);
    blade.position.set(0, 0.03, 0.86);
    blade.rotation.x = -0.05;
    g.add(hilt, guard, blade);
  }

  g.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
    }
  });
  return g;
}

function buildVestMesh(): THREE.Group {
  const g = new THREE.Group();
  const vestMat = new THREE.MeshStandardMaterial({
    color: "#2b3441",
    metalness: 0.55,
    roughness: 0.42,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: "#525e70",
    metalness: 0.78,
    roughness: 0.28,
  });

  const front = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.11), vestMat);
  front.position.set(0, 0.02, 0.2);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.11), vestMat);
  back.position.set(0, 0.02, -0.2);
  const armorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.06), plateMat);
  armorPlate.position.set(0, 0.04, 0.27);
  for (const side of [-1, 1] as const) {
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.09), plateMat);
    pouch.position.set(side * 0.14, -0.1, 0.26);
    g.add(pouch);
  }
  g.add(front, back, armorPlate);
  return g;
}

function buildHelmetMesh(): THREE.Group {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({
    color: "#334155",
    metalness: 0.72,
    roughness: 0.3,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: "#0ea5e9",
    emissive: "#0284c7",
    emissiveIntensity: 0.7,
    metalness: 0.9,
    roughness: 0.15,
    transparent: true,
    opacity: 0.72,
  });

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    shellMat
  );
  dome.position.y = 0.02;
  const brim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.295, 0.31, 0.06, 20),
    shellMat
  );
  brim.position.y = 0.04;
  const visorBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.065, 0.1), visorMat);
  visorBar.position.set(0, 0.09, 0.24);
  g.add(dome, brim, visorBar);
  return g;
}

function buildDragonWingsMesh(): THREE.Group {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: "#1e1b24",
    metalness: 0.82,
    roughness: 0.28,
  });
  const wingGlow = new THREE.MeshStandardMaterial({
    color: "#ff6b1a",
    emissive: "#ff4500",
    emissiveIntensity: 1.15,
    roughness: 0.25,
    side: THREE.DoubleSide,
  });

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.18), frameMat);
  g.add(pack);

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(1.25, 0.72);
  shape.lineTo(1.05, 0.18);
  shape.lineTo(0.85, 0.32);
  shape.lineTo(0.62, -0.22);
  shape.lineTo(0.34, 0.02);
  shape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });

  const rightWing = new THREE.Mesh(wingGeo, wingGlow);
  rightWing.position.set(0.14, 0.08, -0.06);
  rightWing.rotation.y = -0.35;

  const leftWing = new THREE.Mesh(wingGeo, wingGlow);
  leftWing.position.set(-0.14, 0.08, -0.06);
  leftWing.scale.x = -1;
  leftWing.rotation.y = 0.35;

  g.add(rightWing, leftWing);
  return g;
}

function buildGlooWall(anisotropy: number): THREE.Group {
  const g = new THREE.Group();
  const glooTex = createGlooTexture(anisotropy);
  const mat = new THREE.MeshPhysicalMaterial({
    map: glooTex,
    color: "#a5e4ff",
    roughness: 0.2,
    metalness: 0.15,
    transparent: true,
    opacity: 0.88,
  });
  const wallGeo = new THREE.CylinderGeometry(
    2.9,
    3.0,
    1.85,
    24,
    1,
    true,
    Math.PI * 0.65,
    Math.PI * 0.42
  );
  const wall = new THREE.Mesh(wallGeo, mat);
  wall.position.set(-0.2, 0.92, -0.2);
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);

  // Thick top bevel lip
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(2.92, 0.07, 8, 24, Math.PI * 0.42),
    new THREE.MeshStandardMaterial({
      color: "#e0f2fe",
      emissive: "#0284c7",
      emissiveIntensity: 0.45,
      roughness: 0.25,
    })
  );
  rim.rotation.x = Math.PI / 2;
  rim.rotation.z = Math.PI * 0.15;
  rim.position.set(-0.2, 1.85, -0.2);
  g.add(rim);

  g.position.set(-1.35, 0, 1.25);
  g.rotation.y = 0.6;
  return g;
}

function buildMedkit(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.34, 0.42),
    new THREE.MeshStandardMaterial({ color: "#f1f5f9", roughness: 0.4, metalness: 0.1 })
  );
  body.position.y = 0.17;
  body.castShadow = true;
  const crossMat = new THREE.MeshStandardMaterial({
    color: "#dc2626",
    emissive: "#991b1b",
    emissiveIntensity: 0.3,
  });
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.02), crossMat);
  c1.position.set(0, 0.18, 0.215);
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.02), crossMat);
  c2.position.set(0, 0.18, 0.215);
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.1, 0.02, 8, 16, Math.PI),
    new THREE.MeshStandardMaterial({ color: "#334155", metalness: 0.7, roughness: 0.3 })
  );
  handle.position.y = 0.34;
  g.add(body, c1, c2, handle);
  g.position.set(1.25, 0, 0.9);
  g.rotation.y = -0.5;
  return g;
}

function buildJeep(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: "#3f4d36",
    metalness: 0.42,
    roughness: 0.55,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: "#1b1f26",
    metalness: 0.8,
    roughness: 0.38,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#60a5fa",
    metalness: 0.85,
    roughness: 0.12,
    transparent: true,
    opacity: 0.65,
  });
  const lampMat = new THREE.MeshStandardMaterial({
    color: "#fef08a",
    emissive: "#facc15",
    emissiveIntensity: 2.0,
  });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 4.1), bodyMat);
  chassis.position.y = 0.86;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  g.add(chassis);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.28, 1.3), bodyMat);
  hood.position.set(0, 1.3, 1.25);
  g.add(hood);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.74, 2.0), glassMat);
  cabin.position.set(0, 1.56, -0.2);
  g.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.12, 2.15), darkMetal);
  roof.position.set(0, 1.98, -0.2);
  roof.castShadow = true;
  g.add(roof);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.34, 18);
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#15171b", roughness: 0.85 });
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 12);
  const rimMat = new THREE.MeshStandardMaterial({ color: "#94a3b8", metalness: 0.88, roughness: 0.25 });

  for (const [wx, wz] of [
    [-1.08, 1.28],
    [1.08, 1.28],
    [-1.08, -1.28],
    [1.08, -1.28],
  ]) {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.46, wz);
    w.castShadow = true;
    const r = new THREE.Mesh(rimGeo, rimMat);
    r.rotation.z = Math.PI / 2;
    r.position.set(wx, 0.46, wz);
    g.add(w, r);
  }

  for (const sx of [-0.66, 0.66]) {
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.16, 14), lampMat);
    lamp.position.set(sx, 0.98, 2.06);
    g.add(lamp);
  }

  g.position.set(-3.1, 0, -2.5);
  g.rotation.y = 0.72;
  return g;
}

function buildMoto(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: "#ea580c",
    metalness: 0.72,
    roughness: 0.24,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: "#171a21",
    metalness: 0.78,
    roughness: 0.35,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: "#111317", roughness: 0.85 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: "#ff9248",
    emissive: "#ff6b1a",
    emissiveIntensity: 1.8,
  });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 1.65), bodyMat);
  frame.position.set(0, 0.78, 0);
  frame.castShadow = true;
  g.add(frame);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.76), darkMat);
  seat.position.set(0, 1.06, -0.22);
  g.add(seat);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.08), glowMat);
  windshield.position.set(0, 1.18, 0.74);
  windshield.rotation.x = -0.45;
  g.add(windshield);

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.86, 10), darkMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.18, 0.58);
  g.add(bar);

  for (const wz of [-0.92, 0.92]) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.11, 12, 24), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.position.set(0, 0.49, wz);
    tire.castShadow = true;
    const glowRim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 24), glowMat);
    glowRim.rotation.y = Math.PI / 2;
    glowRim.position.set(0, 0.49, wz);
    g.add(tire, glowRim);
  }

  g.position.set(-2.45, 0, -1.85);
  g.rotation.y = 0.8;
  g.rotation.z = -0.14; // Kickstand lean
  return g;
}

function buildAirdrop(): THREE.Group {
  const g = new THREE.Group();
  const blueMat = new THREE.MeshStandardMaterial({
    color: "#1d4ed8",
    metalness: 0.48,
    roughness: 0.44,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: "#dc2626",
    metalness: 0.38,
    roughness: 0.5,
  });

  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.32, 1.42), blueMat);
  crate.position.y = 0.66;
  crate.castShadow = true;
  crate.receiveShadow = true;
  g.add(crate);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.24, 1.46), redMat);
  stripe.position.y = 0.66;
  g.add(stripe);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.5), redMat);
  lid.position.y = 1.34;
  g.add(lid);

  g.position.set(2.85, 0, -2.0);
  g.rotation.y = -0.45;
  return g;
}

function buildBooyahBanner(tagline: string, anisotropy: number): THREE.Group {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({
    color: "#334155",
    metalness: 0.85,
    roughness: 0.3,
  });
  for (const sx of [-1.85, 1.85]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.1, 12), poleMat);
    pole.position.set(sx, 2.05, 0);
    pole.castShadow = true;
    g.add(pole);
  }
  const tex = createBooyahBannerTexture(tagline, anisotropy);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 1.35),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
  );
  screen.position.set(0, 3.25, 0);
  g.add(screen);

  g.position.set(0, 0, -3.55);
  return g;
}

function buildFalconDrone(): THREE.Group {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: "#f59e0b",
    metalness: 0.86,
    roughness: 0.22,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: "#1e293b",
    metalness: 0.72,
    roughness: 0.35,
  });

  const body = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 6), darkMat);
  body.rotation.x = Math.PI / 2;
  g.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), goldMat);
  head.position.set(0, 0.05, 0.32);
  g.add(head);

  const wingShape = new THREE.BoxGeometry(0.68, 0.04, 0.26);
  const leftWing = new THREE.Mesh(wingShape, goldMat);
  leftWing.name = "falcon-left-wing";
  leftWing.position.set(-0.4, 0.05, 0);
  const rightWing = new THREE.Mesh(wingShape, goldMat);
  rightWing.name = "falcon-right-wing";
  rightWing.position.set(0.4, 0.05, 0);
  g.add(leftWing, rightWing);

  g.position.set(1.5, 2.75, 0.4);
  return g;
}

function buildBlueZoneRing(): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(16, 16, 18, 64, 1, true);
  const mat = new THREE.MeshBasicMaterial({
    color: "#0ea5e9",
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const ring = new THREE.Mesh(geo, mat);
  ring.position.y = 9;
  return ring;
}

function createParticlePoints(
  count: number,
  colorHex: string,
  spread: number,
  height: number,
  size: number,
  centerOffset = new THREE.Vector3(0, 0, 0)
): THREE.Points {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = centerOffset.x + (Math.random() - 0.5) * spread;
    positions[i * 3 + 1] = centerOffset.y + Math.random() * height;
    positions[i * 3 + 2] = centerOffset.z + (Math.random() - 0.5) * spread;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    size,
    map: createParticleTexture(colorHex),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return new THREE.Points(geo, mat);
}

function clearGroup(group: THREE.Group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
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

export function createAccessoryManager(
  rig: CharacterRig,
  anisotropy: number
): AccessoryManager {
  const scenePropsGroup = new THREE.Group();
  scenePropsGroup.name = "scene-accessories";

  let falconRef: THREE.Group | null = null;
  let blueZoneRef: THREE.Mesh | null = null;
  let fireAuraRef: THREE.Points | null = null;
  let sparksRef: THREE.Points | null = null;
  let smokeRef: THREE.Points | null = null;

  return {
    scenePropsGroup,
    updateAccessories(activeIds: string[], tagline: string) {
      clearGroup(rig.weaponMount);
      clearGroup(rig.vestMount);
      clearGroup(rig.helmetMount);
      clearGroup(rig.backMount);
      clearGroup(scenePropsGroup);

      falconRef = null;
      blueZoneRef = null;
      fireAuraRef = null;
      sparksRef = null;
      smokeRef = null;

      const has = (id: string) => activeIds.includes(id);

      // Weapons
      for (const wId of [
        "mp40-cobra",
        "ak47-dragon",
        "awm-sniper",
        "m1014-shotgun",
        "scar-titan",
        "katana-neon",
      ]) {
        if (has(wId)) {
          rig.weaponMount.add(buildWeaponMesh(wId));
          break;
        }
      }

      // Gear on rig
      if (has("vest-lv3")) rig.vestMount.add(buildVestMesh());
      if (has("helmet-lv3")) rig.helmetMount.add(buildHelmetMesh());
      if (has("dragon-wings")) rig.backMount.add(buildDragonWingsMesh());

      // Scene props
      if (has("gloo-wall")) scenePropsGroup.add(buildGlooWall(anisotropy));
      if (has("medkit")) scenePropsGroup.add(buildMedkit());
      if (has("jeep")) scenePropsGroup.add(buildJeep());
      else if (has("moto")) scenePropsGroup.add(buildMoto());
      if (has("airdrop")) scenePropsGroup.add(buildAirdrop());
      if (has("booyah-banner")) {
        scenePropsGroup.add(buildBooyahBanner(tagline, anisotropy));
      }

      // Animated effects & companion
      if (has("falcon-drone")) {
        falconRef = buildFalconDrone();
        scenePropsGroup.add(falconRef);
      }
      if (has("blue-zone-ring")) {
        blueZoneRef = buildBlueZoneRing();
        scenePropsGroup.add(blueZoneRef);
      }
      if (has("fire-aura")) {
        fireAuraRef = createParticlePoints(70, "#ff6b1a", 2.4, 3.2, 0.34);
        scenePropsGroup.add(fireAuraRef);
      }
      if (has("sparks")) {
        sparksRef = createParticlePoints(90, "#fde047", 11, 5.5, 0.22);
        scenePropsGroup.add(sparksRef);
      }
      if (has("red-smoke") || has("airdrop")) {
        const origin = has("airdrop")
          ? new THREE.Vector3(2.85, 1.4, -2.0)
          : new THREE.Vector3(2.2, 0.1, -1.6);
        smokeRef = createParticlePoints(48, "#ef4444", 1.15, 5.4, 1.1, origin);
        scenePropsGroup.add(smokeRef);
      }
    },
    updateEffects(elapsed: number, delta: number) {
      if (falconRef) {
        falconRef.position.x = Math.cos(elapsed * 0.9) * 2.15;
        falconRef.position.z = Math.sin(elapsed * 0.9) * 1.8;
        falconRef.position.y = 2.75 + Math.sin(elapsed * 2.4) * 0.22;
        falconRef.rotation.y = -elapsed * 0.9 + Math.PI;
        const lw = falconRef.getObjectByName("falcon-left-wing");
        const rw = falconRef.getObjectByName("falcon-right-wing");
        const flap = Math.sin(elapsed * 10) * 0.48;
        if (lw) lw.rotation.z = flap;
        if (rw) rw.rotation.z = -flap;
      }
      if (blueZoneRef) {
        const pulse = 1 + Math.sin(elapsed * 2.2) * 0.02;
        blueZoneRef.scale.set(pulse, 1, pulse);
        const mat = blueZoneRef.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.2 + Math.sin(elapsed * 3.1) * 0.06;
      }
      const driftUp = (pts: THREE.Points | null, speed: number, maxH: number, minY: number) => {
        if (!pts) return;
        const attr = pts.geometry.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < attr.count; i++) {
          let y = attr.getY(i) + delta * speed * (0.7 + (i % 5) * 0.14);
          if (y > maxH) y = minY;
          attr.setY(i, y);
        }
        attr.needsUpdate = true;
      };
      driftUp(fireAuraRef, 1.15, 3.5, 0.15);
      driftUp(sparksRef, 0.75, 5.8, 0.2);
      driftUp(smokeRef, 1.35, 6.8, 1.25);
    },
    dispose() {
      clearGroup(scenePropsGroup);
    },
  };
}

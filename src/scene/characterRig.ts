import * as THREE from "three";
import type { ArmorTheme, CharacterModeId, PoseId } from "../data/bermuda";

export interface CharacterRig {
  root: THREE.Group;
  avatarGroup: THREE.Group;
  holoCardGroup: THREE.Group;
  weaponMount: THREE.Group;
  backMount: THREE.Group;
  helmetMount: THREE.Group;
  vestMount: THREE.Group;
  headGroup: THREE.Group;
  torsoGroup: THREE.Group;
  rightArmGroup: THREE.Group;
  leftArmGroup: THREE.Group;
  rightLegGroup: THREE.Group;
  leftLegGroup: THREE.Group;
  updateArmorTheme: (theme: ArmorTheme) => void;
  setMode: (mode: CharacterModeId) => void;
  setPhotoTextures: (faceTex: THREE.Texture, cardTex: THREE.Texture) => void;
  updatePose: (pose: PoseId, elapsed: number) => void;
}

export function createCharacterRig(
  initialTheme: ArmorTheme,
  defaultFaceTex: THREE.Texture,
  defaultCardTex: THREE.Texture
): CharacterRig {
  const root = new THREE.Group();
  root.name = "character-root";

  const armorMat = new THREE.MeshStandardMaterial({
    color: initialTheme.primary,
    metalness: initialTheme.metalness,
    roughness: initialTheme.roughness,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: initialTheme.secondary,
    metalness: Math.min(0.95, initialTheme.metalness + 0.12),
    roughness: Math.max(0.18, initialTheme.roughness - 0.1),
  });

  const emissiveMat = new THREE.MeshStandardMaterial({
    color: initialTheme.emissive,
    emissive: initialTheme.emissive,
    emissiveIntensity: 1.5,
    roughness: 0.25,
    metalness: 0.4,
  });

  const clothMat = new THREE.MeshStandardMaterial({
    color: "#1b2029",
    roughness: 0.85,
    metalness: 0.08,
  });

  const bootMat = new THREE.MeshStandardMaterial({
    color: "#14171d",
    roughness: 0.65,
    metalness: 0.25,
  });

  const skinMat = new THREE.MeshStandardMaterial({
    color: "#c69674",
    roughness: 0.58,
    metalness: 0.04,
  });

  const faceMat = new THREE.MeshStandardMaterial({
    map: defaultFaceTex,
    roughness: 0.42,
    metalness: 0.05,
  });

  const cardMat = new THREE.MeshStandardMaterial({
    map: defaultCardTex,
    roughness: 0.28,
    metalness: 0.12,
  });

  // Pedestal base ring under character
  const basePlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.08, 0.09, 32),
    new THREE.MeshStandardMaterial({
      color: "#181d26",
      metalness: 0.78,
      roughness: 0.35,
    })
  );
  basePlate.position.y = 0.045;
  basePlate.receiveShadow = true;
  basePlate.castShadow = true;
  root.add(basePlate);

  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.98, 0.028, 12, 64),
    emissiveMat
  );
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = 0.095;
  root.add(glowRing);

  // =========================================================================
  // MODE 1: ARTICULATED 3D ARMORED AVATAR WITH PHOTO PORTRAIT VISAGE
  // =========================================================================
  const avatarGroup = new THREE.Group();
  avatarGroup.position.y = 0.09; // Sit flush atop pedestal
  root.add(avatarGroup);

  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.21, 0.96, 0);

    // Thigh
    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.12, 0.34, 8, 12),
      clothMat
    );
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    leg.add(thigh);

    // Tactical thigh strap
    const strap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.132, 0.125, 0.09, 14),
      accentMat
    );
    strap.position.y = -0.2;
    leg.add(strap);

    // Knee pad
    const knee = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.16, 0.12),
      armorMat
    );
    knee.position.set(0, -0.44, 0.08);
    knee.castShadow = true;
    leg.add(knee);

    // Shin guard
    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.09, 0.36, 12),
      armorMat
    );
    shin.position.y = -0.66;
    shin.castShadow = true;
    leg.add(shin);

    // Boot
    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.14, 0.34),
      bootMat
    );
    boot.position.set(0, -0.89, 0.07);
    boot.castShadow = true;
    leg.add(boot);

    return leg;
  };

  const leftLegGroup = makeLeg(-1);
  const rightLegGroup = makeLeg(1);
  avatarGroup.add(leftLegGroup, rightLegGroup);

  // Pelvis / Belt
  const pelvis = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.2, 0.32),
    armorMat
  );
  pelvis.position.y = 1.02;
  pelvis.castShadow = true;
  avatarGroup.add(pelvis);

  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.09, 0.35),
    accentMat
  );
  belt.position.y = 1.09;
  avatarGroup.add(belt);

  // Torso Group
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 1.12, 0);
  avatarGroup.add(torsoGroup);

  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.25, 0.64, 12),
    clothMat
  );
  chest.position.y = 0.33;
  chest.scale.set(1.08, 1, 0.72);
  chest.castShadow = true;
  torsoGroup.add(chest);

  // Chest armor trim
  const chestCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.34, 0.34),
    armorMat
  );
  chestCore.position.set(0, 0.39, 0.03);
  chestCore.castShadow = true;
  torsoGroup.add(chestCore);

  const chestEmblem = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.07, 0.04),
    emissiveMat
  );
  chestEmblem.position.set(0, 0.43, 0.21);
  torsoGroup.add(chestEmblem);

  // Collar
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 0.14, 16),
    accentMat
  );
  collar.position.y = 0.68;
  torsoGroup.add(collar);

  // Shoulder pauldrons
  for (const side of [-1, 1] as const) {
    const pauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.165, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.65),
      accentMat
    );
    pauldron.position.set(side * 0.39, 0.56, 0);
    pauldron.rotation.z = side * -0.4;
    pauldron.castShadow = true;
    torsoGroup.add(pauldron);
  }

  // Vest & Back Mounts
  const vestMount = new THREE.Group();
  vestMount.position.set(0, 0.37, 0);
  torsoGroup.add(vestMount);

  const backMount = new THREE.Group();
  backMount.position.set(0, 0.44, -0.2);
  torsoGroup.add(backMount);

  // Head Group with framed imported photo portrait!
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.78, 0);
  torsoGroup.add(headGroup);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.1, 0.14, 12),
    skinMat
  );
  neck.position.y = 0.02;
  headGroup.add(neck);

  // Sculpted head shell behind photo portrait
  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 24, 20),
    armorMat
  );
  cranium.position.y = 0.25;
  cranium.scale.set(0.95, 1.08, 0.92);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // High-resolution front face medallion displaying the user's imported photo!
  const facePlate = new THREE.Mesh(
    new THREE.CircleGeometry(0.215, 32),
    faceMat
  );
  facePlate.position.set(0, 0.25, 0.218);
  headGroup.add(facePlate);

  // Metallic rim framing the imported face photo cleanly
  const faceRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.218, 0.02, 12, 36),
    accentMat
  );
  faceRim.position.set(0, 0.25, 0.218);
  headGroup.add(faceRim);

  // Helmet mount above head
  const helmetMount = new THREE.Group();
  helmetMount.position.set(0, 0.26, 0);
  headGroup.add(helmetMount);

  // Arms
  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.42, 0.56, 0);

    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.085, 0.26, 6, 12),
      clothMat
    );
    upper.position.y = -0.18;
    upper.castShadow = true;
    arm.add(upper);

    const bracer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.072, 0.28, 12),
      armorMat
    );
    bracer.position.set(0, -0.46, 0.04);
    bracer.rotation.x = -0.25;
    bracer.castShadow = true;
    arm.add(bracer);

    const glove = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 10),
      bootMat
    );
    glove.position.set(0, -0.62, 0.09);
    arm.add(glove);

    return arm;
  };

  const leftArmGroup = makeArm(-1);
  const rightArmGroup = makeArm(1);
  torsoGroup.add(leftArmGroup, rightArmGroup);

  // Weapon mount attached to right hand
  const weaponMount = new THREE.Group();
  weaponMount.position.set(0.02, -0.6, 0.14);
  weaponMount.rotation.set(0.25, 0, 0);
  rightArmGroup.add(weaponMount);

  // =========================================================================
  // MODE 2: 3D HOLOGRAPHIC BATTLE CARD (Full Imported Photo Showcase)
  // =========================================================================
  const holoCardGroup = new THREE.Group();
  holoCardGroup.position.set(0, 1.48, 0);
  holoCardGroup.visible = false;
  root.add(holoCardGroup);

  const cardBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 2.3, 0.09),
    armorMat
  );
  cardBody.castShadow = true;
  holoCardGroup.add(cardBody);

  const frontPhoto = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 2.13),
    cardMat
  );
  frontPhoto.position.z = 0.048;
  holoCardGroup.add(frontPhoto);

  const backPhoto = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 2.13),
    cardMat
  );
  backPhoto.position.z = -0.048;
  backPhoto.rotation.y = Math.PI;
  holoCardGroup.add(backPhoto);

  // Glowing side rails on holo card
  for (const side of [-1, 1] as const) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 2.38, 0.13),
      emissiveMat
    );
    rail.position.x = side * 0.8;
    holoCardGroup.add(rail);
  }

  return {
    root,
    avatarGroup,
    holoCardGroup,
    weaponMount,
    backMount,
    helmetMount,
    vestMount,
    headGroup,
    torsoGroup,
    rightArmGroup,
    leftArmGroup,
    rightLegGroup,
    leftLegGroup,
    updateArmorTheme(theme: ArmorTheme) {
      armorMat.color.set(theme.primary);
      armorMat.metalness = theme.metalness;
      armorMat.roughness = theme.roughness;
      accentMat.color.set(theme.secondary);
      emissiveMat.color.set(theme.emissive);
      emissiveMat.emissive.set(theme.emissive);
    },
    setMode(mode: CharacterModeId) {
      const isHolo = mode === "holo-card";
      avatarGroup.visible = !isHolo;
      holoCardGroup.visible = isHolo;
    },
    setPhotoTextures(faceTex: THREE.Texture, cardTex: THREE.Texture) {
      faceMat.map = faceTex;
      faceMat.needsUpdate = true;
      cardMat.map = cardTex;
      cardMat.needsUpdate = true;
    },
    updatePose(pose: PoseId, elapsed: number) {
      const breath = Math.sin(elapsed * 2.1) * 0.02;

      // Holo card gentle levitation
      holoCardGroup.position.y = 1.48 + Math.sin(elapsed * 1.8) * 0.07;
      holoCardGroup.rotation.y = Math.sin(elapsed * 0.65) * 0.14;

      if (pose === "heroic") {
        torsoGroup.position.y = 1.12 + breath;
        torsoGroup.rotation.set(0.02, -0.14, 0);
        headGroup.rotation.set(Math.sin(elapsed * 1.1) * 0.03, 0.14, 0);
        rightArmGroup.rotation.set(-0.55, 0.12, -0.18);
        leftArmGroup.rotation.set(0.08, 0, 0.18 + breath * 1.4);
        rightLegGroup.rotation.set(-0.08, 0, -0.05);
        leftLegGroup.rotation.set(0.08, 0, 0.05);
      } else if (pose === "combat") {
        torsoGroup.position.y = 1.04 + breath * 1.5;
        torsoGroup.rotation.set(0.14, -0.25, 0);
        headGroup.rotation.set(-0.1, 0.25, 0);
        rightArmGroup.rotation.set(-1.15, 0.28, -0.08);
        leftArmGroup.rotation.set(-0.92, -0.35, 0.22);
        rightLegGroup.rotation.set(-0.24, 0, -0.08);
        leftLegGroup.rotation.set(0.26, 0, 0.08);
      } else {
        // Booyah victory celebration!
        const cheer = Math.sin(elapsed * 4.5) * 0.06;
        torsoGroup.position.y = 1.15 + Math.abs(breath) * 2.2;
        torsoGroup.rotation.set(-0.08, Math.sin(elapsed * 1.2) * 0.15, 0);
        headGroup.rotation.set(-0.12, 0, cheer * 0.5);
        rightArmGroup.rotation.set(-2.55 + cheer, 0.15, -0.35);
        leftArmGroup.rotation.set(-2.25 - cheer, -0.2, 0.45);
        rightLegGroup.rotation.set(-0.04, 0, -0.12);
        leftLegGroup.rotation.set(0.06, 0, 0.12);
      }
    },
  };
}

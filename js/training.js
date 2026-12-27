const basicSpells = [
  ['ประกายดาว', 0xffdc61, 'arc'],
  ['ลมผลัก', 0xacffed, 'spiral']
];
const houseSpells = {
  Zeus: [
    ['อสนีบาต', 0xd5a5ff, 'bolt'], ['พายุเมฆ', 0x998aff, 'spiral'],
    ['Wrath of Olympus', 0xffdf69, 'bolt']
  ],
  Poseidon: [
    ['หอกน้ำแข็ง', 0xbdffff, 'shard'], ['กระแสน้ำวน', 0x33bbee, 'spiral'],
    ['Ocean’s Fury', 0x228aff, 'wave']
  ],
  Hades: [
    ['ลูกไฟวิญญาณ', 0x6dfca2, 'arc'], ['พันธนาการเงา', 0xb797ff, 'spiral'],
    ['Soul Reaper', 0x17ec95, 'shard']
  ],
  Ares: [
    ['เพลิงสงคราม', 0xff7429, 'arc'], ['หอกโลกันตร์', 0xffb64a, 'shard'],
    ['War of Flames', 0xff4324, 'rain']
  ]
};

function createTrainingGround(scene) {
  const THREE = AFRAME.THREE;
  const target = scene.querySelector('#dummy').object3D;
  const center = scene.querySelector('#wand').object3D;
  const gold = 0xfebb55;
  const wood = 0x87452a;
  const dark = 0x271a28;
  const ivory = 0xffebbb;

  function part(parent, geometry, color, x, y, z) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color }));
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function box(parent, color, x, y, z, w, h, d) {
    return part(parent, new THREE.BoxGeometry(w, h, d), color, x, y, z);
  }
  function disc(parent, color, radius, z) {
    const mesh = part(parent, new THREE.CylinderGeometry(radius, radius, 0.025, 32), color, 0, 0.54, z);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  }

  const dummy = new THREE.Group();
  target.add(dummy);
  dummy.position.set(0, -0.45, 0.09);
  box(target, dark, 0, -0.5, 0.08, 0.65, 0.1, 0.21);
  box(target, gold, 0, -0.46, 0.08, 0.63, 0.025, 0.22);
  box(dummy, wood, 0, 0.43, 0, 0.11, 0.86, 0.11);
  box(dummy, wood, 0, 0.52, 0, 0.84, 0.1, 0.11);
  for (const sign of [-1, 1]) {
    box(dummy, gold, sign * 0.37, 0.52, 0, 0.04, 0.12, 0.13);
    box(dummy, dark, sign * 0.053, 0.92, 0.133, 0.03, 0.046, 0.02);
  }
  part(dummy, new THREE.SphereGeometry(0.144, 16, 12), 0xd59050, 0, 0.91, 0);
  part(dummy, new THREE.CylinderGeometry(0.12, 0.152, 0.075, 16), 0x902834, 0, 0.989, 0);
  [dark, gold, 0xcb3033, ivory, 0xcb3033, gold].forEach((color, i) => {
    disc(dummy, color, [0.28, 0.265, 0.237, 0.183, 0.127, 0.06][i], 0.07 + i * 0.022);
  });

  const book = new THREE.Group();
  center.add(book);
  book.position.z = 0.13;
  book.rotation.x = -0.28;
  for (const sign of [-1, 1]) {
    const page = new THREE.Group();
    page.rotation.y = -sign * 0.21;
    book.add(page);
    box(page, 0x54263c, sign * 0.215, 0, 0, 0.44, 0.62, 0.067);
    box(page, ivory, sign * 0.204, 0, 0.05, 0.398, 0.563, 0.055);
    for (let row = 0; row < 6; row++) {
      box(page, wood, sign * 0.2, 0.06 - row * 0.055, 0.08, row % 3 ? 0.29 : 0.21, 0.014, 0.009);
    }
    const emblem = part(page, new THREE.OctahedronGeometry(0.058), gold, sign * 0.2, 0.181, 0.091);
    emblem.scale.y = 1.32;
  }
  box(book, gold, 0, -0.099, 0.083, 0.033, 0.52, 0.021);

  const rack = new THREE.Group();
  center.add(rack);
  rack.position.z = 0.075;
  const slots = [];
  const textures = new Map();
  const loader = new THREE.TextureLoader();
  for (let i = 0; i < 3; i++) {
    const slot = new THREE.Group();
    slot.position.set((i - 1) * 0.325, i === 1 ? 0.04 : -0.04, 0);
    slot.rotation.z = (1 - i) * 0.058;
    rack.add(slot);
    box(slot, gold, 0, 0, 0, 0.292, 0.94, 0.07);
    const lining = box(slot, dark, 0, 0, 0.04, 0.268, 0.91, 0.025);
    const image = new THREE.Mesh(new THREE.PlaneGeometry(0.282, 0.78),
      new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
    image.position.z = 0.056;
    slot.add(image);
    for (const sign of [-1, 1]) {
      part(slot, new THREE.OctahedronGeometry(0.025), gold, 0, 0.414 * sign, 0.06);
    }
    slots.push({ image, lining });
  }

  function fillRack(choices) {
    choices.forEach((choice, i) => {
      const { image, lining } = slots[i];
      if (!textures.has(choice.id)) {
        const map = loader.load('assets/models/wands/original/' + choice.id + '.png');
        map.colorSpace = THREE.SRGBColorSpace;
        textures.set(choice.id, map);
      }
      image.material.map = textures.get(choice.id);
      image.material.needsUpdate = true;
      lining.material.color.set(choice.color).multiplyScalar(0.12);
    });
  }

  function pickedSlot(event) {
    if (!rack.visible || !center.visible) return -1;
    const rect = scene.canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera({
      x: 2 * (event.clientX - rect.left) / rect.width - 1,
      y: 1 - 2 * (event.clientY - rect.top) / rect.height
    }, scene.camera);
    return slots.findIndex(slot => ray.intersectObject(slot.lining, false).length > 0);
  }

  let cancel = null;
  function cast(player, wand, spell, special, onEnd) {
    const [, color, kind] = spell;
    const fx = new THREE.Group();
    target.add(fx);
    const material = new THREE.MeshBasicMaterial({ color, depthTest: false });
    const core = new THREE.MeshBasicMaterial({ color: 0xfff8e6, depthTest: false });
    const geometry = new THREE.OctahedronGeometry(special ? 0.065 : 0.04);
    const sparks = Array.from({ length: special ? 42 : 24 }, (_, i) => {
      const spark = new THREE.Mesh(geometry, i % 5 ? material : core);
      spark.renderOrder = 10;
      fx.add(spark);
      return spark;
    });
    const tip = new THREE.Vector3();
    const end = new THREE.Vector3(0, 0.09, 0.31);
    const start = performance.now();
    const base = player.rotation.clone();
    const rest = wand.rotation.clone();
    let frame;
    cancel = () => {
      cancelAnimationFrame(frame);
      fx.removeFromParent();
      geometry.dispose();
      material.dispose();
      core.dispose();
      player.rotation.copy(base);
      wand.rotation.copy(rest);
      dummy.rotation.z = 0;
      cancel = null;
      onEnd();
    };

    function animate(now) {
      const elapsed = now - start;
      if (elapsed >= 2750) return cancel();
      const aim = Math.min(1, elapsed / 340, Math.max(0, (1400 - elapsed) / 360));
      player.rotation.y = base.y + aim * 0.48;
      player.rotation.z = base.z - aim * 0.09;
      wand.rotation.z = rest.z - aim * 0.72;
      tip.set(0, 0.265, 0);
      target.worldToLocal(wand.localToWorld(tip));
      const travel = THREE.MathUtils.clamp((elapsed - 340) / 700, 0, 1);
      const impact = elapsed - 1040;
      const fall = impact < 0 ? 0 : Math.min(1, impact / 370, (1710 - impact) / 550);
      dummy.rotation.z = 1.37 * fall * fall;
      sparks.forEach((spark, i) => {
        const f = i / sparks.length;
        const a = i * 2.4 + elapsed * 0.006;
        const p = spark.position;
        spark.visible = impact < 730;
        spark.scale.setScalar(1);
        if (impact >= 0) {
          const t = impact / 730;
          const r = t * (0.52 + f * 0.72);
          p.copy(end);
          p.x += r * Math.cos(a);
          p.y += r * Math.sin(a) - t * t * 0.45;
          p.z += r * 0.3;
          spark.scale.setScalar(1.5 * (1 - t));
        } else if (elapsed < 340) {
          p.copy(tip);
          p.x += Math.cos(a) * f * 0.1;
          p.y += Math.sin(a) * f * 0.1;
          spark.scale.setScalar(aim * 0.6);
        } else {
          const t = Math.max(0, travel - f * (kind === 'bolt' ? travel : 0.42));
          p.lerpVectors(tip, end, t);
          const radius = Math.sin(t * Math.PI);
          if (kind === 'bolt') p.y += Math.sin(i * 1.71 + Math.floor(elapsed / 75)) * radius * 0.13;
          if (kind === 'arc') p.y += radius * 0.33;
          if (kind === 'spiral') {
            p.y += Math.sin(a) * radius * 0.2;
            p.z += Math.cos(a) * radius * 0.2;
          }
          if (kind === 'wave') p.y += Math.sin(i * 0.8) * radius * 0.34;
          if (kind === 'rain') p.y += radius * (0.19 + (i % 6) * 0.06);
          spark.scale.set(1.7 - f, 1 - f * 0.65, 1);
          if (kind === 'shard' || kind === 'bolt') spark.scale.x *= 1.9;
          spark.rotation.z = a;
        }
      });
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }
  return { book, rack, fillRack, pickedSlot, cast, stop: () => cancel?.() };
}

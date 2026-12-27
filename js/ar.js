const message = document.querySelector('#status');
const controls = document.querySelector('#controls');
const guide = document.querySelector('#guide');
const announcement = document.querySelector('#announcement');
const sound = document.querySelector('#sound');
const houseNames = { Zeus: 'ซุส', Poseidon: 'โพไซดอน', Hades: 'ฮาเดส', Ares: 'แอรีส' };
let announceTimer;
let loadTimer;
let failed = false;

sound.hidden = !('speechSynthesis' in window);
sound.onclick = () => {
  const enabled = sound.getAttribute('aria-pressed') !== 'true';
  sound.setAttribute('aria-pressed', String(enabled));
  sound.textContent = enabled ? 'เสียงเปิด' : 'เสียงปิด';
  if (!enabled) speechSynthesis.cancel();
};

function fail(text) {
  clearTimeout(loadTimer);
  failed = true;
  message.textContent = text;
  document.querySelector('#retry').hidden = false;
  controls.hidden = guide.hidden = announcement.hidden = true;
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

function announceName(text) {
  clearTimeout(announceTimer);
  announcement.textContent = text;
  announcement.hidden = false;
  announceTimer = setTimeout(() => { announcement.hidden = true; }, 1800);
}

function celebrate(house, anchor) {
  announceName('House of ' + house);
  sparkle(anchor);
  if (!sound.hidden && sound.getAttribute('aria-pressed') === 'true') {
    speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance('บ้าน' + houseNames[house]);
    voice.lang = 'th-TH';
    speechSynthesis.speak(voice);
  }
}

function sparkle(anchor) {
  const THREE = AFRAME.THREE;
  const sparkles = new THREE.Group();
  const geometry = new THREE.OctahedronGeometry(0.015);
  const material = new THREE.MeshBasicMaterial({ color: 0xffdd75 });
  for (let i = 0; i < 24; i++) {
    const star = new THREE.Mesh(geometry, material);
    star.position.set(Math.cos(i * 2.4) * 0.41, -0.56 + i * 0.035, Math.sin(i * 2.4) * 0.24);
    sparkles.add(star);
  }
  anchor.object3D.add(sparkles);
  const start = performance.now();
  function rise(now) {
    const t = (now - start) / 1350;
    if (t >= 1) {
      sparkles.removeFromParent();
      geometry.dispose();
      material.dispose();
      return;
    }
    sparkles.rotation.y = t * 2;
    sparkles.position.y = t * 0.44;
    sparkles.children.forEach((star, i) => {
      const size = Math.sin(t * Math.PI) * (1 + 0.5 * Math.sin(t * 12 + i));
      star.scale.set(size, size * 2, size);
    });
    requestAnimationFrame(rise);
  }
  requestAnimationFrame(rise);
}

async function startScanner() {
  if (location.protocol === 'file:' || !window.isSecureContext) {
    fail('เปิดเว็บผ่าน HTTPS หรือ localhost เพื่อใช้กล้อง');
    return;
  }
  const scene = document.importNode(document.querySelector('#scanner').content, true).querySelector('a-scene');
  const anchor = scene.querySelector('#character');
  const wandAnchor = scene.querySelector('#wand');
  const visible = new Set();
  const players = new Map();
  const wandModels = new Map();
  const tabs = controls.querySelectorAll('[data-tab]');
  const offers = document.querySelector('#offers');
  const spellList = document.querySelector('#spells');
  const requirements = document.querySelector('#requirements');
  let training;
  let wand = selectedWand;
  let panel = 'character';
  let house = sessionStorage.getItem('greekHouse');
  let heldWand;
  let casting = false;
  let choices = [];
  let browsing = !wand;
  let lifting = false;
  let cooldownUntil = Number(sessionStorage.getItem('nextCast')) || 0;
  let lastSecond = -1;


  function playerModel() {
    return players.get(currentMage())?.getObject3D('mesh');
  }

  function updateEquipment() {
    const grip = playerModel()?.getObjectByName('WandGrip');
    const display = wandModels.get(wand?.id);
    const model = display?.getObject3D('mesh');
    training.rack.visible = browsing && panel === 'wand';
    const equip = !!(!training.rack.visible && !lifting && model && grip && visible.has('character') && visible.has('wand'));
    for (const item of wandModels.values()) item.object3D.visible = item === display && !equip && !training.rack.visible;
    if (model && grip && !heldWand) {
      heldWand = model.clone();
      heldWand.visible = false;
    }
    if (heldWand) {
      if (grip && heldWand.parent !== grip) grip.add(heldWand);
      heldWand.visible = equip;
    }
    training.book.visible = equip && visible.has('dummy');
  }

  function chooseWand(choice, announce = true) {
    if (casting || lifting) return;
    browsing = false;
    lifting = announce;
    heldWand?.removeFromParent();
    heldWand = null;
    wand = choice;
    sessionStorage.setItem('chosenWand', choice.id);
    if (!wandModels.has(choice.id)) {
      const item = document.createElement('a-gltf-model');
      item.setAttribute('src', 'assets/models/wands/original/' + choice.id + '.glb');
      item.setAttribute('position', '0 -0.21 0.08');
      item.setAttribute('scale', '2.5 2.5 2.5');
      item.addEventListener('model-loaded', refresh);
      item.addEventListener('model-error', () => {
        if (wand === choice) fail('โหลดไม้กายสิทธิ์ไม่ได้ กรุณาลองใหม่');
      });
      wandModels.set(choice.id, item);
      wandAnchor.append(item);
    }
    if (announce) {
      const item = wandModels.get(choice.id);
      item.setAttribute('animation__rise', 'property: position; from: 0 -0.6 0; to: 0 -0.21 0.08; dur: 650; easing: easeOutCubic');
      setTimeout(() => {
        lifting = false;
        refresh();
      }, 670);
      sparkle(wandAnchor);
      announceName(choice.name);
      if (visible.size === 3 && house) panel = 'dummy';
    }
    refresh();
  }

  function deal() {
    offers.replaceChildren();
    browsing = true;
    choices = drawWands();
    training?.fillRack(choices);
    for (const choice of choices) {
      const button = document.createElement('button');
      const image = new Image();
      image.src = 'assets/models/wands/original/' + choice.id + '.png';
      image.alt = '';
      button.style.setProperty('--tone', choice.color);
      button.dataset.wand = choice.id;
      button.append(image, choice.name);
      button.onclick = () => chooseWand(choice);
      offers.append(button);
    }
  }

  function secondsLeft() {
    return Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
  }

  function readyToCast() {
    return visible.size === 3 && house && heldWand?.visible && !casting && !secondsLeft();
  }

  function cast(spell, special) {
    if (!readyToCast()) return;
    casting = true;
    cooldownUntil = Date.now() + 10000;
    sessionStorage.setItem('nextCast', String(cooldownUntil));
    announceName(spell[0]);
    training.cast(playerModel(), heldWand, spell, special, () => {
      casting = false;
      refresh();
    });
    refresh();
  }

  function fillSpells() {
    spellList.replaceChildren();
    if (!house) return;
    const spells = [...basicSpells, ...houseSpells[house]];
    spells.forEach((spell, i) => {
      const button = document.createElement('button');
      button.textContent = spell[0];
      button.style.setProperty('--tone', '#' + spell[1].toString(16).padStart(6, '0'));
      button.onclick = () => cast(spell, i === 4);
      spellList.append(button);
    });
  }

  function refresh() {
    if (failed || !training) return;
    controls.hidden = !visible.size;
    guide.hidden = !!visible.size;
    if (!visible.size) announcement.hidden = true;
    for (const [id, player] of players) {
      player.object3D.visible = id === currentMage();
      const model = player.getObject3D('mesh');
      if (model) applyHouseColors(model);
    }
    updateEquipment();
    for (const tab of tabs) {
      const id = tab.dataset.tab;
      tab.disabled = !visible.has(id) || casting;
      tab.setAttribute('aria-pressed', String(id === panel));
      document.querySelector('#' + id + '-panel').hidden = id !== panel;
    }
    for (const button of controls.querySelectorAll('[data-house], [data-mage], [data-wand]')) {
      const chosen = button.dataset.mage === currentMage() ||
        (button.dataset.house && button.dataset.house === house) ||
        (button.dataset.wand && button.dataset.wand === wand?.id);
      button.setAttribute('aria-pressed', String(!!chosen));
    }
    const missing = [...tabs].filter(tab => !visible.has(tab.dataset.tab)).map(tab => tab.textContent[0]);
    if (!visible.size) message.textContent = 'ส่องการ์ดให้เห็นครบทั้งกรอบ เริ่มที่ใบ 1';
    else if (panel === 'character') message.textContent = mageTypes[currentMage()].name + (house ? ' · บ้าน' + houseNames[house] : ' · เลือกบ้านของคุณ');
    else if (panel === 'wand') message.textContent = wand && !browsing ? 'ไม้ที่เลือก · ' + wand.name : 'แตะเลือกไม้กายสิทธิ์ 1 อัน';
    else message.textContent = 'ลานฝึก · ' + (house ? 'บ้าน' + houseNames[house] : 'หุ่นฝึกเวท');
    for (const button of document.querySelectorAll('#wand-panel button')) button.disabled = lifting;
    if (missing.length) requirements.textContent = 'ให้กล้องเห็นการ์ดใบที่ ' + missing.join(' และ ') + ' ด้วย';
    else if (!house) requirements.textContent = 'แตะ 1 นักเวท เพื่อเลือกบ้าน';
    else if (!wand) requirements.textContent = 'แตะ 2 ไม้ เพื่อเลือกไม้กายสิทธิ์';
    else if (!heldWand?.visible) requirements.textContent = 'กำลังเตรียมไม้กายสิทธิ์…';
    else if (secondsLeft()) requirements.textContent = 'ร่ายได้อีกครั้งใน ' + secondsLeft() + ' วินาที';
    else requirements.textContent = 'เปิดตำราแล้ว · แตะคาถาเพื่อร่าย';
    spellList.hidden = !house || !wand || missing.length > 0;
    for (const button of spellList.children) button.disabled = !readyToCast();
  }

  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || casting) return;
    if (button.dataset.tab === 'wand' && !lifting) browsing = true;
    if (button.dataset.tab && visible.has(button.dataset.tab)) panel = button.dataset.tab;
    if (button.dataset.mage) sessionStorage.setItem('mage', button.dataset.mage);
    if (button.dataset.house) {
      house = button.dataset.house;
      sessionStorage.setItem('greekHouse', house);
      fillSpells();
      celebrate(house, anchor);
      if (visible.has('wand')) panel = visible.has('dummy') && wand ? 'dummy' : 'wand';
    }
    refresh();
  });
  document.querySelector('#redraw').onclick = () => { deal(); refresh(); };
  deal();
  fillSpells();

  await loadScript('https://aframe.io/releases/1.5.0/aframe.min.js');
  await loadScript('https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js');
  for (const [id, mage] of Object.entries(mageTypes)) {
    const player = document.createElement('a-gltf-model');
    player.setAttribute('position', '0 -0.48 0.08');
    player.setAttribute('visible', String(id === currentMage()));
    player.addEventListener('model-loaded', refresh);
    player.addEventListener('model-error', () => fail('โหลดตัวละครไม่ได้ กรุณาลองใหม่'));
    player.setAttribute('src', mage.model);
    players.set(id, player);
    anchor.append(player);
  }

  for (const target of scene.querySelectorAll('[mindar-image-target]')) {
    target.addEventListener('targetFound', () => {
      const first = !visible.size;
      visible.add(target.id);
      if (first || !visible.has(panel)) panel = target.id;
      if (!house && visible.has('character')) panel = 'character';
      else if (!wand && visible.has('wand')) panel = 'wand';
      else if (visible.size === 3) panel = 'dummy';
      else if (target.id === 'dummy' || (target.id === 'wand' && !visible.has('dummy'))) panel = target.id;
      refresh();
    });
    target.addEventListener('targetLost', () => {
      visible.delete(target.id);
      training.stop();
      if (panel === target.id) panel = visible.values().next().value || 'character';
      refresh();
    });
  }
  scene.addEventListener('arReady', () => {
    clearTimeout(loadTimer);
    if (failed) return;
    document.querySelector('#retry').hidden = true;
    training = createTrainingGround(scene);
    training.fillRack(choices);
    scene.canvas.addEventListener('click', event => {
      const index = training.pickedSlot(event);
      if (index !== -1) chooseWand(choices[index]);
    });
    if (wand) chooseWand(wand, false);
    refresh();
    setInterval(() => {
      const seconds = secondsLeft();
      if (seconds !== lastSecond) {
        lastSecond = seconds;
        refresh();
      }
    }, 250);
  });
  scene.addEventListener('arError', () => fail('เปิดกล้องไม่ได้ ตรวจสิทธิ์กล้องแล้วลองอีกครั้ง'));
  loadTimer = setTimeout(() => {
    message.textContent = 'กำลังรอกล้องและไฟล์การ์ด ตรวจสิทธิ์กล้องหรือกดลองอีกครั้ง';
    document.querySelector('#retry').hidden = false;
  }, 25000);
  document.body.append(scene);
  window.addEventListener('pagehide', () => {
    window.speechSynthesis?.cancel();
    scene.systems?.['mindar-image-system']?.video?.srcObject?.getTracks().forEach(track => track.stop());
  });
}

window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});
startScanner().catch(() => fail('โหลดระบบ AR ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ต'));

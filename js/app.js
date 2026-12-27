const houses = {
  Zeus: {
    traits: 'อินทรี · ความเป็นผู้นำและความยุติธรรม',
    spell: 'Wrath of Olympus',
    effect: 'เรียกสายฟ้าจากท้องฟ้าลงมาผ่าเป้าหมาย'
  },
  Poseidon: {
    traits: 'ม้าสมุทร · ความแข็งแกร่งและการปรับตัว',
    spell: "Ocean’s Fury",
    effect: 'เรียกคลื่นยักษ์ซัดเป้าหมาย'
  },
  Hades: {
    traits: 'เซอร์เบอรัส · ความสุขุมและเด็ดขาด',
    spell: 'Soul Reaper',
    effect: 'เรียกวิญญาณจากใต้พิภพโจมตีเป้าหมาย'
  },
  Ares: {
    traits: 'หมูป่า · ความกล้าหาญและจิตวิญญาณนักรบ',
    spell: 'War of Flames',
    effect: 'เรียกหอกเพลิงพุ่งเข้าใส่เป้าหมาย'
  }
};

const buttons = document.querySelectorAll('.houses button');
const details = document.querySelector('#details');

function selectHouse(selected) {
  const name = selected.dataset.house;
  const house = houses[name];
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  details.style.setProperty('--accent', selected.style.getPropertyValue('--accent'));
  document.querySelector('#house').textContent = 'House of ' + name;
  document.querySelector('#traits').textContent = house.traits;
  document.querySelector('#spell').textContent = house.spell;
  document.querySelector('#effect').textContent = house.effect;
  details.hidden = false;
  sessionStorage.setItem('greekHouse', name);
}

for (const button of buttons) {
  if (button.dataset.house === sessionStorage.getItem('greekHouse')) {
    selectHouse(button);
  }
  button.addEventListener('click', () => selectHouse(button));
}

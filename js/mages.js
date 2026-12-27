const mageTypes = {
  male: { name: 'นักเวทชาย', model: 'assets/models/characters/male.glb' },
  female: { name: 'นักเวทหญิง', model: 'assets/models/characters/female.glb' }
};

function currentMage() {
  return sessionStorage.getItem('mage') === 'female' ? 'female' : 'male';
}

function applyHouseColors(model) {
  const house = sessionStorage.getItem('greekHouse');
  const palette = {
    Zeus: [0x8752da, 0xf3b64a],
    Poseidon: [0x246fcc, 0xc5dfee],
    Hades: [0x10775e, 0x9bcabe],
    Ares: [0xb72c37, 0xe38b4b]
  };
  const [cloth, trim] = palette[house] || [0x465681, 0xf3b64a];
  model.getObjectByName('HouseMesh').material.color.setHex(cloth);
  model.getObjectByName('TrimMesh').material.color.setHex(trim);
}

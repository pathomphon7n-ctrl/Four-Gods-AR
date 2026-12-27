const list = document.querySelector('.choices');
const dialog = document.querySelector('dialog');
const stage = document.querySelector('.stage');
const base = 'assets/models/wands/original/';
const house = sessionStorage.getItem('greekHouse');
if (house) document.querySelector('#house').textContent = 'House of ' + house;

function drawThree() {
  list.replaceChildren();
  for (const wand of drawWands()) {
    const card = document.createElement('button');
    const image = new Image();
    image.src = base + wand.id + '.png';
    image.alt = '';
    card.style.setProperty('--tone', wand.color);
    card.append(image, wand.name);
    card.addEventListener('click', () => preview(wand));
    list.append(card);
  }
}

function preview(wand) {
  dialog.style.setProperty('--tone', wand.color);
  document.querySelector('#wand-name').textContent = wand.name;
  document.querySelector('#detail').textContent = wand.detail;
  const poster = new Image();
  poster.alt = wand.name;
  poster.src = base + wand.id + '.png';
  stage.replaceChildren(poster);
  dialog.showModal();

  // Keep the rendered image visible until the interactive view is ready.
  if (location.protocol !== 'file:') {
    const viewer = document.createElement('model-viewer');
    viewer.setAttribute('alt', wand.name);
    viewer.setAttribute('camera-controls', '');
    viewer.setAttribute('disable-pan', '');
    viewer.setAttribute('camera-orbit', '10deg 90deg 105%');
    viewer.setAttribute('interaction-prompt', 'none');
    viewer.setAttribute('exposure', '1.15');
    viewer.addEventListener('load', () => poster.remove());
    viewer.addEventListener('error', () => viewer.remove());
    viewer.setAttribute('src', base + wand.id + '.glb');
    stage.append(viewer);
    if (!document.querySelector('#viewer-script')) {
      const script = document.createElement('script');
      script.id = 'viewer-script';
      script.type = 'module';
      script.src = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@4.1.0/dist/model-viewer.min.js';
      script.onerror = () => script.remove();
      document.head.append(script);
    }
  }

  document.querySelector('#confirm').onclick = () => {
    sessionStorage.setItem('chosenWand', wand.id);
    dialog.close();
    location.replace(location.search === '?from=ar' ? 'ar.html' : 'index.html');
  };
}

dialog.addEventListener('close', () => stage.replaceChildren());
document.querySelector('#close').addEventListener('click', () => dialog.close());
document.querySelector('#redraw').addEventListener('click', drawThree);
drawThree();

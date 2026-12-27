const buttons = document.querySelectorAll('.houses button');
const crest = document.querySelector('#crest');
const statusText = document.querySelector('#status');

function selectHouse(selected) {
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  crest.style.backgroundColor = selected.dataset.color;
  crest.textContent = selected.textContent[0];
  statusText.textContent = 'บ้านของคุณคือ ' + selected.textContent;
}

for (const button of buttons) {
  button.style.backgroundColor = button.dataset.color;
  if (button.textContent === sessionStorage.getItem('house')) {
    selectHouse(button);
  }
  button.addEventListener('click', () => {
    selectHouse(button);
    sessionStorage.setItem('house', button.textContent);
  });
}

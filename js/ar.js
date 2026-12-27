const message = document.querySelector('#status');
document.querySelector('#house').textContent = sessionStorage.getItem('greekHouse') || '';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

async function startScanner() {
  if (location.protocol === 'file:' || !window.isSecureContext) {
    message.textContent = 'เปิดเว็บผ่าน localhost หรือ HTTPS เพื่อใช้งานกล้อง';
    return;
  }
  const response = await fetch('assets/targets/three-cards.mind', { method: 'HEAD' });
  if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
    message.textContent = 'ยังไม่มีไฟล์สำหรับสแกนการ์ดทั้ง 3 ใบ';
    return;
  }
  message.textContent = 'กำลังเปิดกล้อง…';
  await loadScript('https://aframe.io/releases/1.5.0/aframe.min.js');
  await loadScript('https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js');

  const scene = document.importNode(document.querySelector('#scanner').content, true).querySelector('a-scene');
  const visibleCards = new Set();
  function renderCards() {
    message.textContent = visibleCards.size
      ? 'พบการ์ด ' + [...visibleCards].join(' · ')
      : 'ส่องกล้องไปที่การ์ด';
  }
  for (const target of scene.querySelectorAll('[mindar-image-target]')) {
    target.addEventListener('targetFound', () => {
      visibleCards.add(target.dataset.label);
      renderCards();
    });
    target.addEventListener('targetLost', () => {
      visibleCards.delete(target.dataset.label);
      renderCards();
    });
  }
  scene.addEventListener('arReady', renderCards);
  scene.addEventListener('arError', () => {
    message.textContent = 'เปิด AR ไม่สำเร็จ กรุณาตรวจสอบสิทธิ์กล้องและไฟล์การ์ด';
  });
  document.body.append(scene);
}

startScanner().catch(() => {
  message.textContent = 'โหลดระบบ AR ไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อ';
});

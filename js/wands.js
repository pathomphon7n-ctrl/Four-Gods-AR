const wands = [
  { id: 'thunderheart', name: 'ปีกอัสนี', color: '#edc26c', detail: 'ด้ามอเมทิสต์ ปีกทองคู่ และก้านหักมุมเหมือนสายฟ้า' },
  { id: 'tidewhisper', name: 'กระซิบสมุทร', color: '#70d5ff', detail: 'เกลียวคลื่นสีครามโอบไข่มุกใต้ด้าม' },
  { id: 'soulbinder', name: 'พันธวิญญาณ', color: '#5aebac', detail: 'กิ่งไม้ดำคดงอ ประดับผลึกสีเขียวกับโซ่ทองเก่า' },
  { id: 'bloodflame', name: 'เตาหลอมอัคคี', color: '#ff824e', detail: 'ปลอกทองแดงซ้อนเกล็ด เผยแกนไฟสีส้มแดง' },
  { id: 'briar', name: 'กุหลาบหนาม', color: '#ff89a2', detail: 'เถาหนามสีมะกอกพันรอบด้ามไม้และดอกกุหลาบ' },
  { id: 'moonlace', name: 'จันทร์กระจ่าง', color: '#ffe2ae', detail: 'ก้านงาช้างเรียวโค้ง ท้ายด้ามรูปจันทร์เสี้ยว' },
  { id: 'verdant', name: 'ไผ่หยก', color: '#67dbb8', detail: 'ลำไผ่หยกเป็นข้อ ประดับพู่สีแดงและใบไผ่' },
  { id: 'sandglass', name: 'ทรายกาล', color: '#ffbc63', detail: 'นาฬิกาทรายทองเหลืองบนด้ามไม้สีอำพัน' },
  { id: 'frostveil', name: 'เกล็ดเหมันต์', color: '#9cbbff', detail: 'เหลี่ยมผลึกน้ำแข็งไล่จากน้ำเงินเข้มถึงฟ้าอ่อน' },
  { id: 'nightloom', name: 'ทอราตรี', color: '#ef86f5', detail: 'ก้านเกลียวคู่สีม่วงดำร้อยแสงดาวสีชมพู' }
];

const selectedWand = wands.find(wand => wand.id === sessionStorage.getItem('chosenWand'));
const wandLink = document.querySelector('[data-wand-link]');
if (wandLink && selectedWand) {
  wandLink.textContent = 'เปลี่ยนไม้ · ' + selectedWand.name;
}


function drawWands() {
  const pool = [...wands];
  const result = [];
  while (result.length < 3) {
    const index = Math.floor(Math.random() * pool.length);
    result.push(pool.splice(index, 1)[0]);
  }
  return result;
}

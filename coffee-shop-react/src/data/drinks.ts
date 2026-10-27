import type { Drink } from '../types';

export const drinks: Drink[] = [
  { id: 'americano', name: 'Americano', nameTh: 'อเมริกาโน่', category: 'coffee', price: 45, description: 'เอสเปรสโซเติมน้ำร้อน รสเข้มแต่ไม่หนัก' },
  { id: 'latte', name: 'Latte', nameTh: 'ลาเต้', category: 'coffee', price: 55, description: 'กาแฟผสมนมสตีมเนื้อนุ่ม ขมน้อย' },
  { id: 'mocha', name: 'Mocha', nameTh: 'มอคค่า', category: 'coffee', price: 60, description: 'กาแฟกับช็อกโกแลตและนม หวานกลมกล่อม' },
  { id: 'matcha-latte', name: 'Matcha Latte', nameTh: 'มัทฉะลาเต้', category: 'non-coffee', price: 65, description: 'ชาเขียวมัทฉะกับนม หอมชาชัด' },
  { id: 'thai-tea', name: 'Thai Tea', nameTh: 'ชาไทย', category: 'non-coffee', price: 45, description: 'ชาไทยหอมเข้ม ใส่นมข้นหวาน' },
];

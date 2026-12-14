export type DrinkCategory = 'coffee' | 'non-coffee';

// Lab 10: id มาจาก MongoDB เป็น ObjectId (ข้อความ 24 ตัวอักษร) จึงเปลี่ยนจาก number เป็น string
export type Drink = {
  id: string;
  name: string;
  nameTh: string;
  category: DrinkCategory;
  price: number;
  description: string;
};

export type NewDrink = Omit<Drink, 'id'>;

export type Temperature = 'hot' | 'iced' | 'frappe';

export const temperatureLabel: Record<Temperature, string> = {
  hot: 'ร้อน',
  iced: 'เย็น',
  frappe: 'ปั่น',
};

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'picked_up';

export const statusLabel: Record<OrderStatus, string> = {
  pending: 'รอทำ',
  preparing: 'กำลังทำ',
  ready: 'เสร็จแล้ว รับได้เลย',
  picked_up: 'รับแล้ว',
};

// ปุ่มถัดไปของบาริสต้า: รอทำ → กำลังทำ → เสร็จ → รับแล้ว
export const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'preparing',
  preparing: 'ready',
  ready: 'picked_up',
};

export type Order = {
  id: string;
  customerName: string;
  menuId: string;
  // Lab 10: ราคาต่อแก้วตอนสั่ง (API คัดลอกเก็บไว้) ร้านขึ้นราคาทีหลังยอดเก่าไม่เปลี่ยน
  unitPrice: number;
  quantity: number;
  temperature: Temperature;
  comment: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
};

export type NewOrder = Pick<Order, 'customerName' | 'menuId' | 'quantity' | 'temperature' | 'comment'>;

export type OrderChanges = Partial<Pick<Order, 'quantity' | 'comment' | 'status'>>;

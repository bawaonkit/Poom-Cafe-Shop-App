export type DrinkCategory = 'coffee' | 'non-coffee';

// Lab 09: id มาจาก Express API เป็น number จึงเปลี่ยน type ให้ตรงกับ API แทนการแปลงเป็น string
export type Drink = {
  id: number;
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

export type Order = {
  id: number;
  customerName: string;
  menuId: number;
  quantity: number;
  temperature: Temperature;
  comment: string;
  createdAt: string;
  updatedAt: string;
};

export type NewOrder = Pick<Order, 'customerName' | 'menuId' | 'quantity' | 'temperature' | 'comment'>;

export type OrderChanges = Partial<Pick<Order, 'quantity' | 'comment'>>;

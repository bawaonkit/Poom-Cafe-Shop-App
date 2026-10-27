export type DrinkCategory = 'coffee' | 'non-coffee';

export type Drink = {
  id: string;
  name: string;
  nameTh: string;
  category: DrinkCategory;
  price: number;
  description: string;
};

export type Temperature = 'hot' | 'iced' | 'frappe';

export const temperatureLabel: Record<Temperature, string> = {
  hot: 'ร้อน',
  iced: 'เย็น',
  frappe: 'ปั่น',
};

export type Order = {
  id: string;
  customerName: string;
  menuId: string;
  quantity: number;
  temperature: Temperature;
  comment: string;
  createdAt: string;
  updatedAt: string;
};

export type NewOrder = Pick<Order, 'customerName' | 'menuId' | 'quantity' | 'temperature' | 'comment'>;

export type OrderChanges = Partial<Pick<Order, 'quantity' | 'comment'>>;

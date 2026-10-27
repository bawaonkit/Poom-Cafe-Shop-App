export type DrinkCategory = 'coffee' | 'non-coffee';

export type Drink = {
  id: string;
  name: string;
  nameTh: string;
  category: DrinkCategory;
  price: number;
  description: string;
};

export type Order = {
  id: string;
  customerName: string;
  menuId: string;
  quantity: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
};

export type NewOrder = Pick<Order, 'customerName' | 'menuId' | 'quantity' | 'comment'>;

export type OrderChanges = Partial<Pick<Order, 'quantity' | 'comment'>>;

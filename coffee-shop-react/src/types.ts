export type DrinkCategory = 'coffee' | 'non-coffee';

export type Drink = {
  id: string;
  name: string;
  nameTh: string;
  category: DrinkCategory;
  price: number;
  description: string;
};

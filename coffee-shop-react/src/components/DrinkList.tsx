import type { Drink } from '../types';
import { DrinkCard } from './DrinkCard';

type DrinkListProps = {
  drinks: Drink[];
  isStaff: boolean;
  onUpdatePrice: (id: string, price: number) => Promise<string | null>;
};

export function DrinkList({ drinks, isStaff, onUpdatePrice }: DrinkListProps) {
  if (drinks.length === 0) {
    return <p role="status" className="empty">ไม่พบเมนูที่ค้นหา</p>;
  }

  return (
    <div className="drink-grid">
      {drinks.map(drink => (
        // ใช้ id ที่คงที่เป็น key ไม่ใช้ index เพื่อให้ state ติดกับเมนูเดิมเมื่อเรียงใหม่
        <DrinkCard key={drink.id} drink={drink} isStaff={isStaff} onUpdatePrice={onUpdatePrice} />
      ))}
    </div>
  );
}

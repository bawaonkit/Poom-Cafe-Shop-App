import type { Drink } from '../types';
import { DrinkCard } from './DrinkCard';

type DrinkListProps = { drinks: Drink[] };

export function DrinkList({ drinks }: DrinkListProps) {
  if (drinks.length === 0) {
    return <p role="status" className="empty">ไม่พบเมนูที่ค้นหา</p>;
  }

  return (
    <div className="drink-grid">
      {drinks.map(drink => (
        // ใช้ id ที่คงที่เป็น key ไม่ใช้ index เพื่อให้ state ติดกับเมนูเดิมเมื่อเรียงใหม่
        <DrinkCard key={drink.id} drink={drink} />
      ))}
    </div>
  );
}

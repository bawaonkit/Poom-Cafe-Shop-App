import { useState } from 'react';
import type { Drink } from '../types';
import { DrinkFilters } from './DrinkFilters';
import { DrinkList } from './DrinkList';

type MenuPageProps = {
  drinks: Drink[];
  isStaff: boolean;
  onUpdatePrice: (id: string, price: number) => Promise<string | null>;
};

const categoryWords: Record<Drink['category'], string> = {
  coffee: 'กาแฟ coffee',
  'non-coffee': 'non-coffee ชา นม',
};

export function MenuPage({ drinks, isStaff, onUpdatePrice }: MenuPageProps) {
  // MenuPage เป็นเจ้าของ query เพราะทั้ง DrinkFilters และ DrinkList ต้องใช้ค่าเดียวกัน
  const [query, setQuery] = useState('');
  const [reversed, setReversed] = useState(false);

  // derived data: คำนวณจาก drinks + query ทุก render ไม่ต้องเก็บเป็น state
  const keyword = query.trim().toLowerCase();
  const matched = drinks.filter(drink =>
    [drink.name, drink.nameTh, categoryWords[drink.category]].some(text =>
      text.toLowerCase().includes(keyword),
    ),
  );
  const visibleDrinks = reversed ? [...matched].reverse() : matched;

  return (
    <section aria-labelledby="menu-heading">
      <h2 id="menu-heading">เมนูเครื่องดื่ม</h2>
      <DrinkFilters query={query} onQueryChange={setQuery} />
      <p className="count">
        พบ {visibleDrinks.length} จาก {drinks.length} เมนู{' '}
        <button type="button" className="link-button" onClick={() => setReversed(r => !r)}>
          เรียงกลับด้าน
        </button>
      </p>
      <DrinkList drinks={visibleDrinks} isStaff={isStaff} onUpdatePrice={onUpdatePrice} />
    </section>
  );
}

import { useState } from 'react';
import type { Drink } from '../types';

type DrinkCardProps = { drink: Drink };

const categoryLabel: Record<Drink['category'], string> = {
  coffee: 'กาแฟ',
  'non-coffee': 'ไม่ใช่กาแฟ',
};

export function DrinkCard({ drink }: DrinkCardProps) {
  // state ของการ์ดแต่ละใบ: เปิดดูรายละเอียดหรือไม่ (สมุดประจำเคาน์เตอร์ของการ์ดใบนี้)
  const [open, setOpen] = useState(false);

  return (
    <article className="drink-card">
      <h3>
        {drink.nameTh} <span className="en">({drink.name})</span>
      </h3>
      <p>
        <span className="badge">{categoryLabel[drink.category]}</span>{' '}
        <strong>{drink.price} บาท</strong>
      </p>
      <button type="button" className="link-button" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        {open ? 'ซ่อนรายละเอียด' : 'ดูรายละเอียด'}
      </button>
      {open && <p>{drink.description}</p>}
    </article>
  );
}

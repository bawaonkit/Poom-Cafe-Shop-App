import { useState, type FormEvent } from 'react';
import type { Drink } from '../types';

type DrinkCardProps = {
  drink: Drink;
  isStaff: boolean;
  onUpdatePrice: (id: string, price: number) => Promise<string | null>;
};

const categoryLabel: Record<Drink['category'], string> = {
  coffee: 'กาแฟ',
  'non-coffee': 'ไม่ใช่กาแฟ',
};

export function DrinkCard({ drink, isStaff, onUpdatePrice }: DrinkCardProps) {
  // state ของการ์ดแต่ละใบ: เปิดดูรายละเอียดหรือไม่ (สมุดประจำเคาน์เตอร์ของการ์ดใบนี้)
  const [open, setOpen] = useState(false);
  // แก้ราคา (เฉพาะพนักงาน): ข้อความในช่องกรอก, error, กำลังบันทึก
  const [editing, setEditing] = useState(false);
  const [priceText, setPriceText] = useState('');
  const [priceError, setPriceError] = useState('');
  const [saving, setSaving] = useState(false);

  function startEdit() {
    setPriceText(String(drink.price));
    setPriceError('');
    setEditing(true);
  }

  async function savePrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = Number(priceText);
    // ตรวจก่อนส่ง (API ตรวจซ้ำอีกชั้น)
    if (!/^\d+$/.test(priceText.trim()) || price < 1 || price > 500) {
      setPriceError('ราคาต้องเป็นจำนวนเต็ม 1–500 บาท');
      return;
    }
    setSaving(true);
    const error = await onUpdatePrice(drink.id, price);
    setSaving(false);
    if (error) setPriceError(error);
    else setEditing(false);
  }

  const showEditor = isStaff && editing;

  return (
    <article className="drink-card">
      <h3>
        {drink.nameTh} <span className="en">({drink.name})</span>
      </h3>
      <p>
        <span className="badge">{categoryLabel[drink.category]}</span>{' '}
        <strong>{drink.price} บาท</strong>
      </p>
      {showEditor && (
        <form className="price-editor" onSubmit={savePrice} noValidate>
          <label>
            ราคาใหม่ (บาท)
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={500}
              step={1}
              autoFocus
              value={priceText}
              aria-invalid={Boolean(priceError)}
              onChange={event => setPriceText(event.target.value)}
            />
          </label>
          <div className="price-editor-actions">
            <button type="submit" disabled={saving}>
              {saving ? 'กำลังบันทึก…' : 'บันทึก'}
            </button>
            <button type="button" className="secondary" disabled={saving} onClick={() => setEditing(false)}>
              ยกเลิก
            </button>
          </div>
          {priceError && (
            <span role="alert" className="field-error">
              {priceError}
            </span>
          )}
        </form>
      )}
      <div className="card-actions">
        <button type="button" className="link-button" onClick={() => setOpen(o => !o)} aria-expanded={open}>
          {open ? 'ซ่อนรายละเอียด' : 'ดูรายละเอียด'}
        </button>
        {isStaff && !editing && (
          <button
            type="button"
            className="staff-small"
            onClick={startEdit}
            aria-label={`แก้ราคา ${drink.nameTh}`}
          >
            แก้ราคา
          </button>
        )}
      </div>
      {open && <p>{drink.description}</p>}
    </article>
  );
}

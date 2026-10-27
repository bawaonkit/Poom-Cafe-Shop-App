import { useState, type FormEvent } from 'react';
import type { DrinkCategory, NewDrink } from '../types';
import type { FieldErrors } from '../services/http';

type AddDrinkFormProps = {
  onSubmit: (drink: NewDrink) => Promise<FieldErrors | null>;
};

const emptyForm = { name: '', nameTh: '', category: 'coffee', price: '', description: '' };

export function AddDrinkForm({ onSubmit }: AddDrinkFormProps) {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof typeof emptyForm, value: string) {
    setValues(current => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // ตรวจเบื้องต้นให้ผู้ใช้เห็นเร็ว แต่ server ยังตรวจซ้ำทุกครั้ง (409 ชื่อซ้ำตรวจได้ที่ server เท่านั้น)
    const clientErrors: FieldErrors = {};
    if (values.name.trim().length < 3) clientErrors.name = ['ชื่ออังกฤษอย่างน้อย 3 ตัวอักษร'];
    if (!values.nameTh.trim()) clientErrors.nameTh = ['กรอกชื่อภาษาไทย'];
    if (!values.description.trim()) clientErrors.description = ['เขียนคำอธิบายสั้น ๆ ด้วยคำของตัวเอง'];
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setSubmitting(true);
    const serverErrors = await onSubmit({
      name: values.name.trim(),
      nameTh: values.nameTh.trim(),
      category: values.category as DrinkCategory,
      price: Number(values.price),
      description: values.description.trim(),
    });
    setSubmitting(false);
    if (serverErrors) {
      setErrors(serverErrors);
      return;
    }
    setValues(emptyForm);
  }

  const fieldError = (field: string) =>
    errors[field] && <span className="field-error">{errors[field].join(', ')}</span>;

  return (
    <form className="order-form" onSubmit={handleSubmit} noValidate>
      <label>
        ชื่อเมนู (อังกฤษ)
        <input value={values.name} onChange={event => update('name', event.target.value)} />
      </label>
      {fieldError('name')}
      <label>
        ชื่อเมนู (ไทย)
        <input value={values.nameTh} onChange={event => update('nameTh', event.target.value)} />
      </label>
      {fieldError('nameTh')}
      <label>
        หมวด
        <select value={values.category} onChange={event => update('category', event.target.value)}>
          <option value="coffee">กาแฟ</option>
          <option value="non-coffee">ไม่ใช่กาแฟ</option>
        </select>
      </label>
      {fieldError('category')}
      <label>
        ราคา (บาท)
        <input
          type="number"
          min={1}
          max={500}
          value={values.price}
          onChange={event => update('price', event.target.value)}
        />
      </label>
      {fieldError('price')}
      <label>
        คำอธิบาย
        <input value={values.description} onChange={event => update('description', event.target.value)} />
      </label>
      {fieldError('description')}
      <button type="submit" disabled={submitting}>
        {submitting ? 'กำลังเพิ่ม…' : 'เพิ่มเมนู'}
      </button>
    </form>
  );
}

import { useState, type FormEvent } from 'react';
import { temperatureLabel, type Drink, type NewOrder, type Temperature } from '../types';
import type { FieldErrors } from '../services/orderApi';

type OrderFormProps = {
  drinks: Drink[];
  onSubmit: (order: NewOrder) => Promise<FieldErrors | null>;
};

const emptyForm = { customerName: '', menuId: '', quantity: '1', temperature: '', comment: '' };

export function validateOrder(values: typeof emptyForm, drinks: Drink[]): FieldErrors {
  const errors: FieldErrors = {};
  if (values.customerName.trim().length < 2) errors.customerName = ['กรอกชื่ออย่างน้อย 2 ตัวอักษร'];
  if (!drinks.some(drink => String(drink.id) === values.menuId)) errors.menuId = ['กรุณาเลือกเครื่องดื่ม'];
  const quantity = Number(values.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    errors.quantity = ['จำนวนต้องเป็นจำนวนเต็ม 1–10'];
  }
  if (!(values.temperature in temperatureLabel)) errors.temperature = ['กรุณาเลือกแบบ ร้อน/เย็น/ปั่น'];
  return errors;
}

export function OrderForm({ drinks, onSubmit }: OrderFormProps) {
  // controlled form: ค่าทุกช่องอยู่ใน state และ input แสดงค่าจาก state
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof typeof emptyForm, value: string) {
    setValues(current => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clientErrors = validateOrder(values, drinks);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setSubmitting(true);
    const serverErrors = await onSubmit({
      customerName: values.customerName.trim(),
      menuId: Number(values.menuId),
      quantity: Number(values.quantity),
      temperature: values.temperature as Temperature,
      comment: values.comment.trim(),
    });
    setSubmitting(false);

    if (serverErrors) {
      // API error: เก็บค่าที่กรอกไว้ ให้ผู้ใช้แก้แล้วส่งใหม่
      setErrors(serverErrors);
      return;
    }
    setValues(emptyForm);
  }

  const fieldError = (field: string) =>
    errors[field] && (
      <span className="field-error" id={`${field}-error`}>
        {errors[field].join(', ')}
      </span>
    );

  return (
    <form className="order-form" onSubmit={handleSubmit} noValidate>
      <label>
        ชื่อลูกค้า
        <input
          value={values.customerName}
          onChange={event => update('customerName', event.target.value)}
          aria-invalid={Boolean(errors.customerName)}
          aria-describedby="customerName-error"
        />
      </label>
      {fieldError('customerName')}

      <label>
        เครื่องดื่ม
        <select
          value={values.menuId}
          onChange={event => update('menuId', event.target.value)}
          aria-invalid={Boolean(errors.menuId)}
          aria-describedby="menuId-error"
        >
          <option value="">-- เลือกเครื่องดื่ม --</option>
          {drinks.map(drink => (
            <option key={drink.id} value={drink.id}>
              {drink.nameTh} ({drink.price} บาท)
            </option>
          ))}
        </select>
      </label>
      {fieldError('menuId')}

      <label>
        จำนวนแก้ว
        <input
          type="number"
          min={1}
          max={10}
          value={values.quantity}
          onChange={event => update('quantity', event.target.value)}
          aria-invalid={Boolean(errors.quantity)}
          aria-describedby="quantity-error"
        />
      </label>
      {fieldError('quantity')}

      <fieldset aria-describedby="temperature-error">
        <legend>แบบ</legend>
        {(Object.keys(temperatureLabel) as Temperature[]).map(value => (
          <label key={value} className="radio">
            <input
              type="radio"
              name="temperature"
              value={value}
              checked={values.temperature === value}
              onChange={event => update('temperature', event.target.value)}
            />
            {temperatureLabel[value]}
          </label>
        ))}
      </fieldset>
      {fieldError('temperature')}

      <label>
        หมายเหตุ
        <input
          value={values.comment}
          placeholder="เช่น หวานน้อย"
          onChange={event => update('comment', event.target.value)}
        />
      </label>

      <button type="submit" disabled={submitting}>
        {submitting ? 'กำลังส่ง…' : 'สั่งเครื่องดื่ม'}
      </button>
    </form>
  );
}

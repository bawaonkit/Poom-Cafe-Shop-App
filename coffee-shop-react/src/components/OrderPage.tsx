import { useEffect, useState } from 'react';
import { statusLabel, temperatureLabel, type Drink, type NewOrder, type Order, type OrderStatus, type Temperature } from '../types';
import { ApiError, createOrder, deleteOrder, getOrders, updateOrder } from '../services/orderApi';
import { OrderForm } from './OrderForm';
import { OrderList } from './OrderList';

type OrderPageProps = { drinks: Drink[]; isStaff: boolean };

// ลูกค้ารอดูว่าแก้วตัวเองเสร็จหรือยัง จึงโหลดออร์เดอร์ใหม่ทุก 15 วินาที เฉพาะตอนเปิดแท็บนี้อยู่
const REFRESH_MS = 15000;

type LoadStatus = 'idle' | 'loading' | 'success' | 'error';

function describe(error: unknown) {
  if (error instanceof ApiError && error.status < 500) {
    return `${error.message} (HTTP ${error.status})`;
  }
  // network failure หรือ proxy ตอบ 502 เมื่อ API server ปิดอยู่
  return 'เชื่อมต่อ API ไม่ได้ ตรวจว่าเปิด server แล้วหรือยัง';
}

export function OrderPage({ drinks, isStaff }: OrderPageProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<LoadStatus>('idle');
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState<Temperature | 'all'>('all');

  // derived data: กรองจาก orders + filter ทุก render
  const visibleOrders = filter === 'all' ? orders : orders.filter(order => order.temperature === filter);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setStatus('loading');
      try {
        const data = await getOrders(controller.signal);
        setOrders(data);
        setStatus('success');
      } catch (error) {
        // cleanup ยกเลิก request เก่าแล้ว ไม่ต้องแสดง error
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setMessage(describe(error));
        setStatus('error');
      }
    }

    load();
    const timer = setInterval(async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        setOrders(await getOrders(controller.signal));
      } catch {
        // โหลดรอบถัดไปใหม่ ไม่ต้องรบกวนผู้ใช้
      }
    }, REFRESH_MS);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, []);

  async function handleCreate(input: NewOrder) {
    try {
      const created = await createOrder(input);
      // อัปเดต state หลัง API ตอบสำเร็จเท่านั้น
      setOrders(current => [...current, created]);
      setMessage(`รับออร์เดอร์ของ ${created.customerName} แล้ว`);
      return null;
    } catch (error) {
      setMessage(describe(error));
      return error instanceof ApiError ? error.fieldErrors : {};
    }
  }

  async function handleChangeQuantity(order: Order, quantity: number) {
    try {
      const updated = await updateOrder(order.id, { quantity });
      setOrders(current => current.map(item => (item.id === updated.id ? updated : item)));
    } catch (error) {
      setMessage(describe(error));
    }
  }

  async function handleChangeStatus(order: Order, next: OrderStatus) {
    try {
      const updated = await updateOrder(order.id, { status: next });
      setOrders(current => current.map(item => (item.id === updated.id ? updated : item)));
      setMessage(`ออร์เดอร์ของ ${order.customerName}: ${statusLabel[next]}`);
    } catch (error) {
      setMessage(describe(error));
    }
  }

  async function handleDelete(order: Order) {
    try {
      await deleteOrder(order.id);
      setOrders(current => current.filter(item => item.id !== order.id));
      setMessage(`ลบออร์เดอร์ของ ${order.customerName} แล้ว`);
    } catch (error) {
      setMessage(describe(error));
    }
  }

  return (
    <section aria-labelledby="order-heading" className="order-layout">
      <div>
        <h2 id="order-heading">สั่งเครื่องดื่ม</h2>
        <OrderForm drinks={drinks} onSubmit={handleCreate} />
      </div>
      <div>
        <h2>ออร์เดอร์ที่รับแล้ว</h2>
        <p role="status" className="muted">
          {message}
        </p>
        {status === 'loading' && <p role="status">กำลังโหลดออร์เดอร์…</p>}
        {status === 'error' && (
          <p role="alert" className="error">
            โหลดออร์เดอร์ไม่สำเร็จ
          </p>
        )}
        {status === 'success' && (
          <label className="inline-filter">
            กรองตามแบบ
            <select value={filter} onChange={event => setFilter(event.target.value as Temperature | 'all')}>
              <option value="all">ทั้งหมด ({orders.length})</option>
              {(Object.keys(temperatureLabel) as Temperature[]).map(value => (
                <option key={value} value={value}>
                  {temperatureLabel[value]}
                </option>
              ))}
            </select>
          </label>
        )}
        {status === 'success' && orders.length === 0 && (
          <p role="status" className="empty">
            ยังไม่มีออร์เดอร์
          </p>
        )}
        {status === 'success' && orders.length > 0 && (
          <OrderList
            orders={visibleOrders}
            drinks={drinks}
            isStaff={isStaff}
            onChangeQuantity={handleChangeQuantity}
            onChangeStatus={handleChangeStatus}
            onDelete={handleDelete}
          />
        )}
      </div>
    </section>
  );
}

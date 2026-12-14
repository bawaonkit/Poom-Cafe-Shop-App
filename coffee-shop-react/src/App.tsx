import { useEffect, useState } from 'react';
import type { Drink, NewDrink } from './types';
import { ApiError, getStaffPin } from './services/http';
import { createMenuItem, getMenu, updateMenuPrice } from './services/menuApi';
import { MenuPage } from './components/MenuPage';
import { OrderPage } from './components/OrderPage';
import { AddDrinkForm } from './components/AddDrinkForm';
import { StaffBar } from './components/StaffBar';

type LoadStatus = 'loading' | 'success' | 'error';

function App() {
  // App เป็นเจ้าของรายการเมนู เพราะทั้ง MenuPage, OrderPage และ AddDrinkForm ใช้ข้อมูลชุดเดียวกัน
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [message, setMessage] = useState('');
  const [isStaff, setIsStaff] = useState(() => Boolean(getStaffPin()));

  useEffect(() => {
    const controller = new AbortController();
    getMenu(controller.signal)
      .then(data => {
        setDrinks(data);
        setStatus('success');
      })
      .catch(error => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setStatus('error');
      });
    return () => controller.abort();
  }, []);

  async function handleAddDrink(input: NewDrink) {
    try {
      const created = await createMenuItem(input);
      setDrinks(current => [...current, created]);
      setMessage(`เพิ่ม ${created.nameTh} ในเมนูแล้ว (201)`);
      return null;
    } catch (error) {
      if (error instanceof ApiError && error.status < 500) {
        setMessage(`${error.message} (HTTP ${error.status}, requestId ${error.requestId ?? '-'})`);
        return error.fieldErrors;
      }
      setMessage('เชื่อมต่อ API ไม่ได้ ตรวจว่าเปิด Express server แล้วหรือยัง');
      return {};
    }
  }

  // พนักงานแก้ราคา: อัปเดต drinks ด้วยข้อมูลที่ API ส่งกลับ (ไม่เดาเอง) · คืนข้อความ error หรือ null ถ้าสำเร็จ
  async function handleUpdatePrice(id: string, price: number): Promise<string | null> {
    try {
      const updated = await updateMenuPrice(id, price);
      setDrinks(current => current.map(drink => (drink.id === updated.id ? updated : drink)));
      return null;
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) return 'PIN ไม่ถูกต้องหรือหมดอายุ ออกแล้วเข้าโหมดพนักงานใหม่';
        if (error.status === 404) return 'ไม่พบเมนูนี้แล้ว';
        if (error.status === 422) return 'ราคาต้องเป็นจำนวนเต็ม 1–500 บาท';
      }
      return 'บันทึกไม่สำเร็จ เชื่อมต่อ API ไม่ได้';
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="topbar">
          <a href="#top" className="brand">
            <span aria-hidden="true">☕</span> Poom Café
          </a>
          <nav aria-label="เมนูหลัก">
            <a href="#menu-heading">เมนู</a>
            <a href="#order-heading">สั่งเครื่องดื่ม</a>
            {isStaff && <a href="#add-drink-heading">เพิ่มเมนู</a>}
          </nav>
          <StaffBar isStaff={isStaff} onChange={setIsStaff} />
        </div>
        <div className="hero" id="top">
          <h1>Poom Café</h1>
          <p>ร้านกาแฟเล็ก ๆ สำหรับคนเรียนหนัก</p>
          <a href="#order-heading" className="hero-cta">
            สั่งเครื่องดื่มเลย
          </a>
        </div>
      </header>
      <main>
        {status === 'loading' && <p role="status">กำลังโหลดเมนู…</p>}
        {status === 'error' && (
          <p role="alert" className="error">
            โหลดเมนูไม่สำเร็จ ตรวจว่าเปิด Express API (port 3001) แล้วหรือยัง
          </p>
        )}
        {status === 'success' && (
          <>
            <MenuPage drinks={drinks} isStaff={isStaff} onUpdatePrice={handleUpdatePrice} />
            <OrderPage drinks={drinks} isStaff={isStaff} />
            {isStaff && (
            <section aria-labelledby="add-drink-heading" className="add-drink">
              <h2 id="add-drink-heading">เพิ่มเมนูใหม่ (พนักงาน)</h2>
              <AddDrinkForm onSubmit={handleAddDrink} />
              <p role="status" className="muted">
                {message}
              </p>
            </section>
            )}
          </>
        )}
      </main>
    </>
  );
}

export default App;

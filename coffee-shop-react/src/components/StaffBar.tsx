import { useEffect, useRef, useState, type FormEvent } from 'react';
import { checkStaffPin, setStaffPin } from '../services/http';

type StaffBarProps = {
  isStaff: boolean;
  onChange: (isStaff: boolean) => void;
};

// ทางเข้าโหมดพนักงาน: ลูกค้าไม่ต้องใช้ จึงย่อเป็นลิงก์เล็กที่มุมขวาบน กดแล้วค่อยเปิดช่องใส่ PIN
export function StaffBar({ isStaff, onChange }: StaffBarProps) {
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const wrapper = useRef<HTMLDivElement>(null);

  // ปิดกล่อง PIN เมื่อกด Esc หรือคลิกนอกกล่อง
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    function onClick(event: MouseEvent) {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    try {
      if (await checkStaffPin(pin)) {
        setStaffPin(pin);
        setPin('');
        setOpen(false);
        onChange(true);
      } else {
        setError('PIN ไม่ถูกต้อง');
      }
    } catch {
      setError('เชื่อมต่อ API ไม่ได้');
    }
  }

  function logout() {
    setStaffPin('');
    onChange(false);
  }

  if (isStaff) {
    return (
      <div className="staff-entry">
        <span className="staff-pill">
          <span className="staff-dot" aria-hidden="true" />
          โหมดพนักงาน
        </span>
        <button type="button" className="staff-link" onClick={logout}>
          ออก
        </button>
      </div>
    );
  }

  return (
    <div className="staff-entry" ref={wrapper}>
      <button
        type="button"
        className="staff-link"
        aria-expanded={open}
        aria-controls="staff-login"
        onClick={() => setOpen(o => !o)}
      >
        <span aria-hidden="true">🔒</span> พนักงาน
      </button>
      {open && (
        <form id="staff-login" className="staff-popover" onSubmit={login}>
          <label>
            PIN พนักงาน
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              value={pin}
              onChange={e => setPin(e.target.value)}
            />
          </label>
          <button type="submit" disabled={!pin}>
            เข้าสู่ระบบ
          </button>
          {error && (
            <span role="alert" className="error">
              {error}
            </span>
          )}
        </form>
      )}
    </div>
  );
}

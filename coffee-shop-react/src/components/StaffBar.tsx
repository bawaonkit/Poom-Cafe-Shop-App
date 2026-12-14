import { useState, type FormEvent } from 'react';
import { checkStaffPin, setStaffPin } from '../services/http';

type StaffBarProps = {
  isStaff: boolean;
  onChange: (isStaff: boolean) => void;
};

// แถบโหมดพนักงาน: ลูกค้าไม่ต้องใช้ พนักงานใส่ PIN แล้วจะเห็นปุ่มเปลี่ยนสถานะ ลบ และเพิ่มเมนู
export function StaffBar({ isStaff, onChange }: StaffBarProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    try {
      if (await checkStaffPin(pin)) {
        setStaffPin(pin);
        setPin('');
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
      <div className="staff-bar">
        <span>โหมดพนักงาน</span>
        <button type="button" onClick={logout}>
          ออกจากโหมดพนักงาน
        </button>
      </div>
    );
  }

  return (
    <form className="staff-bar" onSubmit={login}>
      <label>
        PIN พนักงาน
        <input type="password" inputMode="numeric" autoComplete="off" value={pin} onChange={e => setPin(e.target.value)} />
      </label>
      <button type="submit" disabled={!pin}>
        เข้าโหมดพนักงาน
      </button>
      {error && (
        <span role="alert" className="error">
          {error}
        </span>
      )}
    </form>
  );
}

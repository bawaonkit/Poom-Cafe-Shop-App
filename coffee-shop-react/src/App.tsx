import { drinks } from './data/drinks';
import { MenuPage } from './components/MenuPage';
import { OrderPage } from './components/OrderPage';

function App() {
  return (
    <>
      <header className="site-header">
        <h1>Poom Café</h1>
        <p>ร้านกาแฟเล็ก ๆ สำหรับคนเรียนหนัก</p>
        <nav aria-label="เมนูหลัก">
          <a href="#menu-heading">เมนู</a>
          <a href="#order-heading">สั่งเครื่องดื่ม</a>
        </nav>
      </header>
      <main>
        <MenuPage drinks={drinks} />
        <OrderPage drinks={drinks} />
      </main>
    </>
  );
}

export default App;

import { drinks } from './data/drinks';
import { MenuPage } from './components/MenuPage';

function App() {
  return (
    <>
      <header className="site-header">
        <h1>Poom Café</h1>
        <p>ร้านกาแฟเล็ก ๆ สำหรับคนเรียนหนัก</p>
      </header>
      <main>
        <MenuPage drinks={drinks} />
      </main>
    </>
  );
}

export default App;

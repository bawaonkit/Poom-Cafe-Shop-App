import { nextStatus, statusLabel, temperatureLabel, type Drink, type Order, type OrderStatus } from '../types';

type OrderListProps = {
  orders: Order[];
  drinks: Drink[];
  isStaff: boolean;
  onChangeQuantity: (order: Order, quantity: number) => void;
  onChangeStatus: (order: Order, status: OrderStatus) => void;
  onDelete: (order: Order) => void;
};

export function OrderList({ orders, drinks, isStaff, onChangeQuantity, onChangeStatus, onDelete }: OrderListProps) {
  if (orders.length === 0) {
    return <p role="status" className="empty">ไม่มีออร์เดอร์ที่ตรงกับตัวกรอง</p>;
  }

  return (
    <ul className="order-list">
      {orders.map(order => {
        const drink = drinks.find(item => item.id === order.menuId);
        // ใช้ราคาตอนสั่ง ไม่ใช่ราคาเมนูปัจจุบัน
        const total = order.unitPrice * order.quantity;
        const next = nextStatus[order.status];
        return (
          <li key={order.id} className={`order-item order-${order.status}`}>
            <div>
              <strong>{order.customerName}</strong>: {drink?.nameTh ?? 'เมนูที่ถูกลบ'}{' '}
              <span className={`badge badge-${order.temperature}`}>
                {temperatureLabel[order.temperature] ?? '-'}
              </span>{' '}
              x {order.quantity}
              {order.comment && <span className="muted"> ({order.comment})</span>}
              <div className="muted">
                รวม {total} บาท ·{' '}
                <span className={`status status-${order.status}`}>{statusLabel[order.status]}</span>
              </div>
            </div>
            {isStaff && (
              <div className="order-actions">
                <button
                  type="button"
                  aria-label={`ลดจำนวนออร์เดอร์ของ ${order.customerName}`}
                  disabled={order.quantity <= 1 || order.status !== 'pending'}
                  onClick={() => onChangeQuantity(order, order.quantity - 1)}
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label={`เพิ่มจำนวนออร์เดอร์ของ ${order.customerName}`}
                  disabled={order.quantity >= 10 || order.status !== 'pending'}
                  onClick={() => onChangeQuantity(order, order.quantity + 1)}
                >
                  +
                </button>
                {next && (
                  <button type="button" onClick={() => onChangeStatus(order, next)}>
                    {statusLabel[next]}
                  </button>
                )}
                <button type="button" className="danger" onClick={() => onDelete(order)}>
                  ลบ
                </button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

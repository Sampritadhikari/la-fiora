import { useState, useEffect, useCallback } from 'react';
import { Eye, Check, X } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import ModalDialog from '../components/ModalDialog';
import { formatINR, formatDateTime } from '../utils/formatters';

const ORDER_STATUSES = [
  'All',
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Completed',
  'Rejected',
  'Cancelled',
];

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    try {
      const params = statusFilter !== 'All' ? { status: statusFilter } : {};
      const { data } = await api.get('/orders', { params });
      setOrders(data || []);
    } catch {
      showToast('Failed to load orders.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusUpdate = async (orderId, patch) => {
    try {
      const payload = typeof patch === 'string' ? { status: patch } : patch;
      const { data } = await api.put(`/orders/${orderId}/status`, payload);
      showToast(data.message);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? data.order : o))
      );
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(data.order);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update order status.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-espresso">
          Order Management
        </h1>
        <p className="text-sm text-coffee">
          Inspect guest order tickets, accept incoming orders, and track completion.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {ORDER_STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] font-medium rounded-sm border transition-colors ${
              statusFilter === st
                ? 'bg-espresso text-gold border-espresso'
                : 'bg-white text-espresso border-gold/30 hover:bg-beige/50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="bg-white border border-gold/30 rounded-sm shadow-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-beige/40 border-b border-gold/25 text-xs uppercase tracking-[0.14em] text-coffee">
            <tr>
              <th className="p-4">Order #</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Items</th>
              <th className="p-4">Type & Payment</th>
              <th className="p-4">Total</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/15">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-coffee">
                  Loading orders…
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-coffee">
                  No orders matching this filter.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order._id} className="hover:bg-cream/40">
                  <td className="p-4">
                    <span className="font-semibold text-espresso block">
                      {order.orderNumber}
                    </span>
                    <span className="text-xs text-coffee">
                      {formatDateTime(order.createdAt)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="font-medium text-espresso block">
                      {order.customerName}
                    </span>
                    <span className="text-xs text-coffee">{order.customerPhone}</span>
                  </td>
                  <td className="p-4 text-espresso/85">
                    {order.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                  </td>
                  <td className="p-4">
                    <span className="block font-medium text-espresso">{order.orderType}</span>
                    <span className="text-xs text-coffee">{order.paymentMethod}</span>
                  </td>
                  <td className="p-4 font-serif text-lg font-semibold text-espresso">
                    {formatINR(order.totalAmount)}
                  </td>
                  <td className="p-4">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        aria-label={`View details for ${order.orderNumber}`}
                        className="p-2 text-espresso hover:bg-beige rounded-sm"
                      >
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      </button>
                      {order.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(order._id, 'Confirmed')}
                            aria-label={`Accept ${order.orderNumber}`}
                            className="p-2 text-emerald-700 hover:bg-emerald-50 rounded-sm"
                          >
                            <Check className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(order._id, 'Rejected')}
                            aria-label={`Reject ${order.orderNumber}`}
                            className="p-2 text-red-700 hover:bg-red-50 rounded-sm"
                          >
                            <X className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                      <select
                        aria-label={`Update status for ${order.orderNumber}`}
                        value={order.status}
                        onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                        className="px-2 py-1.5 bg-cream border border-espresso/20 rounded-sm text-xs"
                      >
                        {ORDER_STATUSES.filter((s) => s !== 'All').map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ModalDialog
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : ''}
        maxWidthClass="max-w-2xl"
      >
        {selectedOrder && (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-white border border-gold/25 rounded-sm">
              <div>
                <span className="text-xs uppercase tracking-wider text-coffee block">
                  Customer Details
                </span>
                <p className="font-semibold text-espresso mt-1">
                  {selectedOrder.customerName}
                </p>
                <p className="text-espresso/80">{selectedOrder.customerEmail}</p>
                <p className="text-espresso/80">{selectedOrder.customerPhone}</p>
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-coffee block">
                  Fulfillment
                </span>
                <p className="font-semibold text-espresso mt-1">
                  {selectedOrder.orderType} · {selectedOrder.paymentMethod}
                </p>
                {selectedOrder.deliveryAddress && (
                  <p className="text-espresso/80 mt-0.5">{selectedOrder.deliveryAddress}</p>
                )}
                {selectedOrder.notes && (
                  <p className="text-coffee italic mt-1">Note: {selectedOrder.notes}</p>
                )}
              </div>
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-espresso mb-2">
                Ordered Items
              </h2>
              <ul className="divide-y divide-gold/20 border-y border-gold/20">
                {selectedOrder.items.map((item, idx) => (
                  <li key={idx} className="py-2.5 flex justify-between">
                    <span>
                      {item.quantity} × {item.name} ({formatINR(item.price)} each)
                    </span>
                    <span className="font-semibold">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 space-y-1 text-right">
                <p className="text-coffee">Subtotal: {formatINR(selectedOrder.subtotal)}</p>
                <p className="text-coffee">
                  GST ({selectedOrder.taxRate}%): {formatINR(selectedOrder.taxAmount)}
                </p>
                {selectedOrder.deliveryFee > 0 && (
                  <p className="text-coffee">
                    Delivery: {formatINR(selectedOrder.deliveryFee)}
                  </p>
                )}
                <p className="font-serif text-2xl font-semibold text-espresso pt-1">
                  Total: {formatINR(selectedOrder.totalAmount)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gold/25">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase tracking-wider text-coffee">Status:</span>
                  <StatusBadge status={selectedOrder.status} />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase tracking-wider text-coffee">Payment:</span>
                  <button
                    type="button"
                    onClick={() =>
                      handleStatusUpdate(selectedOrder._id, {
                        paymentStatus:
                          selectedOrder.paymentStatus === 'Paid' ? 'Pending' : 'Paid',
                      })
                    }
                    className="cursor-pointer"
                    title="Click to toggle payment status"
                  >
                    <StatusBadge status={selectedOrder.paymentStatus || 'Pending'} />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleStatusUpdate(selectedOrder._id, 'Confirmed')}
                  className="px-3.5 py-2 bg-emerald-700 text-white text-xs uppercase tracking-wider rounded-sm hover:bg-emerald-800"
                >
                  Accept
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusUpdate(selectedOrder._id, 'Completed')}
                  className="px-3.5 py-2 bg-espresso text-gold text-xs uppercase tracking-wider rounded-sm hover:bg-coffee"
                >
                  Mark Completed
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusUpdate(selectedOrder._id, 'Rejected')}
                  className="px-3.5 py-2 border border-red-300 text-red-800 text-xs uppercase tracking-wider rounded-sm hover:bg-red-50"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}

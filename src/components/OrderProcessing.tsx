import { useState, useEffect } from 'react';
import { orderAPI, menuAPI, MenuItem, OrderWithItems } from '../lib/api';
import { Plus, ShoppingCart, Clock, CheckCircle } from 'lucide-react';

export default function OrderProcessing() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState<{ item: MenuItem; quantity: number }[]>([]);
  const [tableNumber, setTableNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    fetchOrders();
    fetchMenuItems();
  }, []);

  const fetchOrders = async () => {
    try {
      const data = await orderAPI.getAll();
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const fetchMenuItems = async () => {
    try {
      const data = await menuAPI.getAll();
      setMenuItems(data.filter(item => item.available));
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const addItemToOrder = (item: MenuItem) => {
    const existing = selectedItems.find((si) => si.item.id === item.id);
    if (existing) {
      setSelectedItems(
        selectedItems.map((si) =>
          si.item.id === item.id ? { ...si, quantity: si.quantity + 1 } : si
        )
      );
    } else {
      setSelectedItems([...selectedItems, { item, quantity: 1 }]);
    }
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setSelectedItems(selectedItems.filter((si) => si.item.id !== itemId));
    } else {
      setSelectedItems(
        selectedItems.map((si) =>
          si.item.id === itemId ? { ...si, quantity } : si
        )
      );
    }
  };

  const calculateTotal = () => {
    return selectedItems.reduce((sum, si) => sum + si.item.price * si.quantity, 0);
  };

  const handleCreateOrder = async () => {
    if (!tableNumber || selectedItems.length === 0) {
      alert('Please enter a table number and add items to the order.');
      return;
    }

    try {
      await orderAPI.create({
        table_number: parseInt(tableNumber),
        customer_name: customerName,
        items: selectedItems.map(si => ({
          menu_item_id: si.item.id,
          quantity: si.quantity
        }))
      });

      setIsNewOrderOpen(false);
      setSelectedItems([]);
      setTableNumber('');
      setCustomerName('');
      fetchOrders();
    } catch (error) {
      console.error('Error creating order:', error);
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      await orderAPI.updateStatus(orderId, status);
      fetchOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'preparing':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'served':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'completed':
        return 'bg-gray-100 text-gray-800 border-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const filteredOrders = filterStatus === 'all'
    ? orders
    : orders.filter((order) => order.status === filterStatus);

  const groupedMenuItems = menuItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Order Processing</h2>
        <button
          onClick={() => setIsNewOrderOpen(true)}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
        >
          <Plus size={20} />
          New Order
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-4 py-2 rounded-lg transition ${
            filterStatus === 'all'
              ? 'bg-gray-800 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          All Orders
        </button>
        <button
          onClick={() => setFilterStatus('pending')}
          className={`px-4 py-2 rounded-lg transition ${
            filterStatus === 'pending'
              ? 'bg-yellow-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setFilterStatus('preparing')}
          className={`px-4 py-2 rounded-lg transition ${
            filterStatus === 'preparing'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Preparing
        </button>
        <button
          onClick={() => setFilterStatus('served')}
          className={`px-4 py-2 rounded-lg transition ${
            filterStatus === 'served'
              ? 'bg-green-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Served
        </button>
        <button
          onClick={() => setFilterStatus('completed')}
          className={`px-4 py-2 rounded-lg transition ${
            filterStatus === 'completed'
              ? 'bg-gray-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Completed
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredOrders.map((order) => (
          <div key={order.id} className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800">Table {order.table_number}</h3>
                {order.customer_name && (
                  <p className="text-sm text-gray-600">{order.customer_name}</p>
                )}
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(
                  order.status
                )}`}
              >
                {order.status}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              {order.order_items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-700">
                    {item.quantity}x {item.menu_items.name}
                  </span>
                  <span className="text-gray-900 font-medium">
                    ${(item.price_at_order * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 mb-4">
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-800">Total</span>
                <span className="text-xl font-bold text-gray-900">
                  ${order.total_amount.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {order.status === 'pending' && (
                <button
                  onClick={() => updateOrderStatus(order.id, 'preparing')}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
                >
                  <Clock size={18} />
                  Start Preparing
                </button>
              )}
              {order.status === 'preparing' && (
                <button
                  onClick={() => updateOrderStatus(order.id, 'served')}
                  className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2"
                >
                  <CheckCircle size={18} />
                  Mark as Served
                </button>
              )}
              {order.status === 'served' && (
                <button
                  onClick={() => updateOrderStatus(order.id, 'completed')}
                  className="w-full bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 transition flex items-center justify-center gap-2"
                >
                  <CheckCircle size={18} />
                  Complete Order
                </button>
              )}
            </div>

            <p className="text-xs text-gray-500 mt-3">
              {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {isNewOrderOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Create New Order</h3>
              <button
                onClick={() => {
                  setIsNewOrderOpen(false);
                  setSelectedItems([]);
                  setTableNumber('');
                  setCustomerName('');
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <Plus size={24} className="rotate-45" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Table Number *
                </label>
                <input
                  type="number"
                  min="1"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name (Optional)
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-800 mb-4">Available Items</h4>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {Object.entries(groupedMenuItems).map(([category, items]) => (
                    <div key={category}>
                      <h5 className="font-medium text-gray-700 mb-2">{category}</h5>
                      <div className="space-y-2">
                        {items.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => addItemToOrder(item)}
                            className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition border border-gray-200"
                          >
                            <div className="flex justify-between">
                              <span className="font-medium text-gray-800">{item.name}</span>
                              <span className="font-bold text-gray-900">
                                ${item.price.toFixed(2)}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <ShoppingCart size={20} />
                  Order Items
                </h4>
                {selectedItems.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No items added yet</p>
                ) : (
                  <div className="space-y-3">
                    {selectedItems.map((si) => (
                      <div
                        key={si.item.id}
                        className="p-3 bg-green-50 rounded-lg border border-green-200"
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-gray-800">{si.item.name}</span>
                          <span className="font-bold text-gray-900">
                            ${(si.item.price * si.quantity).toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => updateQuantity(si.item.id, si.quantity - 1)}
                            className="w-8 h-8 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-bold"
                          >
                            -
                          </button>
                          <span className="font-semibold text-gray-800 min-w-[30px] text-center">
                            {si.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(si.item.id, si.quantity + 1)}
                            className="w-8 h-8 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}

                    <div className="border-t-2 border-gray-300 pt-4 mt-4">
                      <div className="flex justify-between items-center">
                        <span className="text-xl font-bold text-gray-800">Total</span>
                        <span className="text-2xl font-bold text-green-600">
                          ${calculateTotal().toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={handleCreateOrder}
                      className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-semibold text-lg mt-4"
                    >
                      Create Order
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

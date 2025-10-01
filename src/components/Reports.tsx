import { useState, useEffect } from 'react';
import { orderAPI, OrderWithItems } from '../lib/api';
import { TrendingUp, DollarSign, ShoppingBag, Calendar } from 'lucide-react';

type PopularItem = {
  menu_item_id: string;
  name: string;
  category: string;
  total_quantity: number;
  total_revenue: number;
};

export default function Reports() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [popularItems, setPopularItems] = useState<PopularItem[]>([]);
  const [recentOrders, setRecentOrders] = useState<OrderWithItems[]>([]);

  useEffect(() => {
    fetchDailyReport();
  }, [selectedDate]);

  const fetchDailyReport = async () => {
    try {
      const data = await orderAPI.getDailyReport(selectedDate);
      setTotalRevenue(data.total_revenue);
      setTotalOrders(data.total_orders);
      setPopularItems(data.popular_items);
      setRecentOrders(data.orders);
    } catch (error) {
      console.error('Error fetching daily report:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Sales Report</h2>
        <div className="flex items-center gap-2">
          <Calendar size={20} className="text-gray-600" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold opacity-90">Total Revenue</h3>
            <DollarSign size={32} className="opacity-80" />
          </div>
          <p className="text-4xl font-bold">
            ${totalRevenue.toFixed(2)}
          </p>
          <p className="text-sm opacity-80 mt-2">
            {new Date(selectedDate).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold opacity-90">Total Orders</h3>
            <ShoppingBag size={32} className="opacity-80" />
          </div>
          <p className="text-4xl font-bold">{totalOrders}</p>
          <p className="text-sm opacity-80 mt-2">
            {totalOrders === 1 ? 'order' : 'orders'} completed
          </p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold opacity-90">Average Order</h3>
            <TrendingUp size={32} className="opacity-80" />
          </div>
          <p className="text-4xl font-bold">
            $
            {totalOrders > 0
              ? (totalRevenue / totalOrders).toFixed(2)
              : '0.00'}
          </p>
          <p className="text-sm opacity-80 mt-2">per order value</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Most Popular Items</h3>
          {popularItems.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No sales data for this date</p>
          ) : (
            <div className="space-y-3">
              {popularItems.map((item, index) => (
                <div
                  key={item.menu_item_id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">{item.name}</h4>
                      <p className="text-sm text-gray-600">{item.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{item.total_quantity} sold</p>
                    <p className="text-sm text-gray-600">${item.total_revenue.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Orders</h3>
          {recentOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No orders for this date</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-semibold text-gray-800">
                        Table {order.table_number}
                      </h4>
                      {order.customer_name && (
                        <p className="text-sm text-gray-600">{order.customer_name}</p>
                      )}
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        order.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : order.status === 'served'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-600">
                      {order.order_items.length} item(s)
                    </p>
                    <p className="font-bold text-gray-900">
                      ${order.total_amount.toFixed(2)}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(order.created_at).toLocaleTimeString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Sales by Category</h3>
        {popularItems.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No sales data for this date</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(
              popularItems.reduce((acc, item) => {
                if (!acc[item.category]) {
                  acc[item.category] = { quantity: 0, revenue: 0 };
                }
                acc[item.category].quantity += item.total_quantity;
                acc[item.category].revenue += item.total_revenue;
                return acc;
              }, {} as Record<string, { quantity: number; revenue: number }>)
            ).map(([category, data]) => (
              <div
                key={category}
                className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200"
              >
                <h4 className="font-semibold text-gray-800 mb-2">{category}</h4>
                <p className="text-2xl font-bold text-gray-900">
                  ${data.revenue.toFixed(2)}
                </p>
                <p className="text-sm text-gray-600 mt-1">{data.quantity} items sold</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

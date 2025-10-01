import { useState } from 'react';
import { UtensilsCrossed, Menu, Package, FileText } from 'lucide-react';
import MenuManagement from './components/MenuManagement';
import OrderProcessing from './components/OrderProcessing';
import Reports from './components/Reports';

type Tab = 'menu' | 'orders' | 'reports';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('orders');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-orange-500 to-red-600 p-3 rounded-xl shadow-lg">
                <UtensilsCrossed size={32} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Restaurant Manager</h1>
                <p className="text-sm text-gray-600">Complete management system</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition border-b-2 ${
                activeTab === 'orders'
                  ? 'border-orange-500 text-orange-600 bg-orange-50'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Package size={20} />
              Orders
            </button>
            <button
              onClick={() => setActiveTab('menu')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition border-b-2 ${
                activeTab === 'menu'
                  ? 'border-orange-500 text-orange-600 bg-orange-50'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Menu size={20} />
              Menu
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition border-b-2 ${
                activeTab === 'reports'
                  ? 'border-orange-500 text-orange-600 bg-orange-50'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <FileText size={20} />
              Reports
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'menu' && <MenuManagement />}
        {activeTab === 'orders' && <OrderProcessing />}
        {activeTab === 'reports' && <Reports />}
      </main>
    </div>
  );
}

export default App;

import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Dashboard } from '../Dashboard/Dashboard';
import { OrderList } from '../Orders/OrderList';
import { CustomerList } from '../Customers/CustomerList';
import { StaffList } from '../Staff/StaffList';
import { InventoryList } from '../Inventory/InventoryList';
import { InvoiceList } from '../Invoices/InvoiceList';
import { Analytics } from '../Analytics/Analytics';
import { Settings } from '../Settings/Settings';
import { UserList } from '../Users/UserList';

export const MainLayout: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'orders': return <OrderList />;
      case 'customers': return <CustomerList />;
      case 'staff': return <StaffList />;
      case 'inventory': return <InventoryList />;
      case 'invoices': return <InvoiceList />;
      case 'users': return <UserList />; // affichage de la page utilisateurs
      case 'analytics': return <Analytics />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <Header />
      <main className="ml-64 pt-16 min-h-screen">
        {renderContent()}
      </main>
    </div>
  );
};

import React, { useState } from "react";
import { Sidebar } from "./components/Layout/Sidebar";
import { Header } from "./components/Layout/Header";
import { Dashboard } from "./components/Dashboard/Dashboard";
import { OrderList } from "./components/Orders/OrderList";
import { CustomerList } from "./components/Customers/CustomerList";
import { StaffList } from "./components/Staff/StaffList";
import { InventoryList } from "./components/Inventory/InventoryList";
import UserList from "./components/users/UserList";
import { InvoiceList } from "./components/Invoices/InvoiceList";
import { Analytics } from "./components/Analytics/Analytics";
import { Settings } from "./components/Settings/Settings";
import { ToastManager } from "./components/common/ToastManager";
import Login from "./pages/Login";
import { useAuth } from "./context/AuthContext";

function App() {
  const { user } = useAuth(); // pas de localStorage ici
  const [activeTab, setActiveTab] = useState("dashboard");

  const renderContent = () => {
    if (!user) return <Login />; // page de connexion seule

    switch (activeTab) {
      case "dashboard":
        return <Dashboard />;
      case "orders":
        return <OrderList />;
      case "customers":
        return <CustomerList />;
      case "staff":
        return <StaffList />;
      case "inventory":
        return <InventoryList />;
      case "users":
        return <UserList />;
      case "invoices":
        return <InvoiceList />;
      case "analytics":
        return <Analytics />;
      case "settings":
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {user && <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />}
      {user && <Header />}
      <main className={user ? "ml-64 pt-16 min-h-screen" : "pt-0"}>
        {renderContent()}
      </main>
      <ToastManager />
    </div>
  );
}

export default App;

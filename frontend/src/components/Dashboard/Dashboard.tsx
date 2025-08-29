import React, { useEffect, useState } from "react";
import axios from "axios";
import { StatsCard } from "./StatsCard";
import { ShoppingBag, Users, Clock, AlertTriangle } from "lucide-react";

interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface Order {
  id: number;
  customer: Customer;
  status: string;
  priority: string;
  total_amount?: number; // utiliser total_amount pour correspondre à ton API
  delivery_date?: string | null; // correspond à delivery_date
}

interface InventoryItem {
  id: number;
  name: string;
  currentStock?: number;
  minThreshold?: number;
}

export const Dashboard: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, customersRes, inventoryRes] = await Promise.all([
          axios.get("http://localhost:5000/orders"),
          axios.get("http://localhost:5000/customers"),
          axios.get("http://localhost:5000/inventory"),
        ]);

        setOrders(ordersRes.data || []);
        setCustomers(customersRes.data || []);
        setInventory(inventoryRes.data || []);
      } catch (err: any) {
        console.error("Erreur Axios:", err);
        setError("Impossible de charger les données");
      }
    };

    fetchData();
  }, []);

  // --- Stats générales ---
  const totalOrders = orders.length;
  const totalCustomers = customers.length;
  const totalRevenue = orders.reduce((sum, order) => sum + (order.total_amount || 0), 0);

  const pendingOrders = orders.filter(order => order.status !== "paid").length;
  const lowStockItems = inventory.filter(item => (item.currentStock ?? 0) <= (item.minThreshold ?? 0)).length;
  const recentOrders = orders.slice(0, 5);

  // --- Chiffres d’affaires ---
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const revenueToday = orders
    .filter(order => order.delivery_date?.startsWith(todayStr))
    .reduce((sum, order) => sum + (order.total_amount || 0), 0);

  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay() + 1); // lundi
  const revenueWeek = orders
    .filter(order => {
      if (!order.delivery_date) return false;
      const d = new Date(order.delivery_date);
      return d >= startOfWeek && d <= today;
    })
    .reduce((sum, order) => sum + (order.total_amount || 0), 0);

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const revenueMonth = orders
    .filter(order => {
      if (!order.delivery_date) return false;
      const d = new Date(order.delivery_date);
      return d >= startOfMonth && d <= today;
    })
    .reduce((sum, order) => sum + (order.total_amount || 0), 0);

  // --- Couleurs et textes ---
  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      pending: "bg-yellow-100 text-yellow-800",
      collected: "bg-blue-100 text-blue-800",
      processing: "bg-purple-100 text-purple-800",
      washing: "bg-indigo-100 text-indigo-800",
      drying: "bg-cyan-100 text-cyan-800",
      ironing: "bg-orange-100 text-orange-800",
      ready: "bg-green-100 text-green-800",
      delivered: "bg-gray-100 text-gray-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusText = (status: string) => {
    const texts: { [key: string]: string } = {
      pending: "En attente",
      collected: "Collecté",
      processing: "En traitement",
      washing: "Lavage",
      drying: "Séchage",
      ironing: "Repassage",
      ready: "Prêt",
      delivered: "Livré",
    };
    return texts[status] || status;
  };

  const getPriorityColor = (priority: string) => {
    const colors: { [key: string]: string } = {
      normal: "bg-gray-100 text-gray-800",
      urgent: "bg-yellow-100 text-yellow-800",
      express: "bg-red-100 text-red-800",
    };
    return colors[priority] || "bg-gray-100 text-gray-800";
  };

  const getPriorityText = (priority: string) => {
    const texts: { [key: string]: string } = {
      normal: "Normal",
      urgent: "Urgent",
      express: "Express",
    };
    return texts[priority] || priority;
  };

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Tableau de bord</h1>
        <p className="text-gray-600">Vue d'ensemble de votre activité de laverie</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Commandes du jour"
          value={totalOrders.toString()}
          change="+12% vs hier"
          changeType="positive"
          icon={ShoppingBag}
          color="blue"
        />
        <StatsCard
          title="Clients actifs"
          value={totalCustomers.toString()}
          change="+5 nouveaux"
          changeType="positive"
          icon={Users}
          color="green"
        />
        <StatsCard
          title="CA Global"
          value={`${totalRevenue.toFixed(2)} FCFA`}
          change="+8% vs semaine"
          changeType="positive"
          icon={() => <span className="font-bold text-xs">FCFA</span>}
          color="purple"
        />
        <StatsCard
          title="CA du jour"
          value={`${revenueToday.toFixed(2)} FCFA`}
          change="+3% vs hier"
          changeType="positive"
          icon={() => <span className="font-bold text-xs">FCFA</span>}
          color="indigo"
        />
        <StatsCard
          title="CA de la semaine"
          value={`${revenueWeek.toFixed(2)} FCFA`}
          change="+10% vs semaine dernière"
          changeType="positive"
          icon={() => <span className="font-bold text-xs">FCFA</span>}
          color="green"
        />
        <StatsCard
          title="CA du mois"
          value={`${revenueMonth.toFixed(2)} FCFA`}
          change="+12% vs mois dernier"
          changeType="positive"
          icon={() => <span className="font-bold text-xs">FCFA</span>}
          color="blue"
        />
        <StatsCard
          title="Commandes en cours"
          value={pendingOrders.toString()}
          icon={Clock}
          color="orange"
        />
      </div>

      {/* Alerts */}
      {lowStockItems > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">Stock faible</h3>
              <p className="text-sm text-yellow-700">{lowStockItems} article(s) sont en dessous du seuil minimum</p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Commandes récentes</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Commande</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priorité</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Montant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Livraison</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentOrders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.customer?.name || "-"}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                      {getStatusText(order.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(order.priority)}`}>
                      {getPriorityText(order.priority)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {(order.total_amount ?? 0).toFixed(2)} FCFA
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {order.delivery_date ? new Date(order.delivery_date).toLocaleDateString("fr-FR") : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

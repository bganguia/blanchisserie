import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Users, 
  Euro, 
  Package,
  Clock,
  Target,
  Download,
  Filter
} from 'lucide-react';
import { orders, customers, invoices, inventory } from '../../data/mockData';

export const Analytics: React.FC = () => {
  const [dateRange, setDateRange] = useState('7days');
  const [selectedMetric, setSelectedMetric] = useState('revenue');

  // Calculate analytics data
  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalOrders = orders.length;
  const totalCustomers = customers.length;
  const averageOrderValue = totalRevenue / totalOrders;
  
  const ordersByStatus = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const ordersByPriority = orders.reduce((acc, order) => {
    acc[order.priority] = (acc[order.priority] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const revenueByMonth = [
    { month: 'Jan', revenue: 2400 },
    { month: 'Fév', revenue: 1398 },
    { month: 'Mar', revenue: 9800 },
    { month: 'Avr', revenue: 3908 },
    { month: 'Mai', revenue: 4800 },
    { month: 'Jun', revenue: 3800 },
  ];

  const topServices = [
    { service: 'Lavage standard', count: 45, revenue: 1125 },
    { service: 'Nettoyage à sec', count: 23, revenue: 1035 },
    { service: 'Repassage', count: 34, revenue: 510 },
    { service: 'Lavage délicat', count: 18, revenue: 540 },
  ];

  const getStatusColor = (status: string) => {
    const colors = {
      'pending': '#F59E0B',
      'collected': '#3B82F6',
      'processing': '#8B5CF6',
      'washing': '#6366F1',
      'drying': '#06B6D4',
      'ironing': '#F97316',
      'ready': '#10B981',
      'delivered': '#6B7280'
    };
    return colors[status as keyof typeof colors] || '#6B7280';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analyses et Rapports</h1>
          <p className="text-gray-600 mt-1">Suivez les performances de votre laverie</p>
        </div>
        <div className="flex space-x-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="7days">7 derniers jours</option>
            <option value="30days">30 derniers jours</option>
            <option value="3months">3 derniers mois</option>
            <option value="year">Cette année</option>
          </select>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
            <Download className="w-4 h-4" />
            <span>Exporter</span>
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Chiffre d'affaires</p>
              <p className="text-2xl font-bold text-gray-900">{totalRevenue.toFixed(2)}€</p>
              <p className="text-sm text-green-600 mt-1">+12% vs période précédente</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <Euro className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Commandes totales</p>
              <p className="text-2xl font-bold text-gray-900">{totalOrders}</p>
              <p className="text-sm text-blue-600 mt-1">+8% vs période précédente</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Clients actifs</p>
              <p className="text-2xl font-bold text-gray-900">{totalCustomers}</p>
              <p className="text-sm text-purple-600 mt-1">+5 nouveaux clients</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Panier moyen</p>
              <p className="text-2xl font-bold text-gray-900">{averageOrderValue.toFixed(2)}€</p>
              <p className="text-sm text-orange-600 mt-1">+3% vs période précédente</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <Target className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Évolution du chiffre d'affaires</h3>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div className="space-y-4">
            {revenueByMonth.map((item, index) => (
              <div key={item.month} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 w-12">{item.month}</span>
                <div className="flex-1 mx-4">
                  <div className="bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(item.revenue / Math.max(...revenueByMonth.map(r => r.revenue))) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <span className="text-sm font-medium text-gray-900 w-16 text-right">
                  {item.revenue.toLocaleString()}€
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Répartition des commandes</h3>
            <BarChart3 className="w-5 h-5 text-blue-600" />
          </div>
          <div className="space-y-4">
            {Object.entries(ordersByStatus).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: getStatusColor(status) }}
                  ></div>
                  <span className="text-sm text-gray-600 capitalize">
                    {status === 'pending' ? 'En attente' :
                     status === 'collected' ? 'Collecté' :
                     status === 'processing' ? 'En traitement' :
                     status === 'ready' ? 'Prêt' : status}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${(count / totalOrders) * 100}%`,
                        backgroundColor: getStatusColor(status)
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Services Performance */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">Performance des services</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Service
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Commandes
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Chiffre d'affaires
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Prix moyen
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tendance
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {topServices.map((service, index) => (
                <tr key={service.service} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {service.service}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {service.count}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {service.revenue.toFixed(2)}€
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {(service.revenue / service.count).toFixed(2)}€
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`flex items-center ${index % 2 === 0 ? 'text-green-600' : 'text-red-600'}`}>
                      <TrendingUp className={`w-4 h-4 mr-1 ${index % 2 !== 0 ? 'rotate-180' : ''}`} />
                      {index % 2 === 0 ? '+' : '-'}{Math.floor(Math.random() * 15) + 5}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Priority Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition par priorité</h3>
          <div className="space-y-3">
            {Object.entries(ordersByPriority).map(([priority, count]) => (
              <div key={priority} className="flex justify-between items-center">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  priority === 'normal' ? 'bg-gray-100 text-gray-800' :
                  priority === 'urgent' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {priority === 'normal' ? 'Normal' :
                   priority === 'urgent' ? 'Urgent' : 'Express'}
                </span>
                <span className="text-sm font-medium text-gray-900">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Temps de traitement moyen</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Lavage standard</span>
              <span className="text-sm font-medium text-gray-900">2.5h</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Nettoyage à sec</span>
              <span className="text-sm font-medium text-gray-900">4.2h</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Repassage</span>
              <span className="text-sm font-medium text-gray-900">1.8h</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Satisfaction client</h3>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">4.8/5</div>
            <p className="text-sm text-gray-600 mb-4">Note moyenne</p>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span>5 étoiles</span>
                <span>78%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>4 étoiles</span>
                <span>18%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>3 étoiles</span>
                <span>3%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { Plus, Search, FileText, Download, Eye, Euro, X, Edit } from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

export interface Customer {
  id: number;
  name: string;
}

export interface Order {
  id: number;
}

export interface Invoice {
  id: number;
  orderId: number;
  customerId: number;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  dueDate: string;
  paymentMethod?: string;
  customer?: Customer;
  order?: Order;
}

export const InvoiceList: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [currentInvoice, setCurrentInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invoicesRes, customersRes, ordersRes] = await Promise.all([
        axios.get<Invoice[]>('http://127.0.0.1:5000/invoices'),
        axios.get<Customer[]>('http://127.0.0.1:5000/customers'),
        axios.get<Order[]>('http://127.0.0.1:5000/orders'),
      ]);
      setInvoices(Array.isArray(invoicesRes.data) ? invoicesRes.data : []);
      setCustomers(Array.isArray(customersRes.data) ? customersRes.data : []);
      setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
    } catch (error: any) {
      console.error('Erreur lors du chargement des données', error);
      toast.error(error.response?.data?.message || 'Impossible de charger les données.');
      setInvoices([]);
      setCustomers([]);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const enrichedInvoices = invoices.map(invoice => {
    const order = orders.find(o => o.id === invoice.orderId);
    const customer = customers.find(c => c.id === invoice.customerId);
    return { ...invoice, order, customer };
  });

  const filteredInvoices = enrichedInvoices.filter(invoice => {
    const matchesSearch =
      String(invoice.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(invoice.orderId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => ({
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-green-100 text-green-800',
    overdue: 'bg-red-100 text-red-800',
  }[status] || 'bg-gray-100 text-gray-800');

  const getStatusText = (status: string) => ({
    pending: 'En attente',
    paid: 'Payée',
    overdue: 'En retard',
  }[status] || status);

  const getPaymentMethodText = (method?: string) => ({
    cash: 'Espèces',
    card: 'Carte bancaire',
    online: 'Paiement en ligne',
    'bank-transfer': 'Virement bancaire',
  }[method as keyof any] || method || '-');

  const totalPending = filteredInvoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.amount, 0);
  const totalPaid = filteredInvoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0);

  const openModal = (invoice: Invoice | null = null) => {
    setCurrentInvoice(invoice || { id: 0, orderId: 0, customerId: 0, amount: 0, status: 'pending', dueDate: '' });
    setModalOpen(true);
  };

  const closeModal = () => {
    setCurrentInvoice(null);
    setModalOpen(false);
  };

  const saveInvoice = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentInvoice) return;
    try {
      if (currentInvoice.id && currentInvoice.id !== 0) {
        await axios.put(`http://127.0.0.1:5000/invoices/${currentInvoice.id}`, currentInvoice);
        toast.success('Facture mise à jour avec succès !');
      } else {
        await axios.post('http://127.0.0.1:5000/invoices', currentInvoice);
        toast.success('Facture ajoutée avec succès !');
      }
      fetchData();
    } catch (error: any) {
      console.error(error);
      toast.error('Erreur lors de la sauvegarde de la facture.');
    } finally {
      closeModal();
    }
  };

  if (loading) return <p className="p-6">Chargement des factures...</p>;

  return (
    <div className="p-6 space-y-6">
      <Toaster position="top-right" />
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Gestion de la facturation</h1>
        <button onClick={() => openModal()} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>Nouvelle facture</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center md:space-x-4 space-y-4 md:space-y-0">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2">
          <option value="all">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="paid">Payées</option>
          <option value="overdue">En retard</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Facture</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Commande</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Montant</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Échéance</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paiement</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredInvoices.map(inv => (
              <tr key={inv.id}>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{inv.id}</td>
                <td className="px-6 py-4 text-sm text-gray-900">{inv.customer?.name || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-900">{inv.orderId}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{inv.amount.toFixed(2)} FCFA</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(inv.status)}`}>{getStatusText(inv.status)}</span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{new Date(inv.dueDate).toLocaleDateString('fr-FR')}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{getPaymentMethodText(inv.paymentMethod)}</td>
                <td className="px-6 py-4 text-sm text-gray-500 flex space-x-2">
                  <button className="text-blue-600 hover:text-blue-800 p-1"><Eye className="w-4 h-4" /></button>
                  <button onClick={() => openModal(inv)} className="text-gray-600 hover:text-gray-800 p-1"><Edit className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredInvoices.length === 0 && <p className="text-center py-12 text-gray-500">Aucune facture trouvée</p>}

      {/* Modal */}
      {modalOpen && currentInvoice && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md relative">
            <button onClick={closeModal} className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"><X /></button>
            <h2 className="text-lg font-semibold mb-4">{currentInvoice.id ? 'Modifier la facture' : 'Nouvelle facture'}</h2>
            <form onSubmit={saveInvoice} className="space-y-3">
              <input type="number" placeholder="ID commande" value={currentInvoice.orderId} onChange={e => setCurrentInvoice({...currentInvoice, orderId: +e.target.value})} className="w-full border px-3 py-2 rounded-lg" required />
              <input type="number" placeholder="ID client" value={currentInvoice.customerId} onChange={e => setCurrentInvoice({...currentInvoice, customerId: +e.target.value})} className="w-full border px-3 py-2 rounded-lg" required />
              <input type="number" placeholder="Montant" value={currentInvoice.amount} onChange={e => setCurrentInvoice({...currentInvoice, amount: +e.target.value})} className="w-full border px-3 py-2 rounded-lg" required />
              <input type="date" placeholder="Échéance" value={currentInvoice.dueDate} onChange={e => setCurrentInvoice({...currentInvoice, dueDate: e.target.value})} className="w-full border px-3 py-2 rounded-lg" required />
              <select value={currentInvoice.status} onChange={e => setCurrentInvoice({...currentInvoice, status: e.target.value as Invoice['status']})} className="w-full border px-3 py-2 rounded-lg">
                <option value="pending">En attente</option>
                <option value="paid">Payée</option>
                <option value="overdue">En retard</option>
              </select>
              <button type="submit" className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">Enregistrer</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

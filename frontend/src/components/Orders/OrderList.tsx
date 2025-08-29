      import React, { useState, useEffect, useMemo } from 'react';
      import axios from 'axios';
      import { 
        Plus, Search, Filter, Eye, Edit, Trash2, User, Package2
      } from 'lucide-react';
      import { Order, OrderItem } from '../../types';

      import { ToastContainer, toast } from 'react-toastify';
      import 'react-toastify/dist/ReactToastify.css';


      const API_URL = "http://localhost:5000/orders"; 
      const CUSTOMERS_URL = "http://localhost:5000/customers"; 

      type Customer = {
        id: number;
        name: string;
        email?: string;
        phone?: string;
        address?: string;
      };

      export const OrderList: React.FC = () => {
        const [orders, setOrders] = useState<Order[]>([]);
        const [customers, setCustomers] = useState<Customer[]>([]);
        const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
        const [editingOrder, setEditingOrder] = useState<Order | null>(null);
        const [searchTerm, setSearchTerm] = useState('');
        const [statusFilter, setStatusFilter] = useState('all');
        const [currentPage, setCurrentPage] = useState(1);
        const [loading, setLoading] = useState(false);
        const pageSize = 6;

        const statusText: Record<string,string> = {
          pending:'En attente', collected:'Collecté', processing:'En traitement', washing:'Lavage',
          drying:'Séchage', ironing:'Repassage', ready:'Prêt', delivered:'Livré'
        };
        const priorityText: Record<string,string> = {
          normal:'Normal', urgent:'Urgent', express:'Express'
        };
        const statusColors: Record<string,string> = {
          pending:'bg-yellow-100 text-yellow-800',
          collected:'bg-blue-100 text-blue-800',
          processing:'bg-purple-100 text-purple-800',
          washing:'bg-indigo-100 text-indigo-800',
          drying:'bg-cyan-100 text-cyan-800',
          ironing:'bg-orange-100 text-orange-800',
          ready:'bg-green-100 text-green-800',
          delivered:'bg-gray-100 text-gray-800'
        };
        const priorityColors: Record<string,string> = {
          normal:'bg-gray-100 text-gray-800',
          urgent:'bg-yellow-100 text-yellow-800',
          express:'bg-red-100 text-red-800'
        };

      // 🔹 Utilitaire : rattacher l'objet customer à une commande
      const attachCustomer = (order: Order, customersList: Customer[]): Order => {
        const customer = customersList.find(c => c.id === order.customer_id) ?? undefined;
        return { ...order, customers: customer ? customer : undefined};  
      };

      // 🔹 Charger clients + commandes (clients séparés !)
      useEffect(() => {
        const fetchData = async () => {
          setLoading(true);
          try {
            const [customersRes, ordersRes] = await Promise.all([
              axios.get<Customer[]>(CUSTOMERS_URL),
              axios.get<Order[]>(API_URL),
            ]);

            const customersData = customersRes.data || [];
            const ordersData = ordersRes.data || [];

            setCustomers(customersData);

            // 🔹 Attacher les clients à chaque commande
            const ordersWithCustomers = ordersData.map(o => attachCustomer(o, customersData));
            setOrders(ordersWithCustomers);

          } catch (error) {
            console.error("Erreur lors du chargement :", error);
            setOrders([]);
            setCustomers([]);
          } finally {
            setLoading(false);
          }
        };

        fetchData();
      }, []);

        // 🔹 Calcul total des articles
        const computeTotal = (items: OrderItem[]) =>
          (items || []).reduce((sum, i) => sum + Number(i.price || 0) * Number(i.quantity || 0), 0);

        // 🔹 Ajouter / modifier une commande
      const saveOrder = async (order: Order) => {
        if (!order.customer_id) {
          toast.error('Veuillez sélectionner un client');
          return;
        }

        try {
          const payload = {
            status: order.status || 'pending',
            priority: order.priority || 'normal',
            items: order.items?.map(i => ({
              type: i.type || 'washing',
              category: i.category || '',
              quantity: Number(i.quantity || 0),
              price: Number(i.price || 0),
              special_instructions: i.specialInstructions || ''
            })) || [],
            totalAmount: computeTotal(order.items || []),
            pickupDate: order.pickupDate ? new Date(order.pickupDate).toISOString() : null,
            deliveryDate: order.deliveryDate ? new Date(order.deliveryDate).toISOString() : null,
            customer: { id: order.customer_id },
            assigned_staff: order.assigned_staffId ? { id: order.assigned_staffId } : null
          };

          let data;
          if (order.id) {
            ({ data } = await axios.put<Order>(`${API_URL}/${order.id}`, payload));
            setOrders(prev => prev.map(o => (o.id === order.id ? attachCustomer(data, customers) : o)));
            
          } else {
            ({ data } = await axios.post<Order>(API_URL, payload));
            setOrders(prev => [...prev, attachCustomer(data, customers)]);
          }

          setEditingOrder(null);
          toast.success(order.id ? 'Commande modifiée avec succès' : 'Commande ajoutée avec succès');
        } catch (error: any) {
          console.error(error);
          toast.error('Erreur lors de l’enregistrement : ' + (error.response?.data?.error || error.message));
        }
      };


        // 🔹 Supprimer
      const deleteOrder = async (id: number) => {
        if (!window.confirm('Voulez-vous vraiment supprimer cette commande ?')) return;
        try {
          await axios.delete(`${API_URL}/${id}`);
          setOrders(prev => prev.filter(o => o.id !== id));
          toast.success('Commande supprimée');
        } catch (error) {
          console.error("Erreur lors de la suppression :", error);
          toast.error('Erreur lors de la suppression');
        }
      };


        // 🔹 Filtrage
        const filteredOrders = useMemo(() => {
          const term = (searchTerm || '').toLowerCase();
          return orders.filter(order => {
            const matchesSearch =
              String(order.id ?? '').toLowerCase().includes(term) ||
              (order.customer?.name || '').toLowerCase().includes(term);
            const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
            return matchesSearch && matchesStatus;
          });
        }, [orders, searchTerm, statusFilter]);

        // 🔹 Pagination
        const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
        const paginatedOrders = filteredOrders.slice((currentPage - 1) * pageSize, currentPage * pageSize);

        // éviter d’être sur une page vide quand on filtre
        useEffect(() => {
          setCurrentPage(1);
        }, [searchTerm, statusFilter]);

        if (loading) return <div className="p-6 text-center text-gray-500">Chargement des commandes...</div>;

        return (
          <div className="p-6 space-y-6">
            {/* Header et filtre */}
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Gestion des commandes</h1>
                <p className="text-gray-600 mt-1">Suivez et gérez toutes vos commandes</p>
              </div>
              <button 
                onClick={() =>
                  setEditingOrder({
                    // valeurs par défaut sûres pour éviter les undefined
                    id: undefined as unknown as number, // laisser l'API créer l'id
                    customer_id: undefined as unknown as number,
                    status: 'pending',
                    priority: 'normal',
                    items: [],
                    pickupDate: undefined as any,
                    deliveryDate: undefined as any,
                    totalAmount: 0,
                  } as unknown as Order)
                } 
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Nouvelle commande</span>
              </button>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-4 md:space-y-0">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Rechercher par numéro ou nom client..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">Tous les statuts</option>
                    {Object.keys(statusText).map(s => <option key={s} value={s}>{statusText[s]}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Orders Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {paginatedOrders.map(order => (
                <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{order.id}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[order.status]}`}>{statusText[order.status]}</span>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${priorityColors[order.priority]}`}>{priorityText[order.priority]}</span>
                        </div>
                      </div>
                      <div className="text-right">
                      <p className="text-lg font-bold text-gray-900">{computeTotal(order.items || []).toFixed(2)} FCFA</p>

                      </div>
                    </div>
                    <div className="flex items-center space-x-2 mb-3">
                      <User className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-700">{order.customer?.name || '—'}</span>
                    </div>
                    <div className="flex items-center space-x-2 mb-3">
                      <Package2 className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-700">{order.items?.length || 0} article(s)</span>
                    </div>
                    <div className="flex space-x-2 pt-4 border-t border-gray-100">
                      <button 
                        onClick={() => setSelectedOrder(order)}
                        className="flex-1 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 flex items-center justify-center space-x-1"
                      >
                        <Eye className="w-4 h-4" /><span>Voir</span>
                      </button>
                      <button 
                      onClick={() => setEditingOrder({
                        ...order, // copie toutes les propriétés existantes
                        items: order.items?.map(i => ({
                          ...i,
                          specialInstructions: i.special_instructions || i.specialInstructions || ''
                        })) || [],
                        customer_id: order.customer?.id || order.customer_id,
                        pickupDate: order.pickup_date || order.pickupDate,
                        deliveryDate: order.delivery_date || order.deliveryDate,
                        assigned_staffId: order.assigned_staff?.id || order.assigned_staffId
                      })}
                      className="flex-1 bg-gray-50 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-100 flex items-center justify-center space-x-1"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Modifier</span>
                    </button>

                      <button
                        onClick={() => deleteOrder(Number(order.id))}
                        className="flex-1 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 flex items-center justify-center space-x-1"
                      >
                        <Trash2 className="w-4 h-4" /><span>Supprimer</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex justify-center items-center space-x-2 mt-4">
              <button 
                disabled={currentPage === 1} 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="p-2 bg-gray-200 rounded disabled:opacity-50"
              >
                Précédent
              </button>
              <span>{currentPage} / {totalPages}</span>
              <button 
                disabled={currentPage === totalPages} 
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="p-2 bg-gray-200 rounded disabled:opacity-50"
              >
                Suivant
              </button>
            </div>

              {/* Voir commande */}
            {selectedOrder && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="p-6 border-b flex justify-between items-center">
                    <h2 className="text-xl font-bold">{`Commande ${selectedOrder.order_code}`}</h2>
                    <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600">✕</button>
                  </div>
                  <div className="p-6 space-y-4">
                    {/* Client */}
                    <div>
                      <h3 className="font-semibold">Client</h3>
                      <p><strong>Nom:</strong> {selectedOrder.customer?.name || '—'}</p>
                      <p><strong>Email:</strong> {selectedOrder.customer?.email || '—'}</p>
                      <p><strong>Téléphone:</strong> {selectedOrder.customer?.phone || '—'}</p>
                      <p><strong>Adresse:</strong> {selectedOrder.customer?.address || '—'}</p>
                    </div>

                    {/* Staff assigné */}
                    <div>
                      <h3 className="font-semibold">Staff Assigné</h3>
                      <p>{selectedOrder.assigned_staff?.name || '—'} ({selectedOrder.assigned_staff?.role || '—'})</p>
                    </div>

                    {/* Status et priorité */}
                    <div className="flex gap-4">
                      <p><strong>Statut:</strong> {selectedOrder.status}</p>
                      <p><strong>Priorité:</strong> {selectedOrder.priority}</p>
                    </div>

                    {/* Dates */}
                    <div className="flex gap-4">
                      <p><strong>Collecte:</strong> {selectedOrder.pickup_date ? new Date(selectedOrder.pickup_date).toLocaleString() : '—'}</p>
                      <p><strong>Livraison:</strong> {selectedOrder.delivery_date ? new Date(selectedOrder.delivery_date).toLocaleString() : '—'}</p>
                    </div>

                    {/* Articles */}
                    <div>
                      <h3 className="font-semibold mt-4">Articles</h3>
                      {selectedOrder.items?.length ? (
                        selectedOrder.items.map((item, idx) => (
                          <div key={item?.id ?? idx} className="flex justify-between border-b py-2">
                            <div>
                              {item.category} - {item.type} x {item.quantity}
                              {item.special_instructions && ` (${item.special_instructions})`}
                            </div>
                            <div>{Number(item.price || 0).toFixed(2)} FCFA</div>
                          </div>
                        ))
                      ) : (
                        <p>Aucun article</p>
                      )}
                    </div>

                    {/* Total */}
                    <p className="mt-2 font-bold">
                      Total: {Number(selectedOrder.totalAmount ?? computeTotal(selectedOrder.items || [])).toFixed(2)} FCFA
                    </p>
                  </div>
                </div>
              </div>
            )}


            {/* Ajouter / Modifier commande */}
            {editingOrder && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="p-6 border-b flex justify-between items-center">
                    <h2 className="text-xl font-bold">{editingOrder.id ? `Modifier commande ${editingOrder.id}` : "Nouvelle commande"}</h2>
                    <button onClick={() => setEditingOrder(null)} className="text-gray-400 hover:text-gray-600">✕</button>
                  </div>
                  <div className="p-6 space-y-4">
                    {/* Client */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Client</label>
                      <select
                        value={(editingOrder as any).customer_id || ''}
                        onChange={e => setEditingOrder({...editingOrder, customer_id: Number(e.target.value)} as any)}
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Sélectionner un client</option>
                        {customers.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Date de retrait</label>
                        <input 
                          type="datetime-local"
                          value={(editingOrder as any).pickupDate ? new Date(editingOrder.pickupDate as any).toISOString().slice(0,16) : ''}
                          onChange={e => setEditingOrder({...editingOrder, pickupDate: e.target.value} as any)}
                          className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Date de livraison</label>
                        <input 
                          type="datetime-local"
                          value={(editingOrder as any).deliveryDate ? new Date(editingOrder.deliveryDate as any).toISOString().slice(0,16) : ''}
                          onChange={e => setEditingOrder({...editingOrder, deliveryDate: e.target.value} as any)}
                          className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>

                    {/* Statut et Priorité */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Statut</label>
                        <select
                          value={editingOrder.status || 'pending'}
                          onChange={e => setEditingOrder({...editingOrder, status: e.target.value} as any)}
                          className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {Object.keys(statusText).map(s => <option key={s} value={s}>{statusText[s]}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Priorité</label>
                        <select
                          value={editingOrder.priority || 'normal'}
                          onChange={e => setEditingOrder({...editingOrder, priority: e.target.value} as any)}
                          className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {Object.keys(priorityText).map(p => <option key={p} value={p}>{priorityText[p]}</option>)}
                        </select>
                      </div>
                    </div>

                    {/* Articles */}
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Articles</label>
                      {(editingOrder.items || []).map((item, idx) => (
                        <div key={idx} className="grid grid-cols-5 gap-2 items-end">
                          <input 
                            type="text"
                            placeholder="Catégorie"
                            value={item.category || ''}
                            onChange={e => {
                              const items = [ ...(editingOrder.items || []) ];
                              items[idx] = { ...items[idx], category: e.target.value };
                              setEditingOrder({ ...editingOrder, items } as any);
                            }}
                            className="border border-gray-300 rounded px-2 py-1"
                          />
                          <input 
                            type="text"
                            placeholder="Type"
                            value={item.type || ''}
                            onChange={e => {
                              const items = [ ...(editingOrder.items || []) ];
                              items[idx] = { ...items[idx], type: e.target.value };
                              setEditingOrder({ ...editingOrder, items } as any);
                            }}
                            className="border border-gray-300 rounded px-2 py-1"
                          />
                          <input 
                            type="number"
                            placeholder="Quantité"
                            value={Number(item.quantity || 0)}
                            min={0}
                            onChange={e => {
                              const items = [ ...(editingOrder.items || []) ];
                              items[idx] = { ...items[idx], quantity: Number(e.target.value) };
                              setEditingOrder({ ...editingOrder, items } as any);
                            }}
                            className="border border-gray-300 rounded px-2 py-1"
                          />
                          <input 
                            type="number"
                            placeholder="Prix"
                            value={Number(item.price || 0)}
                            min={0}
                            step="0.01"
                            onChange={e => {
                              const items = [ ...(editingOrder.items || []) ];
                              items[idx] = { ...items[idx], price: Number(e.target.value) };
                              setEditingOrder({ ...editingOrder, items } as any);
                            }}
                            className="border border-gray-300 rounded px-2 py-1"
                          />
                          <button
                            onClick={() => {
                              const items = [ ...(editingOrder.items || []) ];
                              items.splice(idx,1);
                              setEditingOrder({ ...editingOrder, items } as any);
                            }}
                            className="bg-red-500 text-white px-2 py-1 rounded"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => setEditingOrder({
                          ...(editingOrder as any),
                          items: [ ...(editingOrder.items || []), { category:'', type:'', quantity:1, price:0, specialInstructions:'' } ]
                        } as any)}
                        className="bg-blue-500 text-white px-3 py-1 rounded mt-1"
                      >
                        + Ajouter article
                      </button>
                    </div>

                    {/* Total */}
                    <p className="mt-2 font-bold">
                      Total: {computeTotal(editingOrder.items || []).toFixed(2)} FCFA
                    </p>

                    {/* Boutons */}
                    <div className="flex justify-end space-x-2 mt-4">
                      <button
                        onClick={() => setEditingOrder(null)}
                        className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
                      >
                        Annuler
                      </button>
                      <button
                        onClick={() => saveOrder(editingOrder)}
                        className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
                      >
                        Enregistrer
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <ToastContainer 
        position="top-right" 
        autoClose={3000} 
        hideProgressBar={false} 
        newestOnTop={false} 
        closeOnClick 
        rtl={false} 
        pauseOnFocusLoss 
        draggable 
        pauseOnHover 
      />


          </div>
        );
      };

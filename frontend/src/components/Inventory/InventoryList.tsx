import React, { useState, useEffect } from 'react';
import { Plus, Search, Package, AlertTriangle, TrendingDown, X, Edit } from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

export interface InventoryItem {
  id: number;
  name: string;
  category: 'detergent' | 'fabric-softener' | 'packaging' | 'equipment';
  current_stock: number;
  min_threshold: number;
  unit: string;
  price: number;
}

export const InventoryList: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<InventoryItem | null>(null);
  const [restockOpen, setRestockOpen] = useState(false);
  const [restockQuantity, setRestockQuantity] = useState(0);

  // Récupération des articles
  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const response = await axios.get<InventoryItem[]>('http://127.0.0.1:5000/inventory');
      setInventory(Array.isArray(response.data) ? response.data : []);
    } catch (error: any) {
      console.error('Erreur lors du chargement des stocks', error);
      toast.error(error.response?.data?.message || 'Impossible de charger les stocks.');
      setInventory([]);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (item: InventoryItem | null = null) => {
    setCurrentItem(
      item || { id: 0, name: '', category: 'detergent', current_stock: 0, min_threshold: 0, unit: '', price: 0 }
    );
    setModalOpen(true);
  };

  const closeModal = () => {
    setCurrentItem(null);
    setModalOpen(false);
  };

  const openRestockModal = (item: InventoryItem) => {
    setCurrentItem(item);
    setRestockQuantity(0);
    setRestockOpen(true);
  };

  const closeRestockModal = () => {
    setCurrentItem(null);
    setRestockOpen(false);
    setRestockQuantity(0);
  };

  // Ajouter / Mettre à jour
  const addItem = async (item: InventoryItem) => {
    try {
      await axios.post('http://127.0.0.1:5000/inventory', item);
      toast.success('Article ajouté avec succès !');
      fetchInventory();
    } catch (error: any) {
      console.error('Erreur lors de l\'ajout', error);
      toast.error(error.response?.data?.message || 'Erreur lors de l\'ajout de l\'article.');
    }
  };

  const updateItem = async (item: InventoryItem) => {
    try {
      await axios.put(`http://127.0.0.1:5000/inventory/${item.id}`, item);
      toast.success('Article mis à jour avec succès !');
      fetchInventory();
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour de l\'article.');
    }
  };

  const saveItem = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentItem) return;
    if (currentItem.id && currentItem.id !== 0) {
      await updateItem(currentItem);
    } else {
      await addItem(currentItem);
    }
    closeModal();
  };

  // Réapprovisionnement
  const restockItem = async () => {
    if (!currentItem) return;
    try {
      await axios.put(`http://127.0.0.1:5000/inventory/${currentItem.id}/restock`, { quantity: restockQuantity });
      toast.success('Réapprovisionnement effectué avec succès !');
      fetchInventory();
      closeRestockModal();
    } catch (error: any) {
      console.error('Erreur lors du réapprovisionnement', error);
      toast.error(error.response?.data?.message || 'Impossible de réapprovisionner cet article.');
    }
  };

  // Filtrage
  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const lowStockCount = filteredInventory.filter(item => item.current_stock <= item.min_threshold).length;

  // Helpers
  const getCategoryColor = (category: string) => ({
    detergent: 'bg-blue-100 text-blue-800',
    'fabric-softener': 'bg-green-100 text-green-800',
    packaging: 'bg-yellow-100 text-yellow-800',
    equipment: 'bg-purple-100 text-purple-800',
  }[category] || 'bg-gray-100 text-gray-800');

  const getCategoryText = (category: string) => ({
    detergent: 'Lessive',
    'fabric-softener': 'Adoucissant',
    packaging: 'Emballage',
    equipment: 'Équipement',
  }[category] || category);

  const getStockStatus = (current: number, min: number) => {
    if (current <= min) return { color: 'text-red-600', icon: AlertTriangle, text: 'Stock critique' };
    if (current <= min * 1.5) return { color: 'text-yellow-600', icon: TrendingDown, text: 'Stock faible' };
    return { color: 'text-green-600', icon: Package, text: 'Stock OK' };
  };

  const getStockBgColor = (color: string) => ({
    'text-red-600': 'bg-red-50',
    'text-yellow-600': 'bg-yellow-50',
    'text-green-600': 'bg-green-50',
  }[color] || 'bg-gray-50');

  return (
    <div className="p-6 space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des stocks</h1>
          <p className="text-gray-600 mt-1">Suivez vos consommables et équipements</p>
        </div>
        <button onClick={() => openModal()} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>Nouvel article</span>
        </button>
      </div>

      {/* Stock critique */}
      {lowStockCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-600 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Attention - Stock critique</h3>
              <p className="text-sm text-red-700">{lowStockCount} article(s) sont en dessous du seuil minimum</p>
            </div>
          </div>
        </div>
      )}

      {/* Filtres */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-4 md:space-y-0">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Rechercher un article..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Toutes les catégories</option>
            <option value="detergent">Lessive</option>
            <option value="fabric-softener">Adoucissant</option>
            <option value="packaging">Emballage</option>
            <option value="equipment">Équipement</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredInventory.map(item => {
          const stockStatus = getStockStatus(item.current_stock, item.min_threshold);
          const StatusIcon = stockStatus.icon;
          return (
            <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.name}</h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(item.category)}`}>
                      {getCategoryText(item.category)}
                    </span>
                  </div>
                  <div className={`p-2 rounded-lg ${getStockBgColor(stockStatus.color)}`}>
                    <StatusIcon className={`w-5 h-5 ${stockStatus.color}`} />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Stock actuel:</span>
                    <span className={`text-sm font-bold ${stockStatus.color}`}>{item.current_stock} {item.unit}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Seuil minimum:</span>
                    <span className="text-sm text-gray-900">{item.min_threshold} {item.unit}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Prix unitaire:</span>
                    <span className="text-sm font-medium text-gray-900">{item.price.toFixed(2)}€</span>
                  </div>
                </div>
                <div className="mt-4 flex space-x-2">
                  <button onClick={() => openRestockModal(item)} className="flex-1 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors text-sm">Réapprovisionner</button>
                  <button onClick={() => openModal(item)} className="bg-gray-50 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors text-sm flex items-center space-x-1">
                    <Edit className="w-4 h-4" /><span>Modifier</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modals */}
      {modalOpen && currentItem && (
        <ModalInventory item={currentItem} onClose={closeModal} onSave={saveItem} setItem={setCurrentItem} />
      )}
      {restockOpen && currentItem && (
        <ModalRestock item={currentItem} quantity={restockQuantity} setQuantity={setRestockQuantity} onClose={closeRestockModal} onRestock={restockItem} />
      )}
    </div>
  );
};

// Composants Modals
const ModalInventory = ({ item, onClose, onSave, setItem }: any) => (
  <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
    <div className="bg-white rounded-xl p-6 w-full max-w-md relative">
      <button onClick={onClose} className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"><X /></button>
      <h2 className="text-lg font-semibold mb-4">{item.id ? 'Modifier l\'article' : 'Nouvel article'}</h2>
      <form onSubmit={onSave} className="space-y-3">
        <input type="text" required placeholder="Nom de l'article" value={item.name} onChange={e => setItem({...item, name: e.target.value})} className="w-full border px-3 py-2 rounded-lg"/>
        <input type="number" required placeholder="Stock actuel" value={item.current_stock} onChange={e => setItem({...item, current_stock: +e.target.value})} className="w-full border px-3 py-2 rounded-lg"/>
        <input type="number" required placeholder="Seuil minimum" value={item.min_threshold} onChange={e => setItem({...item, min_threshold: +e.target.value})} className="w-full border px-3 py-2 rounded-lg"/>
        <input type="text" required placeholder="Unité" value={item.unit} onChange={e => setItem({...item, unit: e.target.value})} className="w-full border px-3 py-2 rounded-lg"/>
        <input type="number" step="0.01" required placeholder="Prix" value={item.price} onChange={e => setItem({...item, price: +e.target.value})} className="w-full border px-3 py-2 rounded-lg"/>
        <select required value={item.category} onChange={e => setItem({...item, category: e.target.value})} className="w-full border px-3 py-2 rounded-lg">
          <option value="detergent">Lessive</option>
          <option value="fabric-softener">Adoucissant</option>
          <option value="packaging">Emballage</option>
          <option value="equipment">Équipement</option>
        </select>
        <button type="submit" className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">{item.id ? 'Mettre à jour' : 'Ajouter'}</button>
      </form>
    </div>
  </div>
);

const ModalRestock = ({ item, quantity, setQuantity, onClose, onRestock }: any) => (
  <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
    <div className="bg-white rounded-xl p-6 w-full max-w-sm relative">
      <button onClick={onClose} className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"><X /></button>
      <h2 className="text-lg font-semibold mb-4">Réapprovisionner: {item.name}</h2>
      <div className="space-y-3">
        <input type="number" min={1} value={quantity} onChange={e => setQuantity(+e.target.value)} className="w-full border px-3 py-2 rounded-lg"/>
        <button onClick={onRestock} className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">Réapprovisionner</button>
      </div>
    </div>
  </div>
);

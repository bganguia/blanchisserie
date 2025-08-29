import React, { useState, useEffect } from 'react';
import { Plus, Search, Mail, Phone, User, Edit, Trash2, X } from 'lucide-react';
import axios from 'axios';

interface Staff {
  id?: number;
  name: string;
  role: string;
  email: string;
  phone: string;
  isActive?: boolean;
}

export const StaffList: React.FC = () => {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [currentStaff, setCurrentStaff] = useState<Staff | null>(null);

  const API_URL = 'http://localhost:5000/staff';

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const response = await axios.get<Staff[]>(API_URL);
      setStaff(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Erreur lors du chargement du personnel', error);
    }
  };

  const openModal = (staffMember: Staff | null = null) => {
    setCurrentStaff(staffMember);
    setModalOpen(true);
  };

  const closeModal = () => {
    setCurrentStaff(null);
    setModalOpen(false);
  };

  const saveStaff = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentStaff) return;

    try {
      if (currentStaff.id) {
        // Update
        await axios.put(`${API_URL}/${currentStaff.id}`, currentStaff);
      } else {
        // Create
        await axios.post(API_URL, currentStaff);
      }
      fetchStaff();
      closeModal();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde', error);
    }
  };

  const deleteStaff = async (id: number) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce membre ?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchStaff();
    } catch (error) {
      console.error('Erreur lors de la suppression', error);
    }
  };

  const filteredStaff = staff.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion du personnel</h1>
          <p className="text-gray-600 mt-1">Gérez votre équipe et leurs rôles</p>
        </div>
        <button onClick={() => openModal()} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>Nouveau membre</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Rechercher par nom, email ou rôle..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Staff Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStaff.map(s => (
          <div key={s.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-gray-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{s.name}</h3>
                    <span className="text-sm text-gray-600">{s.role}</span>
                  </div>
                </div>
                <div className={`w-3 h-3 rounded-full ${s.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600"><Mail className="w-4 h-4" /><span>{s.email}</span></div>
                <div className="flex items-center space-x-2 text-sm text-gray-600"><Phone className="w-4 h-4" /><span>{s.phone}</span></div>
              </div>

              <div className="flex space-x-2">
                <button onClick={() => openModal(s)} className="flex-1 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center space-x-1">
                  <Edit className="w-4 h-4" />
                  <span>Modifier</span>
                </button>
                <button onClick={() => deleteStaff(s.id!)} className="bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center space-x-1">
                  <Trash2 className="w-4 h-4" />
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 relative">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"><X className="w-5 h-5" /></button>
            <h2 className="text-xl font-semibold mb-4">{currentStaff?.id ? 'Modifier Membre' : 'Nouveau Membre'}</h2>
            <form onSubmit={saveStaff} className="space-y-4">
              <input type="text" placeholder="Nom" value={currentStaff?.name || ''} onChange={e => setCurrentStaff({...currentStaff!, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
              <input type="email" placeholder="Email" value={currentStaff?.email || ''} onChange={e => setCurrentStaff({...currentStaff!, email: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
              <input type="text" placeholder="Téléphone" value={currentStaff?.phone || ''} onChange={e => setCurrentStaff({...currentStaff!, phone: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
              <select value={currentStaff?.role || 'operator'} onChange={e => setCurrentStaff({...currentStaff!, role: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                <option value="admin">Administrateur</option>
                <option value="manager">Responsable</option>
                <option value="operator">Opérateur</option>
                <option value="driver">Chauffeur-Livreur</option>
              </select>
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200">Annuler</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700">{currentStaff?.id ? 'Modifier' : 'Créer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

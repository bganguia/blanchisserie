import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Edit, Trash2, X, User as UserIcon } from 'lucide-react';
import Select, { SingleValue } from 'react-select';
import axios from 'axios';
import { ToastProvider, useToast } from '../common/ToastManager';

interface Staff {
  id: number;
  name: string;
  role: string;
  email?: string;
  phone?: string;
  is_active?: number | boolean;
}

interface User {
  id?: number;
  staff_id: number;
  username: string;
  email: string;
  password?: string;
  role: 'admin' | 'manager' | 'operator' | 'driver';
  is_active: boolean;
}

const API_URL = 'http://localhost:5000/users';
const STAFF_URL = 'http://localhost:5000/staff';

const UserListContent: React.FC = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [staffs, setStaffs] = useState<Staff[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const pageSize = 6;
  const [currentPage, setCurrentPage] = useState(1);

  // Charger les staffs actifs et triés par nom
  useEffect(() => {
    const fetchStaffs = async () => {
      try {
        const response = await axios.get(STAFF_URL);
        const allStaffs: Staff[] = Array.isArray(response.data) ? response.data : [];

        //const allStaffs: Staff[] = Array.isArray(response.data.staff) ? response.data.staff : [];
        const activeStaffs = allStaffs
          .filter(s => s.is_active===1 || s.is_active===true) // Filtrer les staffs actifs
          .sort((a, b) => a.name.localeCompare(b.name));
        setStaffs(activeStaffs);
      } catch (error) {
        console.error('Erreur lors du chargement du personnel', error);
        showToast('Impossible de charger le personnel', 'error');
      }
    };
    fetchStaffs();
  }, [showToast]);

  // Charger les utilisateurs
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get(API_URL);
      setUsers(Array.isArray(response.data.users) ? response.data.users : []);
    } catch (error) {
      console.error(error);
      showToast('Impossible de charger les utilisateurs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Ouvrir modal
  const openModal = (user: User | null = null) => {
    if (user) {
      setCurrentUser(user);
    } else {
      setCurrentUser({
        staff_id: 0,
        username: '',
        email: '',
        role: 'operator',
        is_active: true,
      });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setCurrentUser(null);
    setModalOpen(false);
  };

  // Sauvegarder utilisateur
  const saveUser = async (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    if (!currentUser) return;

    if (!currentUser.staff_id || currentUser.staff_id === 0) {
      showToast('Veuillez sélectionner un staff valide', 'error');
      return;
    }

    const payload: User = { ...currentUser };

    if (!currentUser.id && (!payload.password || payload.password.trim() === '')) {
      payload.password = 'monSecret123';
    }

    if (currentUser.id && (!payload.password || payload.password.trim() === '')) {
      delete payload.password;
    }

    try {
      setLoading(true);
      if (currentUser.id) {
        await axios.put(`${API_URL}/${currentUser.id}`, payload);
        showToast('Utilisateur modifié avec succès', 'success');
      } else {
        await axios.post(API_URL, payload);
        showToast('Utilisateur créé avec succès', 'success');
      }
      await fetchUsers();
      closeModal();
    } catch (error: any) {
      console.error('Erreur création/modification:', error.response || error.message);
      showToast(
        'Erreur lors de la sauvegarde : ' + (error.response?.data?.error || error.message),
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  // Supprimer utilisateur
  const deleteUser = async (id: number) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet utilisateur ?')) return;
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      showToast('Utilisateur supprimé', 'success');
    } catch (error: any) {
      console.error(error);
      showToast(
        'Erreur lors de la suppression : ' + (error.response?.data?.error || error.message),
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  // Filtrage et pagination
  const filteredUsers = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return users.filter(
      u =>
        String(u.staff_id).includes(term) ||
        u.username.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term)
    );
  }, [users, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => setCurrentPage(1), [searchTerm]);

  if (loading)
    return <div className="p-6 text-center text-gray-500">Chargement...</div>;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des utilisateurs</h1>
          <p className="text-gray-600 mt-1">Gérez vos utilisateurs et rôles</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau utilisateur</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="relative">
          <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Rechercher par ID, nom ou email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedUsers.map(user => {
          const staff = staffs.find(s => s.id === user.staff_id);
          return (
            <div
              key={user.id ?? user.username}
              className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{user.username}</h3>
                <p>Staff: {staff ? staff.name : `ID ${user.staff_id}`}</p>
                <p>Email: {user.email}</p>
                <p>Rôle: {user.role}</p>
                <p>Actif: {user.is_active ? 'Oui' : 'Non'}</p>
                <div className="flex space-x-2 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => openModal(user)}
                    className="flex-1 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 flex items-center justify-center space-x-1"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Modifier</span>
                  </button>
                  <button
                    onClick={() => deleteUser(user.id!)}
                    className="flex-1 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 flex items-center justify-center space-x-1"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Supprimer</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center text-gray-500">Aucun utilisateur trouvé.</div>
      )}

      {/* Pagination */}
      <div className="flex justify-center items-center space-x-2 mt-4">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
          className="p-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Précédent
        </button>
        <span>
          {currentPage} / {totalPages}
        </span>
        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
          className="p-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Suivant
        </button>
      </div>

      {/* Modal */}
      {modalOpen && currentUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 relative">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-semibold mb-4">
              {currentUser.id ? 'Modifier Utilisateur' : 'Nouveau Utilisateur'}
            </h2>
            <form onSubmit={saveUser} className="space-y-4">
              {/* Select Staff */}
              <Select
                options={staffs.map(s => ({ value: s.id, label: `${s.name} (${s.role})` }))}
                value={
                  currentUser.staff_id
                    ? {
                        value: currentUser.staff_id,
                        label:
                          staffs.find(s => s.id === currentUser.staff_id)
                            ? `${staffs.find(s => s.id === currentUser.staff_id)?.name} (${staffs.find(s => s.id === currentUser.staff_id)?.role})`
                            : 'Staff inconnu',
                      }
                    : null
                }
                onChange={(selected: SingleValue<{ value: number; label: string }>) => {
                  if (!selected || !currentUser) return;

                  const staffId = selected.value;

                  const alreadyAssigned = users.some(
                    u => u.staff_id === staffId && u.id !== currentUser.id
                  );
                  if (alreadyAssigned) {
                    showToast("⚠️ Ce staff est déjà assigné à un autre utilisateur", "error");
                    return;
                  }

                  setCurrentUser({ ...currentUser, staff_id: staffId });
                }}
                placeholder={staffs.length > 0 ? "Sélectionnez un staff actif" : "Chargement du personnel..."}
                isSearchable
                isLoading={staffs.length === 0}
              />

              <input
                type="text"
                placeholder="Nom d'utilisateur"
                value={currentUser.username}
                onChange={e => setCurrentUser({ ...currentUser, username: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={currentUser.email}
                onChange={e => setCurrentUser({ ...currentUser, email: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
              <input
                type="password"
                placeholder="Mot de passe"
                value={currentUser.password || ''}
                onChange={e => setCurrentUser({ ...currentUser, password: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <select
                value={currentUser.role}
                onChange={e =>
                  setCurrentUser({ ...currentUser, role: e.target.value as User['role'] })
                }
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="operator">Operator</option>
                <option value="driver">Driver</option>
              </select>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={currentUser.is_active}
                  onChange={e => setCurrentUser({ ...currentUser, is_active: e.target.checked })}
                />
                <span>Actif</span>
              </label>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                >
                  {currentUser.id ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const UserList: React.FC = () => (
  <ToastProvider>
    <UserListContent />
  </ToastProvider>
);

export default UserList;

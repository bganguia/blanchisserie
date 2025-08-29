import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Select, { SingleValue } from "react-select";
import { X } from "lucide-react";

interface Staff {
  id: number;
  name: string;
}

interface User {
  id?: number;
  username: string;
  email: string;
  role: string;
  staff_id: number;
  is_active: boolean;
  password?: string;
}

const Login: React.FC = () => {
  const { login } = useAuth();

  // --- Login ---
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [usernameError, setUsernameError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [shake, setShake] = useState(false);
  const [remember, setRemember] = useState(false);

  // --- Modal / Create User ---
  const [modalOpen, setModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [staffs, setStaffs] = useState<Staff[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [showLogin, setShowLogin] = useState(true); // true = login, false = création compte

  const closeModal = () => {
    setModalOpen(false);
    setShowLogin(true);
  };

  const showToast = (msg: string, type: string) => alert(`${type.toUpperCase()}: ${msg}`);

  // --- Validation login ---
  useEffect(() => {
    setUsernameError(username.trim() ? "" : "Le nom d'utilisateur est requis");
  }, [username]);

  useEffect(() => {
    setPasswordError(
      password.trim()
        ? password.length < 6
          ? "Le mot de passe doit contenir au moins 6 caractères"
          : ""
        : "Le mot de passe est requis"
    );
  }, [password]);

  // --- Fetch staffs et users quand le modal s'ouvre ---
  useEffect(() => {
    if (modalOpen) {
      const fetchData = async () => {
        try {
          const staffResponse = await axios.get("http://localhost:5000/staff");
          setStaffs(staffResponse.data);

          const usersResponse = await axios.get("http://localhost:5000/users");
          setUsers(usersResponse.data);
        } catch (err: any) {
          console.error("Erreur fetch :", err.response || err);
          showToast("Impossible de charger les données depuis la base", "error");
        }
      };
      fetchData();
    }
  }, [modalOpen]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (usernameError || passwordError) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await axios.post("http://localhost:5000/login", {
        username,
        password,
        remember,
      });
      login(response.data);
      setUsername("");
      setPassword("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Erreur lors de la connexion");
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  const saveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      if (currentUser.id) {
        await axios.put(`http://localhost:5000/users/${currentUser.id}`, currentUser);
        showToast("Utilisateur modifié avec succès", "success");
      } else {
        await axios.post("http://localhost:5000/users", currentUser);
        showToast("Utilisateur créé avec succès", "success");
      }
      closeModal();
    } catch (err: any) {
      console.error("Erreur saveUser :", err.response || err);
      showToast("Erreur lors de la sauvegarde", "error");
    }
  };

  const isFormValid = !usernameError && !passwordError && username && password;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      {/* LOGIN FORM */}
      {showLogin && (
        <div className="w-full max-w-md bg-white shadow-lg rounded-lg p-8 animate-fade-in">
          <h2 className="text-2xl font-bold text-center mb-4">Connexion</h2>
          <p className="text-center text-gray-500 mb-6">
            Entrez votre nom d'utilisateur et mot de passe pour vous connecter
          </p>

          <form onSubmit={handleLogin} className={`flex flex-col gap-4 ${shake ? "animate-shake" : ""}`}>
            <div className="flex flex-col">
              <label htmlFor="username" className="mb-1 font-medium">Nom d'utilisateur</label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className={`border p-3 rounded focus:outline-none focus:ring-2 ${usernameError ? "border-red-500 focus:ring-red-400" : "border-gray-300 focus:ring-blue-400"}`}
              />
              {usernameError && <p className="text-red-500 text-sm mt-1">{usernameError}</p>}
            </div>

            <div className="flex flex-col">
              <label htmlFor="password" className="mb-1 font-medium">Mot de passe</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className={`border p-3 rounded focus:outline-none focus:ring-2 ${passwordError ? "border-red-500 focus:ring-red-400" : "border-gray-300 focus:ring-blue-400"}`}
              />
              {passwordError && <p className="text-red-500 text-sm mt-1">{passwordError}</p>}
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="form-checkbox h-4 w-4 text-blue-600" />
              <label className="text-gray-700 text-sm">Se souvenir de moi</label>
            </div>

            {error && <p className="text-red-500 text-center">{error}</p>}

            <button
              type="submit"
              disabled={!isFormValid || loading}
              className={`bg-blue-500 text-white p-3 rounded font-semibold transition ${loading || !isFormValid ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-600"}`}
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>

            <p className="text-center text-sm text-gray-500 mt-4">
              Vous n'avez pas de compte ?{" "}
              <button
                onClick={() => {
                  setCurrentUser({ username: "", email: "", role: "operator", staff_id: 0, is_active: true });
                  setModalOpen(true);
                  setShowLogin(false);
                }}
                className="text-blue-500 hover:underline"
              >
                Créez un compte
              </button>
            </p>
          </form>

          {/* Liste utilisateurs pour modifier */}
          {users.length > 0 && (
            <div className="mt-6">
              <h3 className="font-semibold mb-2">Modifier un utilisateur</h3>
              <ul>
                {users.map(u => (
                  <li key={u.id} className="flex justify-between items-center mb-1">
                    <span>{u.username} ({u.email})</span>
                    <button
                      className="text-blue-500 hover:underline"
                      onClick={() => {
                        setCurrentUser(u);
                        setModalOpen(true);
                        setShowLogin(false);
                      }}
                    >
                      Modifier
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* MODAL UTILISATEUR */}
      {modalOpen && currentUser && !showLogin && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 relative shadow-lg">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-semibold mb-6">{currentUser.id ? "Modifier Utilisateur" : "Nouveau Utilisateur"}</h2>

            <form onSubmit={saveUser} className="space-y-4">
              <Select
                options={staffs.map(s => ({ value: s.id, label: s.name }))}
                value={staffs.find(s => s.id === currentUser.staff_id) ? { value: currentUser.staff_id, label: staffs.find(s => s.id === currentUser.staff_id)?.name } : null}
                onChange={(selected: SingleValue<{ value: number; label: string }>) => {
                  const staffId = selected?.value || 0;
                  const alreadyAssigned = users.some(u => u.staff_id === staffId && u.id !== currentUser.id);
                  if (alreadyAssigned) return showToast("Ce staff est déjà assigné à un autre utilisateur", "error");
                  setCurrentUser({ ...currentUser, staff_id: staffId });
                }}
                placeholder="Sélectionnez un staff"
                isSearchable
                className="rounded-lg border border-gray-300"
              />

              <input type="text" placeholder="Nom d'utilisateur" value={currentUser.username} onChange={e => setCurrentUser({ ...currentUser, username: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" required />
              <input type="email" placeholder="Email" value={currentUser.email} onChange={e => setCurrentUser({ ...currentUser, email: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" required />
              <input type="password" placeholder="Mot de passe" value={currentUser.password || ''} onChange={e => setCurrentUser({ ...currentUser, password: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" />
              
              <select value={currentUser.role} onChange={e => setCurrentUser({ ...currentUser, role: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="operator">Operator</option>
                <option value="driver">Driver</option>
              </select>

              <label className="flex items-center space-x-2">
                <input type="checkbox" checked={currentUser.is_active} onChange={e => setCurrentUser({ ...currentUser, is_active: e.target.checked })} className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                <span className="text-gray-700 font-medium">Actif</span>
              </label>

              <div className="flex justify-between items-center mt-2">
                <button type="button" onClick={() => setShowLogin(true)} className="text-blue-500 hover:underline text-sm">Déjà un compte ? Se connecter</button>
                <div className="flex space-x-3">
                  <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition">Annuler</button>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition">{currentUser.id ? 'Modifier' : 'Créer'}</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes shake {0% { transform: translateX(0); }20% { transform: translateX(-6px); }40% { transform: translateX(6px); }60% { transform: translateX(-6px); }80% { transform: translateX(6px); }100% { transform: translateX(0); }}
          .animate-shake { animation: shake 0.5s; }
          @keyframes fade-in { from { opacity: 0; transform: translateY(-10px);} to { opacity: 1; transform: translateY(0);} }
          .animate-fade-in { animation: fade-in 0.5s ease-out; }
        `}
      </style>
    </div>
  );
};

export default Login;

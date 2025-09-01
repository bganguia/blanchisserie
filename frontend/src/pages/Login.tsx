import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const LOGIN_URL = "http://localhost:5000/login";
const REQUEST_ACCOUNT_URL = "http://localhost:5000/users/request-account";

const Login: React.FC = () => {
  const { login } = useAuth();

  // --- États login ---
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  // --- États modal demande de compte ---
  const [modalOpen, setModalOpen] = useState(false);
  const [closingModal, setClosingModal] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const showToast = (msg: string, type: string) =>
    alert(`${type.toUpperCase()}: ${msg}`);

  const usernameError = username.trim() ? "" : "Le nom d'utilisateur est requis";
  const passwordError = password
    ? password.length < 6
      ? "Le mot de passe doit contenir au moins 6 caractères"
      : ""
    : "Le mot de passe est requis";

  const isLoginValid = !usernameError && !passwordError;

  // --- LOGIN ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoginValid) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await axios.post(LOGIN_URL, { username, password, remember });
      login(response.data);
      setUsername("");
      setPassword("");
    } catch (err: any) {
      setError(err.response?.data?.error || "Erreur lors de la connexion");
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  // --- DEMANDE DE COMPTE ADMIN ---
  const handleRequestAccount = async () => {
    if (!username || !name || !email) {
      showToast("Veuillez remplir tous les champs", "error");
      return;
    }

    try {
      const payload = { username, name, email, phone };
      await axios.post(REQUEST_ACCOUNT_URL, payload);

      showToast("Votre demande a été envoyée à l'administrateur", "success");

      // Réinitialiser les champs modal
      setUsername("");
      setName("");
      setEmail("");
      setPhone("");

      closeModal();
    } catch (err: any) {
      showToast(err.response?.data?.error || "Erreur lors de la demande", "error");
    }
  };

  const openModal = () => setModalOpen(true);
  const closeModal = () => {
    setClosingModal(true);
    setTimeout(() => {
      setModalOpen(false);
      setClosingModal(false);
    }, 300);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      {/* Formulaire principal */}
      <div className="w-full max-w-md bg-white shadow-lg rounded-lg p-8 animate-fade-in">
        <h2 className="text-2xl font-bold text-center mb-4">Connexion</h2>
        <p className="text-center text-gray-500 mb-6">
          Entrez votre nom d'utilisateur et mot de passe
        </p>

        <form onSubmit={handleLogin} className={`flex flex-col gap-4 ${shake ? "animate-shake" : ""}`}>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Nom d'utilisateur"
            className={`border p-3 rounded w-full focus:outline-none focus:ring-2 ${usernameError ? "border-red-500 focus:ring-red-400" : "border-gray-300 focus:ring-blue-400"}`}
          />
          {usernameError && <p className="text-red-500 text-sm mt-1">{usernameError}</p>}

          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Mot de passe"
            className={`border p-3 rounded w-full focus:outline-none focus:ring-2 ${passwordError ? "border-red-500 focus:ring-red-400" : "border-gray-300 focus:ring-blue-400"}`}
          />
          {passwordError && <p className="text-red-500 text-sm mt-1">{passwordError}</p>}

          <div className="flex items-center gap-2">
            <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />
            <span>Se souvenir de moi</span>
          </div>

          {error && <p className="text-red-500 text-center">{error}</p>}

          <button type="submit" disabled={!isLoginValid || loading}
            className={`bg-blue-500 text-white p-3 rounded font-semibold transition ${loading || !isLoginValid ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-600"}`}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>

          <p className="text-center mt-4 text-sm text-gray-500">
            Vous n'avez pas de compte ?{" "}
            <span
              onClick={openModal}
              className="text-blue-500 hover:underline cursor-pointer"
            >
              Demander à l'administrateur
            </span>
          </p>
        </form>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${closingModal ? 'animate-modal-fade-out' : 'animate-modal-fade-in'}`}>
          <div className={`bg-white p-6 rounded-lg w-full max-w-md relative transform transition-transform duration-300 ${closingModal ? 'animate-modal-slide-out' : 'animate-modal-slide-in'}`}>
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
              onClick={closeModal}
            >
              ✖
            </button>

            <h3 className="text-xl font-semibold mb-4">Demande de compte</h3>
            <p className="mb-4">Veuillez saisir vos informations pour que l'administrateur vous crée un compte.</p>

            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Nom d'utilisateur"
              className="border p-3 rounded w-full mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Nom complet"
              className="border p-3 rounded w-full mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Email"
              className="border p-3 rounded w-full mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="Téléphone"
              className="border p-3 rounded w-full mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />

            <button
              onClick={handleRequestAccount}
              disabled={!username || !name || !email}
              className="bg-green-500 text-white p-3 rounded w-full hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Envoyer la demande
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;

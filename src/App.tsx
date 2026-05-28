import axios, { AxiosError } from 'axios';
import { useState } from 'react';
import apiClient from './apiClient';

function errorMessage(e: unknown, showResult: (data: unknown) => void): string {
  if (axios.isAxiosError(e)) {
    const err = e as AxiosError;
    showResult(err.response?.data);
    switch (err.response?.status) {
      case 401:
        return 'Non autorisé. Vérifiez vos identifiants.';
      case 403:
        return 'Accès refusé. Vous n’avez pas les permissions nécessaires.';
      default:
        return `Erreur ${err.response?.status}`;
    }
  }
  return 'Une erreur inconnue est survenue.';
}

function App() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(localStorage.getItem('jwt') ?? '');
  const [result, setResult] = useState(
    "Clique sur un bouton pour tester l'API.",
  );
  const [error, setError] = useState('');

  function showResult(data: unknown) {
    setError('');
    setResult(JSON.stringify(data, null, 2));
  }

  function showError(msg: string) {
    setError(msg);
  }

  async function handleLogin() {
    try {
      const resp = await apiClient.post('/api/v1/auth/login', {
        username,
        password,
      });
      const data = resp.data;
      showResult(data);
      const jwt = data?.token ?? data?.token;
      if (jwt) {
        localStorage.setItem('jwt', jwt);
        setToken(jwt);
      } else {
        showError('Identifiants incorrects ou token introuvable.');
        setToken('');
      }
    } catch (e) {
      showError(errorMessage(e, showResult));
    }
  }

  async function handlePublic() {
    try {
      const { data } = await apiClient.get('/api/v1/public');
      showResult(data);
    } catch (e) {
      showError(errorMessage(e, showResult));
    }
  }

  async function handleProtected() {
    try {
      const { data } = await apiClient.get('/api/v1/protected');
      showResult(data);
    } catch (e) {
      showError(errorMessage(e, showResult));
    }
  }

  function handleRemoveToken() {
    localStorage.removeItem('jwt');
    setToken('');
    setResult('Token supprimé.');
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded shadow p-6 space-y-6">
        <h1 className="text-2xl font-bold text-blue-700">
          React + Spring Security JWT Authentication
        </h1>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm  mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm  mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleLogin}
            className="bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700"
          >
            Login JWT
          </button>
          <button
            onClick={handlePublic}
            className="bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700"
          >
            Route publique
          </button>
          <button
            onClick={handleProtected}
            className="bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700"
          >
            Route protégée JWT
          </button>
          <button
            onClick={handleRemoveToken}
            className="bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700"
          >
            Supprimer le token
          </button>
        </div>

        <div>
          <p className="text-sm  mb-1">Token JWT :</p>
          <textarea
            readOnly
            value={token}
            rows={3}
            className="w-full border rounded px-3 py-2 text-xs resize-y bg-gray-50"
          />
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <div>
          <p className="text-sm  mb-1">Résultat :</p>
          <pre className="text-xs rounded p-4 overflow-x-auto bg-gray-50 border">
            {result}
          </pre>
        </div>
      </div>
    </div>
  );
}

export default App;

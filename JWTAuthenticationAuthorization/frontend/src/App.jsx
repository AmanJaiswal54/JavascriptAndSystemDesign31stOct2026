import { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:5055/api';

export default function App() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [customerIdInput, setCustomerIdInput] = useState('');
  const [lookupCustomerId, setLookupCustomerId] = useState('');
  const [customer, setCustomer] = useState(null);
  const [lookupResult, setLookupResult] = useState(null);
  const [adminCustomers, setAdminCustomers] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function fetchProfile() {
    try {
      const res = await fetch(`${API_BASE}/me`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        setCustomer(null);
        return;
      }
      setCustomer(data.customer);
    } catch {
      setError('Could not reach backend server');
    }
  }

  useEffect(() => {
    fetchProfile();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLookupResult(null);
    setAdminCustomers([]);

    const endpoint = mode === 'signup' ? '/signup' : '/login';
    const body =
      mode === 'signup'
        ? { name, email, password }
        : {
            email,
            password,
            ...(customerIdInput.trim() ? { customerId: customerIdInput.trim() } : {}),
          };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        return;
      }

      setCustomer(data.customer);
      setMessage(`${data.message} (ID: ${data.customer.customerId}, Role: ${data.customer.role})`);
      setPassword('');
    } catch {
      setError('Network error while connecting to server');
    }
  }

  async function handleLogout() {
    setError('');
    setMessage('');
    setLookupResult(null);
    setAdminCustomers([]);

    try {
      const res = await fetch(`${API_BASE}/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Logout failed');
        return;
      }

      setCustomer(null);
      setMessage(data.message || 'Logged out');
    } catch {
      setError('Network error while logging out');
    }
  }

  async function handleFetchCustomerById() {
    setError('');
    setLookupResult(null);
    const idToFetch = (lookupCustomerId || customer?.customerId || '').trim();
    if (!idToFetch) return;

    try {
      const res = await fetch(`${API_BASE}/customers/${encodeURIComponent(idToFetch)}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to fetch customer record');
        return;
      }
      setLookupResult(data.customer);
    } catch {
      setError('Network error while fetching customer record');
    }
  }

  async function handleFetchAdminCustomers() {
    setError('');
    setAdminCustomers([]);

    try {
      const res = await fetch(`${API_BASE}/admin/customers`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to fetch admin customer list');
        return;
      }
      setAdminCustomers(data.customers || []);
    } catch {
      setError('Network error while fetching admin customer list');
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: '48px auto', fontFamily: 'sans-serif' }}>
      <h2>{mode === 'signup' ? 'Customer Signup' : 'Customer Login'}</h2>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
            setMessage('');
          }}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setError('');
            setMessage('');
          }}
        >
          Signup
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {mode === 'signup' && (
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {mode === 'login' && (
          <input
            type="text"
            placeholder="Customer ID (optional, e.g. CUST-1001)"
            value={customerIdInput}
            onChange={(e) => setCustomerIdInput(e.target.value)}
          />
        )}

        <button type="submit">{mode === 'signup' ? 'Create Account' : 'Sign In'}</button>
      </form>

      {message && <p style={{ color: 'green', marginTop: 12 }}>{message}</p>}
      {error && <p style={{ color: 'crimson', marginTop: 12 }}>{error}</p>}

      {customer && (
        <div style={{ marginTop: 24, padding: 16, border: '1px solid #ccc', borderRadius: 6 }}>
          <h3>Authenticated Customer</h3>
          <p><strong>Customer ID:</strong> {customer.customerId}</p>
          <p><strong>Name:</strong> {customer.name}</p>
          <p><strong>Email:</strong> {customer.email}</p>
          <p><strong>Role:</strong> {customer.role}</p>

          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <input
              type="text"
              placeholder="Customer ID to view (e.g. CUST-1001)"
              value={lookupCustomerId}
              onChange={(e) => setLookupCustomerId(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="button" onClick={handleFetchCustomerById}>
              View Record
            </button>
          </div>

          {lookupResult && (
            <div style={{ marginTop: 12, padding: 10, background: '#f7f7f7', borderRadius: 4 }}>
              <strong>Record:</strong> {lookupResult.customerId} — {lookupResult.name} ({lookupResult.email})
            </div>
          )}

          {customer.role === 'admin' && (
            <div style={{ marginTop: 16 }}>
              <button type="button" onClick={handleFetchAdminCustomers}>
                Load All Customers (Admin)
              </button>
              {adminCustomers.length > 0 && (
                <ul style={{ marginTop: 8, paddingLeft: 18 }}>
                  {adminCustomers.map((c) => (
                    <li key={c.customerId}>
                      {c.customerId} — {c.name} ({c.email}) [{c.role}]
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div style={{ marginTop: 16 }}>
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
import { useEffect, useMemo, useState } from 'react';
import './App.css';

type Customer = {
  customer_id: number;
  customer_name: string;
  license_number: string;
  license_expiry_date: string;
  email_address: string;
  status?: string;
};
 
const API_URL = 'http://localhost:5000';

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function isExpiringSoon(dateString: string) {
  const today = new Date();
  const expiry = new Date(dateString);
  const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays <= 90 && diffDays >= 0;
}

function App() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sendingId, setSendingId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ message: string; kind: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/api/customers`);
        if (!response.ok) {
          throw new Error('Unable to load customer data');
        }

        const payload = await response.json();
        setCustomers(payload.customers ?? []);
        setError('');
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    loadCustomers();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const expiringSoonCount = useMemo(
    () => customers.filter((customer) => isExpiringSoon(customer.license_expiry_date)).length,
    [customers]
  );

  const notifyCustomer = async (customer: Customer) => {
    setSendingId(customer.customer_id);
    setToast(null);

    try {
      const response = await fetch(`${API_URL}/api/customers/${customer.customer_id}/notify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const payload = await response.json();

      if (!response.ok || !payload.success) {
        throw new Error(payload.message || 'Notification could not be sent.');
      }

      setToast({
        message: `Notification sent to ${customer.email_address}`,
        kind: 'success'
      });
    } catch (notifyError) {
      setToast({
        message: notifyError instanceof Error ? notifyError.message : 'Notification failed',
        kind: 'error'
      });
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div className="page-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">License monitoring</p>
          <h1>Customer Renewals</h1>
        </div>
        <div className="summary-card">
          <span>Total records</span>
          <strong>{customers.length}</strong>
        </div>
      </header>

      <section className="stats-row">
        <div className="stat-box accent">
          <label>Expiring soon</label>
          <strong>{expiringSoonCount}</strong>
        </div>
        <div className="stat-box">
          <label>Active licenses</label>
          <strong>{customers.filter((customer) => customer.status !== 'expired').length}</strong>
        </div>
        <div className="stat-box">
          <label>Ready to notify</label>
          <strong>{customers.length}</strong>
        </div>
      </section>

      <main className="table-panel">
        {loading ? (
          <div className="state-box">Loading customer records...</div>
        ) : error ? (
          <div className="state-box error">{error}</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Customer Name</th>
                  <th>License Number</th>
                  <th>Expiry Date</th>
                  <th>Email Address</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => {
                  const isSoon = isExpiringSoon(customer.license_expiry_date);
                  return (
                    <tr key={customer.customer_id} className={isSoon ? 'warning-row' : ''}>
                      <td>
                        <div className="customer-cell">
                          <div className="avatar">{customer.customer_name.charAt(0)}</div>
                          <div>
                            <strong>{customer.customer_name}</strong>
                            {isSoon && <span className="badge">Expiring soon</span>}
                          </div>
                        </div>
                      </td>
                      <td>{customer.license_number}</td>
                      <td>
                        <span className={isSoon ? 'expiry-text warning' : 'expiry-text'}>
                          {formatDate(customer.license_expiry_date)}
                        </span>
                      </td>
                      <td>{customer.email_address}</td>
                      <td>
                        <button
                          type="button"
                          className="notify-btn"
                          onClick={() => notifyCustomer(customer)}
                          disabled={sendingId === customer.customer_id}
                        >
                          {sendingId === customer.customer_id ? 'Sending...' : 'Notify'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {toast && (
        <div className={`toast ${toast.kind}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;

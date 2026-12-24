import { useCallback, useEffect, useMemo, useState } from 'react';
import { Mail, Phone, RefreshCw, Search, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LoadingState from '@/components/feedback/LoadingState';
import { useCustomerAuth } from '@/features/auth/AuthContext';
import { apiRequest } from '@/lib/api';

const pageSize = 50;

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : 'Unknown';
}

export default function AdminCustomersPanel() {
  const navigate = useNavigate();
  const { signOut } = useCustomerAuth();
  const [customers, setCustomers] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const loadCustomers = useCallback(async ({ offset = 0, append = false } = {}) => {
    setLoading(true);
    setErrorMessage('');
    try {
      const result = await apiRequest(`/api/admin/customers?limit=${pageSize}&offset=${offset}`);
      setCustomers(current => append ? [...current, ...result.data] : result.data);
      setTotal(result.meta.total);
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        signOut();
        navigate('/admin/login', { replace: true });
      } else {
        setErrorMessage(error.message || 'Customer accounts could not be loaded.');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate, signOut]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const visibleCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter(customer => [
      customer.full_name, customer.email, customer.phone
    ].some(value => String(value || '').toLowerCase().includes(query)));
  }, [customers, search]);

  return (
    <section className="admin-orders-panel admin-customers-panel" aria-labelledby="admin-customers-title">
      <div className="admin-orders-heading">
        <div><h2 id="admin-customers-title">Customer accounts</h2><p>{total} registered {total === 1 ? 'customer' : 'customers'}</p></div>
        <button type="button" className="admin-refresh-button" onClick={() => loadCustomers()} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'is-spinning' : ''} aria-hidden="true" /> Refresh
        </button>
      </div>
      <div className="admin-order-tools">
        <label className="admin-search"><Search size={16} aria-hidden="true" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search loaded customers" aria-label="Search customers" /></label>
      </div>
      {errorMessage && <div className="admin-alert" role="alert">{errorMessage}</div>}
      {loading && !customers.length ? <LoadingState label="Loading customer accounts…" /> : visibleCustomers.length ? (
        <div className="admin-customer-list">
          {visibleCustomers.map(customer => (
            <article className="admin-customer-card" key={customer.id}>
              <span className="admin-customer-avatar"><Users size={19} aria-hidden="true" /></span>
              <div className="admin-customer-main">
                <h3>{customer.full_name || 'Name not provided'}</h3>
                <p>Joined {formatDate(customer.created_at)}</p>
              </div>
              <div className="admin-customer-contact">
                {customer.email && <a href={`mailto:${encodeURIComponent(customer.email)}`}><Mail size={15} aria-hidden="true" />{customer.email}</a>}
                {customer.phone && <a href={`tel:${customer.phone.replace(/[^\d+]/g, '')}`}><Phone size={15} aria-hidden="true" />{customer.phone}</a>}
                {!customer.email && !customer.phone && <span>No contact details provided</span>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-orders-empty"><span><Users size={20} aria-hidden="true" /></span><h3>{search ? 'No matching customers on this page' : 'No customer accounts yet'}</h3><p>{search ? 'Clear the search or load another page.' : 'New customer registrations will appear here.'}</p></div>
      )}
      {!loading && customers.length < total && (
        <button className="admin-load-more" type="button" onClick={() => loadCustomers({ offset: customers.length, append: true })}>Load more customers</button>
      )}
    </section>
  );
}

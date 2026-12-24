import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import Seo from '@/components/seo/Seo';
import LoadingState from '@/components/feedback/LoadingState';
import { apiRequest } from '@/lib/api';
import { useCustomerAuth } from '@/features/auth/AuthContext';

const sections = [
  ['overview', 'Overview'],
  ['profile', 'Profile'],
  ['addresses', 'Saved addresses'],
  ['orders', 'Order history'],
  ['security', 'Security']
];
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : 'Not available';
}

export default function AccountPage({ section }) {
  const activeLabel = sections.find(([key]) => key === section)?.[1] || 'Order details';
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { signOut } = useCustomerAuth();
  const [profile, setProfile] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;
    async function loadAccount() {
      setLoading(true);
      setErrorMessage('');
      try {
        const [profileResult, addressesResult, ordersResult] = await Promise.all([
          apiRequest('/api/customers/me'),
          section === 'addresses' ? apiRequest('/api/customers/addresses') : Promise.resolve({ data: [] }),
          ['overview', 'orders', 'order-detail'].includes(section)
            ? apiRequest('/api/orders?limit=100&offset=0')
            : Promise.resolve({ data: [] })
        ]);
        if (!active) return;
        setProfile(profileResult.data);
        setAddresses(addressesResult.data);
        setOrders(ordersResult.data);
      } catch (error) {
        if (!active) return;
        if (error.status === 401) {
          signOut();
          navigate('/login', { replace: true, state: { returnTo: window.location.pathname } });
          return;
        }
        setErrorMessage(error.message || 'Your account details could not be loaded.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAccount();
    return () => { active = false; };
  }, [navigate, section, signOut]);

  function handleSignOut() {
    signOut();
    navigate('/', { replace: true });
  }

  const selectedOrder = orders.find(order => order.id === orderId);
  const visibleOrders = section === 'overview' ? orders.slice(0, 3) : orders;

  return (
    <div className="page dashboard-page">
      <Seo title="Account" description="Your AtoZTechstore profile and order history." canonicalPath="/account" noindex />
      <header className="dashboard-heading">
        <span className="eyebrow eyebrow-dark">Customer account</span>
        <h1>{activeLabel}</h1>
      </header>
      <div className="dashboard-layout">
        <aside className="dashboard-sidebar" aria-label="Account navigation">
          {sections.map(([key, label]) => (
            <NavLink key={key} to={key === 'overview' ? '/account' : `/account/${key}`} end={key === 'overview'}>{label}</NavLink>
          ))}
          <button type="button" className="text-action" onClick={handleSignOut}>Sign out</button>
        </aside>
        <section className="dashboard-content" aria-live="polite">
          {loading ? <LoadingState label="Loading your account…" /> : errorMessage ? (
            <p className="account-message" role="alert">{errorMessage}</p>
          ) : (
            <>
              {['overview', 'profile'].includes(section) && profile && (
                <section className="account-data-card" aria-labelledby="account-profile-title">
                  <div className="account-data-heading">
                    <div><h2 id="account-profile-title">{profile.full_name || 'AtoZ customer'}</h2><p>Customer since {formatDate(profile.created_at)}</p></div>
                    <Link to="/account/profile">Profile details</Link>
                  </div>
                  <dl className="account-detail-list">
                    <div><dt>Email</dt><dd>{profile.email || 'Not provided'}</dd></div>
                    <div><dt>Phone</dt><dd>{profile.phone || 'Not provided'}</dd></div>
                  </dl>
                </section>
              )}

              {section === 'addresses' && (
                <section className="account-data-card">
                  <h2>Saved addresses</h2>
                  {addresses.length ? addresses.map(address => (
                    <article className="account-address-card" key={address.id}>
                      <strong>{address.recipient_name}{address.is_default ? ' · Default' : ''}</strong>
                      <span>{[address.address_line_1, address.address_line_2, address.locality, address.city, address.region, address.postal_code].filter(Boolean).join(', ')}</span>
                      <span>{address.phone || 'No phone saved'}</span>
                    </article>
                  )) : <p>No saved addresses yet. Delivery details from each order are visible in your order history.</p>}
                </section>
              )}

              {['overview', 'orders', 'order-detail'].includes(section) && (
                <section className="account-data-card">
                  <div className="account-data-heading">
                    <div><h2>{section === 'order-detail' ? 'Order details' : 'Your orders'}</h2><p>Orders placed from this account.</p></div>
                    {section === 'overview' && <Link to="/account/orders">View all</Link>}
                  </div>
                  {section === 'order-detail' ? (
                    selectedOrder ? (
                      <article className="account-order-detail">
                        <strong>{selectedOrder.order_number}</strong>
                        <span>{selectedOrder.status.replaceAll('_', ' ')} · {formatDate(selectedOrder.created_at)}</span>
                        <div className="account-order-lines">{selectedOrder.order_items.map(item => (
                          <div key={item.id}><span>{item.quantity} × {item.product_name_snapshot}{item.variant_name_snapshot ? ` · ${item.variant_name_snapshot}` : ''}</span><strong>{currency.format(Number(item.line_total) || 0)}</strong></div>
                        ))}</div>
                        <p>Total <strong>{currency.format(Number(selectedOrder.grand_total) || 0)}</strong></p>
                      </article>
                    ) : <p>That order could not be found in your account.</p>
                  ) : visibleOrders.length ? visibleOrders.map(order => (
                    <Link className="account-order-row" to={`/account/orders/${order.id}`} key={order.id}>
                      <span><strong>{order.order_number}</strong><small>{formatDate(order.created_at)} · {order.status.replaceAll('_', ' ')}</small></span>
                      <strong>{currency.format(Number(order.grand_total) || 0)}</strong>
                    </Link>
                  )) : <p>You have not placed any orders yet. <Link to="/shop">Browse products</Link></p>}
                </section>
              )}

              {section === 'security' && (
                <section className="account-data-card">
                  <h2>Account security</h2>
                  <p>Your account is protected by AtoZ sign-in. If you need to change your password, sign out and use the password help link on the sign-in page.</p>
                  <button type="button" className="button button-secondary" onClick={handleSignOut}>Sign out</button>
                </section>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight, Boxes, Check, ChevronDown, CircleAlert, Clock3, ExternalLink,
  LayoutDashboard, LogOut, MapPin, MessageCircle, PackageCheck, Phone, RefreshCw, Search, ShieldCheck, ShoppingBag, Users, WalletCards
} from 'lucide-react';
import Seo from '@/components/seo/Seo';
import LoadingState from '@/components/feedback/LoadingState';
import { apiRequest } from '@/lib/api';
import { useCustomerAuth } from '@/features/auth/AuthContext';
import AdminCustomersPanel from './AdminCustomersPanel';

const orderStatuses = [
  ['pending_payment', 'New'],
  ['placed', 'Placed'],
  ['confirmed', 'Confirmed'],
  ['processing', 'Processing'],
  ['shipped', 'Shipped'],
  ['delivered', 'Delivered'],
  ['cancelled', 'Cancelled'],
  ['returned', 'Returned']
];
const paymentStatuses = [
  ['pending', 'Pending'],
  ['paid', 'Paid'],
  ['failed', 'Failed'],
  ['partially_refunded', 'Partially refunded'],
  ['refunded', 'Refunded']
];
const unavailableSections = [
  ['products', 'Products'], ['inventory', 'Inventory'],
  ['coupons', 'Coupons'], ['reviews', 'Reviews'], ['reports', 'Sales reports']
];
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

function labelFor(options, value) {
  return options.find(([key]) => key === value)?.[1] || value;
}

function getCustomer(order) {
  const address = order.shipping_address_snapshot || {};
  return {
    name: address.recipient_name || 'Customer',
    phone: address.phone || '',
    email: order.guest_email || address.email || '',
    address: address.address || ''
  };
}

function getPayment(order) {
  return order.payments?.[order.payments.length - 1] || null;
}

function getPaymentMethodLabel(payment) {
  if (payment?.method === 'cod') return 'Cash On Delivery';
  if (payment?.provider === 'manual_upi_whatsapp') return 'UPI';
  return 'Not specified';
}

function getPaymentPendingLabel(payment) {
  return payment?.method === 'cod' ? 'Cash Due On Delivery' : 'Awaiting Payment';
}

function getPaymentStatusLabel(payment, status) {
  if (status === 'pending') return getPaymentPendingLabel(payment);
  return labelFor(paymentStatuses, status);
}

function getAddressText(address) {
  return address.replace(/\n?Map pin: https:\/\/maps\.google\.com\/\?q=[^\n]*/g, '').trim();
}

function getAddressUrl(address) {
  const pin = address.match(/https:\/\/maps\.google\.com\/\?q=[^\s\n]+/);
  return pin?.[0] || `https://maps.google.com/?q=${encodeURIComponent(getAddressText(address) || address)}`;
}

function waLink(order) {
  const phone = getCustomer(order).phone.replace(/\D/g, '');
  if (!phone) return null;
  const text = `Hello, I’m contacting you about AtoZ order ${order.order_number}.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export default function AdminPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut: clearCustomerSession } = useCustomerAuth();
  const [admin, setAdmin] = useState(null);
  const [accessLoading, setAccessLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState({ total: 0, awaitingPayment: 0, paid: 0 });
  const [totalForFilter, setTotalForFilter] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [savingOrderId, setSavingOrderId] = useState('');
  const [feedback, setFeedback] = useState('');
  const section = location.pathname.split('/').filter(Boolean)[1] || 'overview';

  useEffect(() => {
    let active = true;
    apiRequest('/api/admin/me')
      .then(result => {
        if (active) setAdmin(result.data);
      })
      .catch(error => {
        if (!active) return;
        if (error.status === 401 || error.status === 403) {
          clearCustomerSession();
          navigate('/admin/login', { replace: true });
          return;
        }
        setErrorMessage(error.message || 'Administrator access could not be verified.');
      })
      .finally(() => {
        if (active) setAccessLoading(false);
      });

    return () => { active = false; };
  }, [clearCustomerSession, navigate]);

  const loadOrders = useCallback(async ({ offset = 0, append = false, quiet = false } = {}) => {
    if (quiet) setRefreshing(true);
    else setLoading(true);
    setErrorMessage('');

    try {
      const params = new URLSearchParams({ limit: '50', offset: String(offset) });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const result = await apiRequest(`/api/admin/orders?${params.toString()}`);
      setOrders(current => append ? [...current, ...result.data] : result.data);
      setTotalForFilter(result.meta.total);
      setSummary(result.meta.summary);
      setDrafts(current => {
        const next = append ? { ...current } : {};
        for (const order of result.data) {
          next[order.id] = { status: order.status, paymentStatus: order.payment_status };
        }
        return next;
      });
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        clearCustomerSession();
        navigate('/admin/login', { replace: true });
      } else {
        setErrorMessage(error.message || 'Orders could not be loaded.');
      }
    } finally {
      if (quiet) setRefreshing(false);
      else setLoading(false);
    }
  }, [clearCustomerSession, navigate, statusFilter]);

  useEffect(() => {
    if (!admin || section === 'customers') return undefined;
    loadOrders();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') loadOrders({ quiet: true });
    }, 8000);
    return () => window.clearInterval(timer);
  }, [admin, loadOrders, section]);

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return orders;
    return orders.filter(order => {
      const customer = getCustomer(order);
      return [
        order.order_number, customer.name, customer.phone, customer.email,
        ...order.order_items.map(item => item.product_name_snapshot)
      ].some(value => String(value || '').toLowerCase().includes(query));
    });
  }, [orders, search]);

  async function saveOrder(order, nextDraft) {
    const draft = nextDraft || drafts[order.id] || { status: order.status, paymentStatus: order.payment_status };
    if (draft.status === order.status && draft.paymentStatus === order.payment_status) return;
    setDrafts(current => ({ ...current, [order.id]: draft }));
    setSavingOrderId(order.id);
    setFeedback('');

    try {
      await apiRequest(`/api/admin/orders/${order.id}`, {
        method: 'PATCH',
        body: JSON.stringify(draft)
      });
      setFeedback(`${order.order_number} was updated.`);
      await loadOrders({ quiet: true });
    } catch (error) {
      setDrafts(current => ({
        ...current,
        [order.id]: { status: order.status, paymentStatus: order.payment_status }
      }));
      setErrorMessage(error.message || 'The order could not be updated.');
    } finally {
      setSavingOrderId('');
    }
  }

  function signOut() {
    clearCustomerSession();
    navigate('/admin/login', { replace: true });
  }

  if (accessLoading) {
    return <main className="admin-page"><LoadingState label="Checking administrator access..." /></main>;
  }

  if (!admin) {
    return (
      <main className="admin-page admin-access-error">
        <section>
          <span><CircleAlert size={22} aria-hidden="true" /></span>
          <h1>Administrator access is unavailable.</h1>
          <p>{errorMessage || 'AtoZ could not verify this administrator session.'}</p>
          <div><button type="button" onClick={() => window.location.reload()}>Try again</button><Link to="/admin/login">Admin sign in</Link></div>
        </section>
      </main>
    );
  }

  return (
    <div className="admin-page">
      <Seo title="Store orders" description="Protected AtoZTechstore order operations." canonicalPath="/admin/orders" noindex />
      <header className="admin-topbar">
        <Link className="admin-brand" to="/admin/orders" aria-label="AtoZTechstore admin home">
          <img src="/images/brand/atoztechstore-logo.svg" alt="" />
          <span>AtoZTechstore<small>STORE OPERATIONS</small></span>
        </Link>
        <div className="admin-topbar-actions">
          <span className="admin-role"><ShieldCheck size={15} aria-hidden="true" /> {admin?.role?.replace('_', ' ') || 'Admin'}</span>
          <Link className="admin-store-link" to="/" target="_blank" rel="noreferrer">View storefront <ExternalLink size={15} aria-hidden="true" /></Link>
          <button type="button" className="admin-signout" onClick={signOut}><LogOut size={15} aria-hidden="true" /> Sign out</button>
        </div>
      </header>

      <div className="admin-workspace">
        <aside className="admin-sidebar" aria-label="Admin navigation">
          <span className="admin-sidebar-label">WORKSPACE</span>
          <NavLink to="/admin/overview" className={section === 'overview' ? 'active' : ''}><LayoutDashboard size={17} aria-hidden="true" /> Overview</NavLink>
          <NavLink to="/admin/orders" className={section === 'orders' ? 'active' : ''}><ShoppingBag size={17} aria-hidden="true" /> Orders</NavLink>
          <NavLink to="/admin/customers" className={section === 'customers' ? 'active' : ''}><Users size={17} aria-hidden="true" /> Customers</NavLink>
          <span className="admin-sidebar-label admin-sidebar-coming-label">COMING NEXT</span>
          {unavailableSections.map(([key, label]) => (
            <span className="admin-sidebar-disabled" aria-disabled="true" key={key}><Boxes size={16} aria-hidden="true" />{label}<small>Next</small></span>
          ))}
          <div className="admin-sidebar-note"><ShieldCheck size={17} aria-hidden="true" /><span>Protected by AtoZ administrator roles.</span></div>
        </aside>

        <main className="admin-main">
          <div className="admin-page-heading">
            <div><span className="admin-eyebrow">STORE OPERATIONS</span><h1>{section === 'overview' ? 'A clear view of every order.' : section === 'customers' ? 'Customer accounts' : 'Orders'}</h1><p>{section === 'customers' ? 'Registered customer contact details for store operations.' : 'Review incoming requests and keep each order moving.'}</p></div>
            {section !== 'customers' && <div className="admin-live-state"><span className="admin-live-dot" /> Refreshes every 8 seconds</div>}
          </div>

          {errorMessage && (
            <div className="admin-alert" role="alert"><CircleAlert size={18} aria-hidden="true" /><span>{errorMessage}</span></div>
          )}
          {feedback && <p className="admin-feedback" role="status"><Check size={16} aria-hidden="true" />{feedback}</p>}

          {section === 'customers' ? <AdminCustomersPanel /> : <>
          <section className="admin-stat-grid" aria-label="Order summary">
            <article className="admin-stat-card"><span className="admin-stat-icon"><ShoppingBag size={18} aria-hidden="true" /></span><span>All orders</span><strong>{summary.total}</strong><small>Across the store</small></article>
            <article className="admin-stat-card"><span className="admin-stat-icon is-warm"><Clock3 size={18} aria-hidden="true" /></span><span>Awaiting confirmation</span><strong>{summary.awaitingPayment}</strong><small>Needs a store response</small></article>
            <article className="admin-stat-card"><span className="admin-stat-icon is-calm"><PackageCheck size={18} aria-hidden="true" /></span><span>Paid</span><strong>{summary.paid}</strong><small>Payment marked received</small></article>
          </section>

          <section className="admin-orders-panel" aria-labelledby="admin-orders-title">
            <div className="admin-orders-heading">
              <div><h2 id="admin-orders-title">Recent orders</h2><p>{totalForFilter} {statusFilter === 'all' ? 'orders' : `${labelFor(orderStatuses, statusFilter).toLowerCase()} orders`}</p></div>
              <button type="button" className="admin-refresh-button" onClick={() => loadOrders()} disabled={loading || refreshing}>
                <RefreshCw size={16} className={refreshing ? 'is-spinning' : ''} aria-hidden="true" /> Refresh
              </button>
            </div>
            <div className="admin-order-tools">
              <label className="admin-search"><Search size={16} aria-hidden="true" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search order, customer, or product" aria-label="Search orders" /></label>
              <label className="admin-filter"><span>Status</span><select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option value="all">All statuses</option>{orderStatuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select><ChevronDown size={14} aria-hidden="true" /></label>
            </div>

            {loading ? (
              <LoadingState label="Loading recent orders..." />
            ) : visibleOrders.length ? (
              <div className="admin-order-list">
                {visibleOrders.map(order => {
                  const customer = getCustomer(order);
                  const payment = getPayment(order);
                  const draft = drafts[order.id] || { status: order.status, paymentStatus: order.payment_status };
                  const hasPendingPrice = order.order_items.some(item => item.variant_attributes_snapshot?.pricePendingConfirmation);
                  const contactLink = waLink(order);
                  return (
                    <article className="admin-order-card" key={order.id}>
                      <div className="admin-order-card-head">
                        <div><span className="admin-order-number">ORDER #{order.order_number}</span><h3>{customer.name}</h3><time dateTime={order.created_at}>{new Date(order.created_at).toLocaleString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' })}</time></div>
                        <div className="admin-order-head-end"><strong>{currency.format(Number(order.grand_total) || 0)}</strong></div>
                      </div>

                      <div className="admin-order-contact-links">
                        {customer.phone && <a href={`tel:${customer.phone}`}><Phone size={14} aria-hidden="true" />{customer.phone}</a>}
                        {customer.address && <a href={getAddressUrl(customer.address)} target="_blank" rel="noreferrer"><MapPin size={14} aria-hidden="true" />Open Delivery Address</a>}
                      </div>

                      <div className="admin-order-payment-line"><WalletCards size={15} aria-hidden="true" /><span>Payment: <strong>{getPaymentMethodLabel(payment)}</strong>{order.payment_status === 'pending' && payment?.method === 'cod' ? ` - ${getPaymentPendingLabel(payment)}` : ''}</span></div>
                      {customer.address && <p className="admin-order-address-text">{getAddressText(customer.address) || 'Pinned delivery location'}</p>}

                      <div className="admin-order-items">
                        {order.order_items.map(item => (
                          <div className="admin-order-item-line" key={item.id}>
                            <span>{item.quantity} x {item.product_name_snapshot}{item.variant_name_snapshot ? ` - ${item.variant_name_snapshot}` : ""}</span>
                            <strong>{item.variant_attributes_snapshot?.pricePendingConfirmation ? 'Price to confirm' : currency.format(Number(item.line_total) || 0)}</strong>
                          </div>
                        ))}
                        {hasPendingPrice && <small className="admin-price-note">Confirm the final product price with the customer before payment.</small>}
                      </div>

                      <div className="admin-order-controls admin-order-controls-visible">
                        <div className="admin-order-edit">
                          <label>Order Status
                            <select value={draft.status} disabled={savingOrderId === order.id} onChange={event => saveOrder(order, { ...draft, status: event.target.value })}>
                              {orderStatuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                            </select>
                          </label>
                          <label>Payment
                            <select value={draft.paymentStatus} disabled={savingOrderId === order.id} onChange={event => saveOrder(order, { ...draft, paymentStatus: event.target.value })}>
                              {paymentStatuses.map(([value]) => <option value={value} key={value}>{getPaymentStatusLabel(payment, value)}</option>)}
                            </select>
                          </label>
                          {savingOrderId === order.id && <span className="admin-order-saving" role="status">Saving...</span>}
                        </div>
                      </div>
                      {contactLink && <a className="admin-whatsapp-link" href={contactLink} target="_blank" rel="noreferrer"><MessageCircle size={14} aria-hidden="true" /> Message on WhatsApp <ArrowUpRight size={13} aria-hidden="true" /></a>}
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="admin-orders-empty"><span><ShoppingBag size={20} aria-hidden="true" /></span><h3>{search ? 'No matching orders' : 'No orders yet'}</h3><p>{search ? 'Try another search or clear the search box.' : 'Customer orders saved before WhatsApp handoff will appear here.'}</p></div>
            )}

            {!loading && orders.length < totalForFilter && (
              <button className="admin-load-more" type="button" onClick={() => loadOrders({ offset: orders.length, append: true })}>Load more orders</button>
            )}
          </section>
          <p className="admin-footnote">UPI instructions are shared manually in WhatsApp. Mark payments as received only after you verify them.</p>
          </>}
        </main>
      </div>
    </div>
  );
}

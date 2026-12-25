import { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, CreditCard, MapPin, MessageCircle, PackageCheck, Truck } from 'lucide-react';
import Seo from '@/components/seo/Seo';
import { useCart } from '@/features/cart/CartContext';
import { allProducts } from '@/features/catalogue/products';
import { apiRequest } from '@/lib/api';
import AddressMapPicker from '@/components/checkout/AddressMapPicker';

const whatsappNumber = '917498088314';
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

function getDisplayAmount(product) {
  const amount = Number(product.displayPrice?.replace(/[^\d]/g, '') || 0);
  return Number.isFinite(amount) ? amount : 0;
}

function makeWhatsAppUrl(order, customer, items, paymentMethod) {
  const itemLines = items.map(({ product, variant, quantity }) => {
    const pending = getDisplayAmount(product) === 0;
    const price = pending ? 'price to confirm' : currency.format(getDisplayAmount(product) * quantity);
    return `- ${quantity} x ${product.name}${variant ? ` (${variant.name})` : ''} - ${price}`;
  });
  const total = Number(order.grandTotal) || 0;
  const message = [
    `Hello AtoZTechstore, I have placed order ${order.orderNumber}.`,
    '',
    ...itemLines,
    '',
    `Order total: ${currency.format(total)}${items.some(item => getDisplayAmount(item.product) === 0) ? ' (final amount needs confirmation)' : ''}`,
    `Preferred payment: ${paymentMethod === 'cod' ? 'Cash on delivery' : 'UPI; please share payment instructions here'}`,
    `Name: ${customer.fullName}`,
    `Phone: ${customer.phone}`,
    `Delivery address: ${customer.address}`,
    customer.email ? `Email: ${customer.email}` : '',
    customer.customerNote ? `Note: ${customer.customerNote}` : ''
  ].filter(Boolean);

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message.join('\n'))}`;
}

export default function CheckoutPage() {
  const { items, clearCart } = useCart();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    customerNote: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [mapPin, setMapPin] = useState(null);

  const resolvedItems = useMemo(() => items.map(item => {
    const product = allProducts.find(candidate => candidate.id === item.productId);
    const variant = product?.variants.find(candidate => candidate.id === item.variantId);
    return { ...item, product, variant };
  }).filter(item => item.product), [items]);

  if (!items.length && !placedOrder) return <Navigate to="/cart" replace />;
  if (!resolvedItems.length && !placedOrder) return <Navigate to="/cart" replace />;

  const subtotal = resolvedItems.reduce((sum, item) => sum + getDisplayAmount(item.product) * item.quantity, 0);
  const hasPendingPrice = resolvedItems.some(item => getDisplayAmount(item.product) === 0);

  function updateField(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitOrder(event) {
    event.preventDefault();
    const whatsappTab = window.open('about:blank', '_blank');
    setSubmitting(true);
    setErrorMessage('');

    try {
      const request = {
        customer: {
          fullName: form.fullName,
          email: form.email.trim(),
          phone: form.phone,
          address: form.address
        },
        items: items.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
        paymentMethod,
        customerNote: form.customerNote.trim()
      };
      const result = await apiRequest('/api/checkout/orders', {
        method: 'POST',
        body: JSON.stringify(request)
      });

      const whatsappUrl = makeWhatsAppUrl(result.data, { ...form }, resolvedItems, paymentMethod);
      setPlacedOrder({
        ...result.data,
        whatsappUrl,
        hasPendingPrice
      });
      clearCart();
      if (whatsappTab) whatsappTab.location.replace(whatsappUrl);
      else window.location.assign(whatsappUrl);
    } catch (error) {
      whatsappTab?.close();
      setErrorMessage(error.message || 'We could not save your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page wa-checkout-page">
      <Seo title="Checkout" description="Review your AtoZTechstore order and choose a payment preference." canonicalPath="/checkout" noindex />
      {placedOrder ? (
        <section className="wa-checkout-success" aria-labelledby="checkout-success-title">
          <div className="wa-checkout-success-icon"><CheckCircle2 size={30} aria-hidden="true" /></div>
          <span className="eyebrow eyebrow-dark">Order saved</span>
          <h1 id="checkout-success-title">One quick WhatsApp step.</h1>
          <p>Your order <strong>{placedOrder.orderNumber}</strong> is saved. WhatsApp is open so you can confirm availability, delivery, and payment details with AtoZ.</p>
          {placedOrder.hasPendingPrice && <p className="wa-checkout-price-note">At least one product is currently shown with an unconfirmed price. AtoZ will confirm its final amount in WhatsApp before payment.</p>}
          <div className="wa-checkout-success-total">
            <span>Current order total</span>
            <strong>{currency.format(Number(placedOrder.grandTotal) || 0)}</strong>
          </div>
          <a className="button button-primary wa-checkout-whatsapp" href={placedOrder.whatsappUrl} target="_blank" rel="noreferrer">
            <MessageCircle size={18} aria-hidden="true" /> Continue in WhatsApp <ArrowRight size={17} aria-hidden="true" />
          </a>
          <Link className="wa-checkout-back-link" to="/shop">Continue browsing</Link>
        </section>
      ) : (
        <>
          <header className="page-heading wa-checkout-heading">
            <Link className="wa-checkout-back-link" to="/cart"><ArrowLeft size={16} aria-hidden="true" /> Back to cart</Link>
            <span className="eyebrow eyebrow-dark">Your order, your way</span>
            <h1>Almost yours.</h1>
            <p>Share delivery details, choose how you plan to pay, then confirm the order with us on WhatsApp.</p>
          </header>
          <form className="wa-checkout-layout" onSubmit={submitOrder}>
            <div className="wa-checkout-main">
              <section className="wa-checkout-panel" aria-labelledby="checkout-contact-title">
                <div className="wa-checkout-section-heading">
                  <span><MapPin size={19} aria-hidden="true" /></span>
                  <div><h2 id="checkout-contact-title">Delivery details</h2><p>We'll use these details for this order.</p></div>
                </div>
                <div className="wa-checkout-fields">
                  <label>Full name
                    <input name="fullName" autoComplete="name" maxLength="120" value={form.fullName} onChange={updateField} required />
                  </label>
                  <label>Phone number
                    <input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength="16" placeholder="+91 74980 88314" value={form.phone} onChange={updateField} required />
                  </label>
                  <label className="wa-checkout-field-wide">Email address
                    <input name="email" type="email" autoComplete="email" maxLength="254" value={form.email} onChange={updateField} required />
                  </label>
                  <label className="wa-checkout-field-wide">Delivery address
                    <textarea name="address" autoComplete="street-address" rows="3" maxLength="800" value={form.address} onChange={updateField} required />
                  </label>
                  <div className="wa-checkout-field-wide wa-checkout-map-control">
                    <button className="wa-checkout-map-toggle" type="button" aria-expanded={mapOpen} onClick={() => setMapOpen(open => !open)}>
                      <MapPin size={16} aria-hidden="true" /> {mapOpen ? 'Close map' : 'Add address through map'}
                    </button>
                    {mapOpen && <AddressMapPicker
                      initialPosition={mapPin}
                      onSelect={({ lat, lng }) => {
                        const coordinateLink = `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
                        const withoutOldPin = form.address.replace(/\n?Map pin: https:\/\/maps\.google\.com\/\?q=[^\n]*/g, '').trim();
                        setForm(current => ({ ...current, address: `${withoutOldPin}${withoutOldPin ? '\n' : ''}Map pin: ${coordinateLink}` }));
                        setMapPin({ lat, lng });
                      }}
                    />}
                  </div>
                  <label className="wa-checkout-field-wide">Order note
                    <textarea name="customerNote" rows="2" maxLength="500" value={form.customerNote} onChange={updateField} required />
                  </label>
                </div>
              </section>

              <fieldset className="wa-checkout-panel wa-payment-panel">
                <legend className="wa-checkout-section-heading">
                  <span><CreditCard size={19} aria-hidden="true" /></span>
                  <span><strong>Payment preference</strong><small>Payment instructions are confirmed in WhatsApp.</small></span>
                </legend>
                <div className="wa-payment-options">
                  <label className={`wa-payment-option${paymentMethod === 'cod' ? ' is-selected' : ''}`}>
                    <input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                    <span className="wa-payment-option-icon"><Truck size={19} aria-hidden="true" /></span>
                    <span><strong>Cash on delivery</strong><small>Pay in cash when your order arrives.</small></span>
                    <span className="wa-payment-radio" aria-hidden="true" />
                  </label>
                  <label className={`wa-payment-option${paymentMethod === 'upi' ? ' is-selected' : ''}`}>
                    <input type="radio" name="paymentMethod" value="upi" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} />
                    <span className="wa-payment-option-icon"><MessageCircle size={19} aria-hidden="true" /></span>
                    <span><strong>UPI</strong><small>We will share payment instructions in WhatsApp.</small></span>
                    <span className="wa-payment-radio" aria-hidden="true" />
                  </label>






                </div>
              </fieldset>
            </div>

            <aside className="wa-checkout-summary">
              <div className="wa-checkout-summary-heading"><span><PackageCheck size={18} aria-hidden="true" /></span><div><h2>Your order</h2><p>{items.reduce((sum, item) => sum + item.quantity, 0)} items</p></div></div>
              <div className="wa-checkout-items">
                {resolvedItems.map(item => {
                  const amount = getDisplayAmount(item.product);
                  return (
                    <article className="wa-checkout-item" key={`${item.productId}-${item.variantId}`}>
                      <img src={item.product.images[0].src} alt="" loading="lazy" />
                      <div><strong>{item.product.name}</strong><small>{item.quantity} x {item.variant?.name || 'Standard'}</small></div>
                      <span>{amount ? currency.format(amount * item.quantity) : 'Confirm'}</span>
                    </article>
                  );
                })}
              </div>
              <div className="wa-checkout-total"><span>Current subtotal</span><strong>{currency.format(subtotal)}</strong></div>
              {errorMessage && <p className="wa-checkout-error" role="alert">{errorMessage}</p>}
              <button type="submit" className="button button-primary wa-checkout-submit" disabled={submitting || resolvedItems.length !== items.length}>
                {submitting ? 'Saving your order...' : 'Save order and continue'}
                {!submitting && <ArrowRight size={17} aria-hidden="true" />}
              </button>
              <p className="wa-checkout-privacy">Your order is saved securely before WhatsApp opens. Confirm COD or UPI details directly with AtoZ.</p>
            </aside>
          </form>
        </>
      )}
    </div>
  );
}

import { Navigate } from 'react-router-dom';
import HomePage from '@/pages/HomePage';
import CataloguePage from '@/pages/CataloguePage';
import ProductPage from '@/pages/ProductPage';
import CartPage from '@/pages/CartPage';
import CheckoutPage from '@/pages/CheckoutPage';
import AuthPage from '@/pages/AuthPage';
import AccountPage from '@/pages/AccountPage';
import AdminPage from '@/pages/AdminPage';
import StaticPage from '@/pages/StaticPage';
import WishlistPage from '@/pages/WishlistPage';

export const routes = [
  { path: '/', element: <HomePage /> },
  { path: '/shop', element: <CataloguePage /> },
  { path: '/categories', element: <CataloguePage /> },
  { path: '/categories/:slug', element: <CataloguePage /> },
  { path: '/products/:slug', element: <ProductPage /> },
  { path: '/search', element: <CataloguePage /> },
  { path: '/wishlist', element: <WishlistPage /> },
  { path: '/cart', element: <CartPage /> },
  { path: '/checkout', element: <CheckoutPage /> },
  { path: '/login', element: <AuthPage mode="login" /> },
  { path: '/signup', element: <AuthPage mode="signup" /> },
  { path: '/password-reset', element: <AuthPage mode="reset" /> },
  { path: '/account', element: <AccountPage section="overview" /> },
  { path: '/account/profile', element: <AccountPage section="profile" /> },
  { path: '/account/addresses', element: <AccountPage section="addresses" /> },
  { path: '/account/orders', element: <AccountPage section="orders" /> },
  { path: '/account/orders/:orderId', element: <AccountPage section="order-detail" /> },
  { path: '/account/security', element: <AccountPage section="security" /> },
  { path: '/admin', element: <Navigate to="/admin/overview" replace /> },
  { path: '/admin/login', element: <AuthPage mode="admin" /> },
  { path: '/admin/*', element: <AdminPage /> },
  { path: '/about', element: <StaticPage title="About AtoZTechstore" message="Brand and manufacturer information will be published when approved business details are supplied." /> },
  { path: '/contact', element: <StaticPage title="Contact" message="The customer enquiry experience will be connected in a later implementation phase." /> },
  { path: '*', element: <StaticPage title="Page not found" message="The page you requested does not exist." notFound /> }
];

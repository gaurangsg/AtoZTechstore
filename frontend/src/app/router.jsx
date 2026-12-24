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
import RequireCustomer from '@/features/auth/RequireCustomer';

export const routes = [
  { path: '/', element: <HomePage /> },
  { path: '/shop', element: <CataloguePage /> },
  { path: '/categories', element: <CataloguePage /> },
  { path: '/categories/:slug', element: <CataloguePage /> },
  { path: '/products/:slug', element: <ProductPage /> },
  { path: '/search', element: <CataloguePage /> },
  { path: '/wishlist', element: <RequireCustomer><WishlistPage /></RequireCustomer> },
  { path: '/cart', element: <RequireCustomer><CartPage /></RequireCustomer> },
  { path: '/checkout', element: <RequireCustomer><CheckoutPage /></RequireCustomer> },
  { path: '/login', element: <AuthPage mode="login" /> },
  { path: '/signup', element: <AuthPage mode="signup" /> },
  { path: '/password-reset', element: <AuthPage mode="reset" /> },
  { path: '/account', element: <RequireCustomer><AccountPage section="overview" /></RequireCustomer> },
  { path: '/account/profile', element: <RequireCustomer><AccountPage section="profile" /></RequireCustomer> },
  { path: '/account/addresses', element: <RequireCustomer><AccountPage section="addresses" /></RequireCustomer> },
  { path: '/account/orders', element: <RequireCustomer><AccountPage section="orders" /></RequireCustomer> },
  { path: '/account/orders/:orderId', element: <RequireCustomer><AccountPage section="order-detail" /></RequireCustomer> },
  { path: '/account/security', element: <RequireCustomer><AccountPage section="security" /></RequireCustomer> },
  { path: '/admin', element: <Navigate to="/admin/overview" replace /> },
  { path: '/admin/login', element: <AuthPage mode="admin" /> },
  { path: '/admin/*', element: <AdminPage /> },
  { path: '/about', element: <StaticPage title="About AtoZTechstore" message="Brand and manufacturer information will be published when approved business details are supplied." /> },
  { path: '/contact', element: <StaticPage title="Contact" message="The customer enquiry experience will be connected in a later implementation phase." /> },
  { path: '*', element: <StaticPage title="Page not found" message="The page you requested does not exist." notFound /> }
];

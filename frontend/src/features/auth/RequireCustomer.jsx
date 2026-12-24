import { Navigate, useLocation } from 'react-router-dom';
import LoadingState from '@/components/feedback/LoadingState';
import { useCustomerAuth } from './AuthContext';

export default function RequireCustomer({ children }) {
  const { user, status, error, refreshUser } = useCustomerAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <div className="page"><LoadingState label="Checking your sign-in…" /></div>;
  }

  if (status === 'error') {
    return (
      <div className="page page-narrow">
        <section className="account-auth-error" role="alert">
          <h1>We couldn’t verify your sign-in.</h1>
          <p>{error}</p>
          <button type="button" className="button button-primary" onClick={() => refreshUser().catch(() => {})}>Try again</button>
        </section>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ returnTo: `${location.pathname}${location.search}${location.hash}` }}
      />
    );
  }

  return children;
}

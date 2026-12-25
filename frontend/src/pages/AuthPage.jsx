import Seo from '@/components/seo/Seo';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { apiRequest, clearAuthSession } from '@/lib/api';
import { safeReturnPath, useCustomerAuth } from '@/features/auth/AuthContext';

const copy = {
  login: ['Sign in', 'Sign in to your AtoZ account.', '/signup', 'Create an account'],
  signup: ['Create account', 'Create an AtoZ account to manage your customer profile. Confirm your email once; future sign-ins use your email and password.', '/login', 'Already have an account? Sign in'],
  reset: ['Reset password', 'Recover access to your AtoZ account securely by email.', '/login', 'Return to sign in'],
  admin: ['Admin sign in', 'Sign in with an AtoZ administrator account to manage store orders.', '/', 'Back to AtoZTechstore']
};

export default function AuthPage({ mode }) {
  const [title, message, linkTo, linkLabel] = copy[mode];
  const isCustomerAuthPage = mode === 'login' || mode === 'signup';
  const isSplitAuthPage = isCustomerAuthPage || mode === 'admin';
  const navigate = useNavigate();
  const location = useLocation();
  const { status, authenticate, signOut } = useCustomerAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveryToken, setRecoveryToken] = useState(() => {
    const parameters = new URLSearchParams(window.location.hash.slice(1));
    return parameters.get('type') === 'recovery' ? parameters.get('access_token') || '' : '';
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isCustomerAuthPage && status === 'authenticated') {
      navigate(safeReturnPath(location.state?.returnTo), { replace: true });
    }
  }, [isCustomerAuthPage, location.state?.returnTo, navigate, status]);

  useEffect(() => {
    if (mode === 'reset' && window.location.hash) {
      window.history.replaceState(null, document.title, `${window.location.pathname}${window.location.search}`);
    }
  }, [mode]);

  async function submitAuthForm(event) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setSubmitting(true);

    try {
      const isRegistration = mode === 'signup';
      const result = await apiRequest(`/api/auth/${isRegistration ? 'register' : 'login'}`, {
        method: 'POST',
        body: JSON.stringify(isRegistration ? { fullName, email, password } : { email, password })
      });

      if (result.data.session) {
        await authenticate(result.data.session);
      }

      if (mode === 'admin') {
        try {
          await apiRequest('/api/admin/me');
        } catch (error) {
          if (error.status === 403) {
            signOut();
            throw new Error('This AtoZ account does not have administrator access.');
          }
          if (error.status === 401) signOut();
          throw error;
        }
        navigate('/admin/orders', { replace: true });
        return;
      }

      if (result.data.confirmationRequired) {
        setSuccessMessage('Check your email to confirm your new account, then sign in to continue.');
        return;
      }

      navigate(safeReturnPath(location.state?.returnTo), { replace: true });
    } catch (error) {
      setErrorMessage(error.message || 'The request could not be completed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function submitPasswordReset(event) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (recoveryToken && password !== confirmPassword) {
      setErrorMessage('The passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      if (recoveryToken) {
        await apiRequest('/api/auth/password-reset/confirm', {
          method: 'POST',
          headers: { Authorization: `Bearer ${recoveryToken}` },
          body: JSON.stringify({ password })
        });
        clearAuthSession();
        setRecoveryToken('');
        setPassword('');
        setConfirmPassword('');
        setSuccessMessage('Your password was updated. Sign in with your new password.');
      } else {
        await apiRequest('/api/auth/password-reset', {
          method: 'POST',
          body: JSON.stringify({ email })
        });
        setSuccessMessage('If an account exists for that email, a password reset link will be sent.');
      }
    } catch (error) {
      setErrorMessage(error.message || 'Password reset could not be completed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={`page auth-page${isSplitAuthPage ? ' customer-auth-page' : ''}${mode === 'admin' ? ' admin-auth-page' : ''}`}>
      <Seo title={title} description={message} canonicalPath={mode === 'admin' ? '/admin/login' : `/${mode === 'reset' ? 'password-reset' : mode}`} noindex />
      <div className={`customer-auth-layout${mode === 'admin' ? ' admin-auth-layout' : ''}`}>
        {isSplitAuthPage && (
          <aside className="customer-auth-visual">
            <Link className="customer-auth-brand" to="/" aria-label="AtoZTechstore home">
              <img src="/images/brand/atoztechstore-logo.svg" alt="" />
              <span>AtoZTechstore</span>
            </Link>
            <img
              className="customer-auth-product"
              src="/images/products/v4-2-pro/v42-pro-mat-main.jpg"
              alt="AtoZTechstore EMS foot massager mat"
              loading="eager"
              decoding="async"
            />
            <div className="customer-auth-story">
              <span className="customer-auth-kicker">{mode === 'admin' ? 'AtoZ store operations' : 'EMS wellbeing essentials'}</span>
              <h2>{mode === 'admin' ? <>Every order,<br />clearly<br /><span>handled.</span></> : <>Good tech.<br />Better<br /><span>everyday.</span></>}</h2>
              <p>{mode === 'admin' ? 'A focused workspace for reviewing orders and keeping fulfilment moving.' : 'Thoughtful technology for the moments that make a day yours.'}</p>
            </div>
            <div className="customer-auth-product-caption">
              <span>{mode === 'admin' ? 'PRIVATE ADMIN WORKSPACE' : 'Made for everyday comfort'}</span>
              <strong>{mode === 'admin' ? 'AtoZTechstore operations' : 'EMS Foot Massager'}</strong>
            </div>
          </aside>
        )}
        <div className={`auth-card${isSplitAuthPage ? ' customer-auth-card' : ''}`}>
          <span className="eyebrow eyebrow-dark">
            {mode === 'admin' ? 'Protected admin access' : isCustomerAuthPage ? (mode === 'login' ? 'Welcome back' : 'Join AtoZ') : 'AtoZ account'}
          </span>
          <h1>{title}</h1>
          <p>{message}</p>
          {(mode === 'login' || mode === 'signup' || mode === 'admin') && (
            <form className="auth-form" onSubmit={submitAuthForm}>
              {mode === 'signup' && (
                <label>
                  Full name
                  <input
                    type="text"
                    autoComplete="name"
                    maxLength={120}
                    required
                    value={fullName}
                    onChange={event => setFullName(event.target.value)}
                  />
                </label>
              )}
              <label>
                Email address
                <input
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  minLength={mode === 'signup' ? 8 : 1}
                  maxLength={128}
                  required
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                />
              </label>
              {errorMessage && <p className="auth-form-error" role="alert">{errorMessage}</p>}
              {successMessage && <p className="auth-form-success" role="status">{successMessage}</p>}
              <button type="submit" className="button button-primary button-full" disabled={submitting}>
                {submitting ? 'Please wait...' : mode === 'admin' ? 'Open orders dashboard' : title}
              </button>
              {(mode === 'login' || mode === 'admin') && <Link className="text-link" to="/password-reset">Forgot password?</Link>}
            </form>
          )}
          {mode === 'reset' && (
            <form className="auth-form" onSubmit={submitPasswordReset}>
              {!recoveryToken ? (
                <label>
                  Email address
                  <input type="email" autoComplete="email" maxLength={254} required value={email} onChange={event => setEmail(event.target.value)} />
                </label>
              ) : <>
                <label>
                  New password
                  <input type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={event => setPassword(event.target.value)} />
                </label>
                <label>
                  Confirm new password
                  <input type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} />
                </label>
              </>}
              {errorMessage && <p className="auth-form-error" role="alert">{errorMessage}</p>}
              {successMessage && <p className="auth-form-success" role="status">{successMessage}</p>}
              <button type="submit" className="button button-primary button-full" disabled={submitting}>
                {submitting ? 'Please wait...' : recoveryToken ? 'Update password' : 'Send reset link'}
              </button>
            </form>
          )}
          {isCustomerAuthPage ? (
            <p className="customer-auth-switch">
              <span>{mode === 'login' ? 'Don’t have an account?' : 'Already have an account?'}</span>
              <Link to={linkTo} state={{ returnTo: location.state?.returnTo }}>{mode === 'login' ? 'Sign up' : 'Sign in'}</Link>
            </p>
          ) : mode === 'admin' ? (
            <p className="customer-auth-switch"><Link to="/">Back to the customer storefront</Link></p>
          ) : (
            <Link className="text-link" to={linkTo}>{linkLabel}</Link>
          )}
        </div>
      </div>
    </div>
  );
}

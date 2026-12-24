import { NavLink } from 'react-router-dom';
import Seo from '@/components/seo/Seo';
import EmptyState from '@/components/feedback/EmptyState';
import { Link } from 'react-router-dom';

const sections = [
  ['overview', 'Overview'],
  ['profile', 'Profile'],
  ['addresses', 'Saved addresses'],
  ['orders', 'Order history'],
  ['security', 'Security']
];

export default function AccountPage({ section }) {
  const activeLabel = sections.find(([key]) => key === section)?.[1] || 'Order details';
  return (
    <div className="page dashboard-page">
      <Seo title="Account" description="AtoZTechstore customer account dashboard." canonicalPath="/account" noindex />
      <header className="dashboard-heading"><span className="eyebrow eyebrow-dark">Customer account</span><h1>{activeLabel}</h1></header>
      <div className="dashboard-layout">
        <aside className="dashboard-sidebar" aria-label="Account navigation">
          {sections.map(([key, label]) => (
            <NavLink key={key} to={key === 'overview' ? '/account' : `/account/${key}`} end={key === 'overview'}>{label}</NavLink>
          ))}
        </aside>
        <section className="dashboard-content">
          <EmptyState
            title={`${activeLabel} is awaiting integration`}
            message="Supabase authentication and customer data have not been connected. This route is reserved for the approved later implementation phase."
            action={<Link className="button button-primary" to="/login">Go to sign in</Link>}
          />
        </section>
      </div>
    </div>
  );
}

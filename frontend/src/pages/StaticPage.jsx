import { Link } from 'react-router-dom';
import Seo from '@/components/seo/Seo';

export default function StaticPage({ title, message, notFound = false }) {
  return (
    <div className="page page-narrow static-page">
      <Seo title={title} description={message} noindex={notFound} />
      <span className="eyebrow eyebrow-dark">{notFound ? '404' : 'AtoZTechstore'}</span>
      <h1>{title}</h1>
      <p>{message}</p>
      <Link className="button button-primary" to="/">Return home</Link>
    </div>
  );
}

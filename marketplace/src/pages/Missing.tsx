import { Link } from 'react-router-dom';
export default function Missing() {
  return (
    <section className="container section-padding stack">
      <meta name="robots" content="noindex" />
      <h1>404 · Page or service unavailable</h1>
      <Link to="/services">Browse services</Link>
      <Link to="/">Back to home</Link>
    </section>
  );
}

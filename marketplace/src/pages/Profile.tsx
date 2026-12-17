import { useState } from 'react';
import { account, useAccount, signOut } from '../account';
import './Profile.css';
function profile(data: unknown) {
  if (!data || typeof data !== 'object' || !('phone' in data)) throw Error();
  return {
    phone: String(data.phone),
    name: 'name' in data ? String(data.name || '') : '',
    email: 'email' in data ? String(data.email || '') : '',
  };
}
export default function Profile() {
  const { data, failed } = useAccount('/users/profile', profile);
  const [message, set] = useState(''),
    [busy, start] = useState(false);
  return (
    <div
      className="container profile-container stack"
      style={{ maxWidth: 680 }}
    >
      <h1>My profile</h1>
      {failed ? (
        <p role="alert">
          Profile unavailable.{' '}
          <button onClick={() => location.reload()}>Retry</button>
        </p>
      ) : !data ? (
        <p role="status">Loading profile…</p>
      ) : (
        <form
          className="stack card"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const name = String(form.get('name')).trim();
            if (name.length < 2) return set('Enter your name.');
            start(true);
            try {
              profile(
                await account('/users/profile', {
                  name,
                  email: form.get('email'),
                }),
              );
              set('Profile saved.');
            } catch {
              set('Unable to save your changes.');
            } finally {
              start(false);
            }
          }}
        >
          <p>Phone · {data.phone}</p>
          <label>
            Name
            <input
              className="input"
              required
              defaultValue={data.name}
              name="name"
            />
          </label>
          <label>
            Email
            <input
              className="input"
              required
              type="email"
              defaultValue={data.email}
              name="email"
            />
          </label>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save profile'}
          </button>
          <p role="status">{message}</p>
        </form>
      )}
      <button className="btn btn-outline" onClick={signOut}>
        Sign out
      </button>
    </div>
  );
}

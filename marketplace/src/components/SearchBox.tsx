import { useState, useEffect, useId } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { filter, useShop } from '../shop';
export default function SearchBox({ initial = '' }: { initial?: string }) {
  const [q, set] = useState(initial),
    [term, debounce] = useState(initial);
  const [open, show] = useState(false),
    [index, highlight] = useState(-1);
  const { pathname, search } = useLocation(),
    { services, loading } = useShop(),
    navigate = useNavigate(),
    id = useId();
  useEffect(() => {
    const timer = setTimeout(() => debounce(q), 200);
    return () => clearTimeout(timer);
  }, [q]);
  const params = new URLSearchParams(pathname === '/services' ? search : '');
  params.set('q', term.trim());
  const visible = open && !!q.trim() && term === q && !loading;
  const matches = visible ? filter(services, params).slice(0, 5) : [];
  function submit(value: string) {
    if (!value.trim()) return;
    show(false);
    set(value);
    params.set('q', value.trim());
    navigate('/services?' + params);
  }
  return (
    <form
      role="search"
      className="service-search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false);
      }}
      onSubmit={(e) => {
        e.preventDefault();
        submit(matches[index]?.title ?? q);
      }}
    >
      <input
        type="search"
        role="combobox"
        aria-expanded={visible}
        aria-controls={id}
        aria-autocomplete="list"
        aria-activedescendant={matches[index] ? id + index : undefined}
        aria-label="Search services"
        placeholder="Search services"
        required
        pattern=".*\S.*"
        value={q}
        onFocus={() => {
          highlight(-1);
          show(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            show(false);
            highlight(-1);
          }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            show(true);
            if (matches.length)
              highlight(
                e.key === 'ArrowDown'
                  ? (index + 1) % matches.length
                  : index <= 0
                    ? matches.length - 1
                    : index - 1,
              );
          }
        }}
        onChange={(e) => {
          set(e.target.value);
          show(true);
          highlight(-1);
          if (!e.target.value && initial) {
            params.delete('q');
            navigate('/services?' + params);
          }
        }}
      />
      <button className="btn btn-primary">Search</button>
      <div hidden={!visible} className="suggestions">
        <ul role="listbox" id={id} aria-label="Matching services">
          {matches.map((s, i) => (
            <li
              key={s.id}
              role="option"
              aria-selected={i === index}
              id={id + i}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => submit(s.title)}
            >
              {s.title}
            </li>
          ))}
        </ul>
        {visible && !matches.length && (
          <p role="status">No matching services</p>
        )}
      </div>
    </form>
  );
}

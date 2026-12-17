import { useRef, useSyncExternalStore, type ReactNode } from 'react';
const small = window.matchMedia('(max-width:800px)');
function subscribe(update: () => void) {
  small.addEventListener('change', update);
  return () => small.removeEventListener('change', update);
}
export default function Filters({
  children,
  count,
}: {
  children: ReactNode;
  count: number;
}) {
  const mobile = useSyncExternalStore(subscribe, () => small.matches);
  const drawer = useRef<HTMLDialogElement>(null);
  if (!mobile)
    return (
      <aside className="sidebar" aria-label="Filters">
        {children}
      </aside>
    );
  return (
    <div>
      <button
        className="btn btn-outline"
        aria-haspopup="dialog"
        onClick={() => drawer.current?.showModal()}
      >
        Filters
      </button>
      <dialog
        ref={drawer}
        className="filters-drawer"
        aria-label="Filters"
        onClick={(e) => {
          if (e.target === e.currentTarget) drawer.current?.close();
        }}
      >
        <div className="sidebar">
          <button
            className="btn btn-outline"
            onClick={() => drawer.current?.close()}
          >
            Close filters
          </button>
          {children}
          <button
            className="btn btn-primary"
            onClick={() => drawer.current?.close()}
          >
            Show {count} results
          </button>
        </div>
      </dialog>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

import type { AppRole } from '../lib/types';

const roleOptions: AppRole[] = ['user', 'admin'];
const storageKey = 'enterprise-policy-role';

function getInitialRole(): AppRole {
  const storedRole = window.localStorage.getItem(storageKey);
  return storedRole === 'admin' ? 'admin' : 'user';
}

export function AppShell() {
  const [role, setRole] = useState<AppRole>(getInitialRole);

  useEffect(() => {
    window.localStorage.setItem(storageKey, role);
  }, [role]);

  return (
    <div className="min-h-screen text-ink">
      <header className="top-nav-shell">
        <div className="top-nav-inner">
          <div className="top-nav-brand">
            <div className="top-nav-title">Enterprise Policy Copilot</div>
            <div className="top-nav-subtitle">Grounded policy answers with citations</div>
          </div>

          <nav className="top-nav-links">
            <NavItem to="/documents" label="Knowledge Base" />
            <NavItem to="/chat" label="Ask" />
          </nav>

          <div className="top-nav-right">
            <label className="top-nav-select">
              <span className="text-slate">View mode</span>
              <select
                className="bg-transparent font-medium outline-none"
                value={role}
                onChange={(event) => setRole(event.target.value as AppRole)}
              >
                {roleOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <span className="connection-badge connection-badge-live">Connected</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}

function NavItem({ label, to }: { label: string; to: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'rounded-full px-4 py-2 text-sm font-medium transition',
          isActive ? 'bg-ink text-white shadow-sm' : 'text-slate hover:bg-mist hover:text-ink',
        ].join(' ')
      }
    >
      {label}
    </NavLink>
  );
}
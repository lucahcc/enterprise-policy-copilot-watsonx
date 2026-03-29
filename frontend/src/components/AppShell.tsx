import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';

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

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <section className="hero-minimal panel-surface">
          <div className="hero-minimal-copy">
            <div className="section-kicker">Policy QA Demo</div>
            <h1 className="hero-title">Grounded answers over your internal policy corpus.</h1>
            <p className="hero-subtitle">
              Upload policy files, retrieve supporting passages, and ask the assistant for cited answers backed by the indexed knowledge base.
            </p>
            <div className="hero-actions">
              <Link className="button-primary" to="/documents">
                Knowledge Base
              </Link>
              <Link className="button-secondary" to="/chat">
                Ask the Assistant
              </Link>
            </div>
          </div>

          <div className="preview-card">
            <div className="preview-card-header">
              <div>
                <div className="preview-card-title">Workspace Preview</div>
                <div className="preview-card-subtitle">Compact product snapshot</div>
              </div>
              <span className="soft-badge">Live</span>
            </div>

            <div className="preview-list">
              <PreviewRow label="Corpus" value="Indexed documents ready" />
              <PreviewRow label="Answers" value="Generated with citations" />
              <PreviewRow label="Evidence" value="Retrieved chunks visible" />
              <PreviewRow label="Mode" value={role === 'admin' ? 'Admin view' : 'User view'} />
            </div>
          </div>
        </section>

        <Outlet />
      </main>
    </div>
  );
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="preview-row">
      <div className="preview-row-label">{label}</div>
      <div className="preview-row-value">{value}</div>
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
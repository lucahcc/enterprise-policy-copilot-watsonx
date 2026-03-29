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
      <header className="sticky top-0 z-30 border-b border-line/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-[0.24em] text-slate">Enterprise Policy Copilot</div>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <h1 className="text-lg font-semibold tracking-tight sm:text-xl">Ask policy questions with cited evidence</h1>
              <span className="demo-pill">AI SaaS demo</span>
              <span className="demo-pill">watsonx enabled</span>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            <nav className="flex items-center gap-2 rounded-full border border-line bg-white/90 p-1 shadow-sm">
              <NavItem to="/documents" label="Documents" />
              <NavItem to="/chat" label="Chat" />
            </nav>
            <label className="flex items-center gap-2 rounded-2xl border border-line bg-white px-3 py-2 text-sm shadow-sm">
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
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <section className="hero-shell rounded-[2rem] px-5 py-6 sm:px-7 sm:py-7 lg:px-8 lg:py-8">
          <div className="grid gap-8 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.9fr)] xl:items-start">
            <div>
              <div className="section-kicker">Enterprise AI Demo</div>
              <h2 className="section-title">A document-grounded copilot for internal policy questions.</h2>
              <p className="section-copy">
                Upload enterprise policy files, let the backend index them for retrieval, and ask questions in natural language. The interface highlights both the generated answer and the evidence used to support it, so the demo feels credible in front of stakeholders.
              </p>
              <div className="mt-6 grid gap-3 md:grid-cols-3">
                <StepCard index="01" title="Upload" detail="Bring in TXT or Markdown files that define the assistant's knowledge base." />
                <StepCard index="02" title="Retrieve" detail="The backend searches indexed chunks and pulls the strongest evidence first." />
                <StepCard index="03" title="Answer" detail="watsonx turns those citations into a readable answer with visible context." />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <div className="dashboard-card">
                <div className="dashboard-label">Product Focus</div>
                <div className="mt-3 text-lg font-semibold text-ink">RAG workflow demo</div>
                <div className="dashboard-copy">Clear enough for demo day, structured enough to feel like an internal AI product instead of a dev tool.</div>
              </div>
              <div className="dashboard-card">
                <div className="dashboard-label">Recommended Demo Flow</div>
                <div className="dashboard-copy mt-3">
                  Start on Documents to show the knowledge base, then switch to Chat to ask a policy question and inspect both the answer and evidence.
                </div>
              </div>
            </div>
          </div>
        </section>
        <Outlet />
      </main>
    </div>
  );
}

function StepCard({ detail, index, title }: { detail: string; index: string; title: string }) {
  return (
    <div className="step-card">
      <div className="step-index">{index}</div>
      <div className="step-title">{title}</div>
      <div className="step-copy">{detail}</div>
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
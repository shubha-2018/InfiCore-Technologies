"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "inficore_admin_key";

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return (
    d.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }) + " IST"
  );
}

function initials(name) {
  return String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "?";
}

function toCsv(rows) {
  const headers = ["ID", "Name", "Email", "Service", "Budget", "Message", "Received At (IST)"];
  const escape = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const lines = [
    headers.map(escape).join(","),
    ...rows.map((r) =>
      [r.id, r.name, r.email, r.service, r.budget || "", r.message, formatDate(r.created_at)]
        .map(escape)
        .join(",")
    ),
  ];
  return "\uFEFF" + lines.join("\r\n");
}

export default function AdminInbox() {
  const [keyInput, setKeyInput] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const load = useCallback(async (key) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        headers: { "x-admin-key": key },
        cache: "no-store",
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || `Request failed (${res.status})`);
      }
      setData(payload);
    } catch (err) {
      setData(null);
      setError(err.message || "Could not load enquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let saved = "";
    try {
      saved = sessionStorage.getItem(STORAGE_KEY) || "";
    } catch {
      saved = "";
    }
    if (saved) {
      setAdminKey(saved);
      setKeyInput(saved);
      load(saved);
    }
  }, [load]);

  const handleUnlock = (e) => {
    e.preventDefault();
    const key = keyInput.trim();
    if (!key) {
      setError("Enter your admin key to continue.");
      return;
    }
    try {
      sessionStorage.setItem(STORAGE_KEY, key);
    } catch {
      /* session storage may be unavailable */
    }
    setAdminKey(key);
    load(key);
  };

  const handleLock = () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setAdminKey("");
    setKeyInput("");
    setData(null);
    setError("");
    setQuery("");
  };

  const enquiries = data?.enquiries || [];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return enquiries;
    return enquiries.filter((row) =>
      [row.name, row.email, row.service, row.budget, row.message, `#${row.id}`]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [enquiries, query]);

  const handleExport = () => {
    if (!filtered.length) return;
    const blob = new Blob([toCsv(filtered)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inficore-contact-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const unlocked = Boolean(adminKey && data);
  const dbLabel =
    data?.source === "pglite"
      ? "Local PGlite (PostgreSQL engine, .pglite/)"
      : data?.source === "postgres"
        ? "External PostgreSQL (DATABASE_URL)"
        : "—";

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <a className="brand" href="/" aria-label="InfiCore Technologies home">
          <img src="/icon.svg" width="44" height="44" alt="InfiCore Technologies logo" />
          <span className="brand-text">
            InfiCore
            <small>Technologies</small>
          </span>
        </a>
        <div className="admin-topbar-actions">
          <span className="admin-pill">Backend · Admin</span>
          {adminKey ? (
            <button type="button" className="admin-btn admin-btn-ghost" onClick={handleLock}>
              Lock
            </button>
          ) : null}
          <a className="admin-btn admin-btn-ghost" href="/">
            Back to website
          </a>
        </div>
      </header>

      <section className="admin-wrap">
        <div className="admin-hero">
          <span className="eyebrow">Contact enquiries</span>
          <h1>Backend Inbox</h1>
          <p>
            Every submission from the website contact form is stored in the{" "}
            <code>contact_enquiries</code> table. Unlock with your{" "}
            <code>ADMIN_KEY</code> to view them here.
          </p>
        </div>

        {!unlocked ? (
          <form className="admin-unlock" onSubmit={handleUnlock}>
            <label htmlFor="admin-key">Admin key</label>
            <div className="admin-unlock-row">
              <input
                id="admin-key"
                type="password"
                autoComplete="off"
                placeholder="Enter ADMIN_KEY from .env.local"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                disabled={loading}
              />
              <button type="submit" className="admin-btn admin-btn-primary" disabled={loading}>
                {loading ? "Checking…" : "Unlock inbox"}
              </button>
            </div>
            {error ? (
              <p className="admin-alert admin-alert-error" role="alert">
                {error}
              </p>
            ) : (
              <p className="admin-hint">
                The key is kept only in this browser tab (session storage) and sent as a request
                header — never stored in the database.
              </p>
            )}
          </form>
        ) : (
          <>
            <div className="admin-stats">
              <div className="admin-stat">
                <span>Total enquiries</span>
                <strong>{data.total}</strong>
              </div>
              <div className="admin-stat">
                <span>Showing</span>
                <strong>
                  {filtered.length}
                  {query.trim() ? ` of ${enquiries.length}` : ""}
                </strong>
              </div>
              <div className="admin-stat">
                <span>Latest enquiry</span>
                <strong className="admin-stat-date">
                  {enquiries[0] ? formatDate(enquiries[0].created_at) : "No enquiries yet"}
                </strong>
              </div>
              <div className="admin-stat">
                <span>Database</span>
                <strong className="admin-stat-date">{dbLabel}</strong>
              </div>
            </div>

            <div className="admin-toolbar">
              <input
                type="search"
                className="admin-search"
                placeholder="Search name, email, service or message…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search enquiries"
              />
              <div className="admin-toolbar-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-ghost"
                  onClick={() => load(adminKey)}
                  disabled={loading}
                >
                  {loading ? "Refreshing…" : "Refresh"}
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  onClick={handleExport}
                  disabled={!filtered.length}
                >
                  Export CSV
                </button>
              </div>
            </div>

            {error ? (
              <p className="admin-alert admin-alert-error" role="alert">
                {error}
              </p>
            ) : null}

            {loading && !enquiries.length ? (
              <p className="admin-empty">Loading enquiries…</p>
            ) : filtered.length === 0 ? (
              <div className="admin-empty-card">
                <strong>{enquiries.length ? "No matches" : "No enquiries yet"}</strong>
                <p>
                  {enquiries.length
                    ? "Try a different search term."
                    : "Submit the contact form on the website and refresh this page to see it here."}
                </p>
              </div>
            ) : (
              <div className="admin-list">
                {filtered.map((row) => (
                  <article key={row.id} className="enquiry-card">
                    <div className="enquiry-head">
                      <div className="enquiry-person">
                        <span className="enquiry-avatar" aria-hidden="true">
                          {initials(row.name)}
                        </span>
                        <div>
                          <h2>{row.name}</h2>
                          <a href={`mailto:${row.email}`}>{row.email}</a>
                        </div>
                      </div>
                      <div className="enquiry-meta">
                        <span className="enquiry-id">#{row.id}</span>
                        <time dateTime={row.created_at}>{formatDate(row.created_at)}</time>
                      </div>
                    </div>
                    <div className="enquiry-tags">
                      <span className="enquiry-tag enquiry-tag-service">
                        Service: <strong>{row.service}</strong>
                      </span>
                      <span className="enquiry-tag">
                        Budget: <strong>{row.budget || "Not specified"}</strong>
                      </span>
                    </div>
                    <p className="enquiry-message">{row.message}</p>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

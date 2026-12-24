"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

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
  return (
    String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "?"
  );
}

function toCsv(rows) {
  const headers = [
    "ID",
    "Name",
    "Email",
    "Contact Number",
    "Service",
    "Budget",
    "Message",
    "Received At (IST)",
  ];
  const escape = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const lines = [
    headers.map(escape).join(","),
    ...rows.map((r) =>
      [
        r.id,
        r.name,
        r.email,
        r.phone || "",
        r.service,
        r.budget || "",
        r.message,
        formatDate(r.created_at),
      ]
        .map(escape)
        .join(",")
    ),
  ];
  return "\uFEFF" + lines.join("\r\n");
}

const EMPTY_NEW_USER = { name: "", email: "", mobile: "" };

export default function AdminInbox() {
  /* ---------- Session / dashboard state ---------- */
  const [sessionState, setSessionState] = useState("checking"); // checking | guest | authed
  const [admin, setAdmin] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("enquiries"); // enquiries | users

  /* ---------- Admin users (Users tab) state ---------- */
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [userNotice, setUserNotice] = useState("");
  const [newUser, setNewUser] = useState(EMPTY_NEW_USER);
  const [userBusy, setUserBusy] = useState(false);

  /* ---------- Admin login state ---------- */
  const [step, setStep] = useState("form"); // form | otp
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [pending, setPending] = useState(null); // { requestId, purpose, sentTo, devOtp }
  const [cooldown, setCooldown] = useState(0);

  const handleUnauthorized = useCallback(() => {
    setAdmin(null);
    setData(null);
    setUsers([]);
    setSessionState("guest");
    setTab("enquiries");
    setAuthError("Your session has expired. Please login again.");
  }, []);

  const loadEnquiries = useCallback(
    async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/contact", { cache: "no-store" });
        const payload = await res.json().catch(() => ({}));
        if (res.status === 401) {
          handleUnauthorized();
          return;
        }
        if (!res.ok) throw new Error(payload.error || "Could not load enquiries.");
        setData(payload);
      } catch (err) {
        setError(err.message || "Could not load enquiries.");
      } finally {
        setLoading(false);
      }
    },
    [handleUnauthorized]
  );

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError("");
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const payload = await res.json().catch(() => ({}));
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) throw new Error(payload.error || "Could not load admin users.");
      setUsers(payload.users || []);
    } catch (err) {
      setUsersError(err.message || "Could not load admin users.");
    } finally {
      setUsersLoading(false);
    }
  }, [handleUnauthorized]);

  // Check for an existing admin session on load.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/me", { cache: "no-store" });
        const payload = await res.json().catch(() => ({}));
        if (!alive) return;
        if (res.ok && payload.admin) {
          setAdmin(payload.admin);
          setSessionState("authed");
          loadEnquiries();
          loadUsers();
        } else {
          setSessionState("guest");
        }
      } catch {
        if (alive) setSessionState("guest");
      }
    })();
    return () => {
      alive = false;
    };
  }, [loadEnquiries, loadUsers]);

  // Resend cooldown ticker.
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const requestOtp = async () => {
    if (authBusy) return;
    setAuthError("");

    if (!identifier.trim()) {
      setAuthError("Enter the admin email or mobile number.");
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(payload.error || "Could not send OTP. Please try again.");
        return;
      }
      setPending({
        requestId: payload.requestId,
        purpose: payload.purpose,
        sentTo: payload.sentTo || {},
        devOtp: payload.devOtp || "",
      });
      setOtp("");
      setStep("otp");
      setCooldown(30);
    } catch {
      setAuthError("Network error — please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRequestSubmit = (e) => {
    e.preventDefault();
    requestOtp();
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (authBusy || !pending) return;
    const cleaned = otp.replace(/\D/g, "");
    if (cleaned.length !== 6) {
      setAuthError("Enter the 6-digit OTP.");
      return;
    }
    setAuthError("");
    setAuthBusy(true);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: pending.requestId, otp: cleaned }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(payload.error || "OTP verification failed.");
        return;
      }
      setAdmin(payload.admin);
      setSessionState("authed");
      setStep("form");
      setPending(null);
      setOtp("");
      setCooldown(0);
      setIdentifier("");
      setAuthError("");
      setTab("enquiries");
      await loadEnquiries();
      await loadUsers();
    } catch {
      setAuthError("Network error — please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      /* ignore network errors on logout */
    }
    setAdmin(null);
    setData(null);
    setUsers([]);
    setSessionState("guest");
    setStep("form");
    setPending(null);
    setOtp("");
    setCooldown(0);
    setIdentifier("");
    setQuery("");
    setError("");
    setAuthError("");
    setTab("enquiries");
    setUsersError("");
    setUserNotice("");
    setNewUser(EMPTY_NEW_USER);
    setUserBusy(false);
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (userBusy) return;
    setUsersError("");
    setUserNotice("");
    if (!newUser.email.trim() || !newUser.mobile.trim()) {
      setUsersError("Enter the new user's email and mobile number.");
      return;
    }
    setUserBusy(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
      const payload = await res.json().catch(() => ({}));
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) {
        setUsersError(payload.error || "Could not add admin user.");
        return;
      }
      setNewUser(EMPTY_NEW_USER);
      setUserNotice(
        payload.message || "Admin user added. They can now login with their email or mobile number."
      );
      await loadUsers();
    } catch {
      setUsersError("Network error — please try again.");
    } finally {
      setUserBusy(false);
    }
  };

  const openUsersTab = () => {
    setTab("users");
    setUsersError("");
    setUserNotice("");
    loadUsers();
  };

  const enquiries = data?.enquiries || [];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return enquiries;
    return enquiries.filter((row) =>
      [row.name, row.email, row.phone, row.service, row.budget, row.message, `#${row.id}`]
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

  const authed = sessionState === "authed" && Boolean(admin);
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
          <img src="/logo.png" width="44" height="44" alt="InfiCore Technologies logo" />
          <span className="brand-text">
            InfiCore
            <small>Technologies</small>
          </span>
        </a>
        <div className="admin-topbar-actions">
          <span className="admin-pill">Admin Panel</span>
          {authed ? (
            <>
              <span className="admin-user" title={`${admin.email} · ${admin.mobile}`}>
                <span className="admin-user-avatar" aria-hidden="true">
                  {initials(admin.name)}
                </span>
                <span className="admin-user-text">
                  <strong>{admin.name}</strong>
                  <small>{admin.email}</small>
                </span>
              </span>
              <button type="button" className="admin-btn admin-btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : null}
          <a className="admin-btn admin-btn-ghost" href="/">
            Back to website
          </a>
        </div>
      </header>

      <section className="admin-wrap">
        {sessionState === "checking" ? (
          <p className="admin-empty">Checking admin session…</p>
        ) : !authed ? (
          <>
            <div className="admin-hero">
              <span className="eyebrow">Admin access</span>
              <h1>Admin login</h1>
              <p>
                Login with your admin email or mobile number to receive a one-time password. New
                admin accounts are added only by an existing admin from the dashboard Users tab —
                public registration is disabled.
              </p>
            </div>

            <div className="admin-auth-card">
              {step === "form" ? (
                <form className="admin-form" onSubmit={handleRequestSubmit} noValidate>
                  <div className="admin-field">
                    <label htmlFor="admin-identifier">Admin email or mobile number</label>
                    <input
                      id="admin-identifier"
                      type="text"
                      autoComplete="username"
                      placeholder="Admin email or mobile number"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      disabled={authBusy}
                      required
                    />
                    <p className="admin-hint">
                      Use the email or mobile number of an admin account. Public registration is
                      disabled.
                    </p>
                  </div>

                  {authError ? (
                    <p className="admin-alert admin-alert-error" role="alert">
                      {authError}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    className="admin-btn admin-btn-primary admin-btn-wide"
                    disabled={authBusy}
                  >
                    {authBusy ? "Sending OTP…" : "Send OTP"}
                  </button>
                </form>
              ) : (
                <form className="admin-form" onSubmit={handleVerifySubmit} noValidate>
                  <div className="admin-otp-head">
                    <span className="admin-otp-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="22" height="22">
                        <rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                        <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        <circle cx="12" cy="15.5" r="1.4" fill="currentColor" />
                      </svg>
                    </span>
                    <div>
                      <h2>Verify OTP</h2>
                      <p>
                        Enter the 6-digit OTP sent to{" "}
                        <strong>{pending?.sentTo?.email || "admin email"}</strong> and{" "}
                        <strong>{pending?.sentTo?.mobile || "admin mobile"}</strong>.
                      </p>
                    </div>
                  </div>

                  {pending?.devOtp ? (
                    <div className="admin-otp-demo">
                      <div>
                        <span>Demo mode · OTP</span>
                        <strong>{pending.devOtp}</strong>
                      </div>
                      <button
                        type="button"
                        className="admin-btn admin-btn-ghost"
                        onClick={() => setOtp(pending.devOtp)}
                        disabled={authBusy}
                      >
                        Autofill
                      </button>
                    </div>
                  ) : null}

                  <div className="admin-field">
                    <label htmlFor="admin-otp">One-time password</label>
                    <input
                      id="admin-otp"
                      className="admin-otp-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      placeholder="••••••"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      disabled={authBusy}
                      autoFocus
                    />
                    <p className="admin-hint">The OTP is valid for 5 minutes and can be used once.</p>
                  </div>

                  {authError ? (
                    <p className="admin-alert admin-alert-error" role="alert">
                      {authError}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    className="admin-btn admin-btn-primary admin-btn-wide"
                    disabled={authBusy}
                  >
                    {authBusy ? "Verifying…" : "Verify & Login"}
                  </button>

                  <div className="admin-otp-actions">
                    <button
                      type="button"
                      className="admin-link-btn"
                      onClick={() => {
                        setStep("form");
                        setPending(null);
                        setOtp("");
                        setAuthError("");
                        setCooldown(0);
                      }}
                      disabled={authBusy}
                    >
                      ← Change details
                    </button>
                    <button
                      type="button"
                      className="admin-link-btn"
                      onClick={requestOtp}
                      disabled={authBusy || cooldown > 0}
                    >
                      {cooldown > 0 ? `Resend OTP (${cooldown}s)` : "Resend OTP"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="admin-hero">
              <span className="eyebrow">
                {tab === "users" ? "Admin users" : "Contact enquiries"}
              </span>
              <h1>{tab === "users" ? "Admin Users" : "Admin Dashboard"}</h1>
              <p>
                {tab === "users" ? (
                  <>
                    Add a new admin user with their email and mobile number. They can then login at{" "}
                    <code>/admin</code> using that email or mobile number with an OTP.
                  </>
                ) : (
                  <>
                    Welcome{admin?.name ? `, ${admin.name}` : ""}. Every submission from the website
                    contact form is stored in the <code>contact_enquiries</code> table and shown
                    below, newest first.
                  </>
                )}
              </p>
            </div>

            <div className="admin-dash-tabs" role="tablist" aria-label="Admin sections">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "enquiries"}
                className={`admin-dash-tab${tab === "enquiries" ? " active" : ""}`}
                onClick={() => setTab("enquiries")}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Enquiries
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "users"}
                className={`admin-dash-tab${tab === "users" ? " active" : ""}`}
                onClick={openUsersTab}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <circle cx="9" cy="8.5" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M16.5 8.5h4M18.5 6.5v4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                Users
                {users.length ? <span className="admin-dash-count">{users.length}</span> : null}
              </button>
            </div>

            {tab === "enquiries" ? (
              <>
                <div className="admin-stats">
                  <div className="admin-stat">
                    <span>Total enquiries</span>
                    <strong>{data?.total ?? 0}</strong>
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
                    placeholder="Search name, email, phone, service or message…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search enquiries"
                  />
                  <div className="admin-toolbar-actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn-ghost"
                      onClick={loadEnquiries}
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
                              <div className="enquiry-contact">
                                <a href={`mailto:${row.email}`}>{row.email}</a>
                                {row.phone ? (
                                  <a href={`tel:${row.phone}`} className="enquiry-phone">
                                    {row.phone}
                                  </a>
                                ) : (
                                  <span className="enquiry-phone missing">No contact number</span>
                                )}
                              </div>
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
            ) : (
              <>
                <div className="admin-users-card">
                  <h2>Add new admin user</h2>
                  <p className="admin-hint">
                    Enter the new user&apos;s email and mobile number. They can login at{" "}
                    <code>/admin</code> with either one using an OTP.
                  </p>
                  <form className="admin-form" onSubmit={handleAddUser} noValidate>
                    <div className="admin-field">
                      <label htmlFor="new-admin-name">Name (optional)</label>
                      <input
                        id="new-admin-name"
                        type="text"
                        placeholder="Admin name"
                        value={newUser.name}
                        onChange={(e) => setNewUser((u) => ({ ...u, name: e.target.value }))}
                        disabled={userBusy}
                        autoComplete="off"
                      />
                    </div>
                    <div className="admin-field-row">
                      <div className="admin-field">
                        <label htmlFor="new-admin-email">Email</label>
                        <input
                          id="new-admin-email"
                          type="email"
                          placeholder="newadmin@example.com"
                          value={newUser.email}
                          onChange={(e) => setNewUser((u) => ({ ...u, email: e.target.value }))}
                          disabled={userBusy}
                          autoComplete="off"
                          required
                        />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="new-admin-mobile">Mobile number</label>
                        <input
                          id="new-admin-mobile"
                          type="tel"
                          placeholder="+91 98765 43210"
                          value={newUser.mobile}
                          onChange={(e) => setNewUser((u) => ({ ...u, mobile: e.target.value }))}
                          disabled={userBusy}
                          autoComplete="off"
                          required
                        />
                      </div>
                    </div>

                    {usersError ? (
                      <p className="admin-alert admin-alert-error" role="alert">
                        {usersError}
                      </p>
                    ) : null}
                    {userNotice ? (
                      <p className="admin-alert admin-alert-success" role="status">
                        {userNotice}
                      </p>
                    ) : null}

                    <div className="admin-users-actions">
                      <button
                        type="submit"
                        className="admin-btn admin-btn-primary"
                        disabled={userBusy}
                      >
                        {userBusy ? "Adding user…" : "Add admin user"}
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn-ghost"
                        onClick={loadUsers}
                        disabled={usersLoading}
                      >
                        {usersLoading ? "Refreshing…" : "Refresh list"}
                      </button>
                    </div>
                  </form>
                </div>

                <h2 className="admin-section-title">
                  Admin users <span>({users.length})</span>
                </h2>

                {usersLoading && !users.length ? (
                  <p className="admin-empty">Loading admin users…</p>
                ) : users.length === 0 ? (
                  <div className="admin-empty-card">
                    <strong>No admin users yet</strong>
                    <p>Add the first admin user using the form above.</p>
                  </div>
                ) : (
                  <div className="admin-list">
                    {users.map((u) => (
                      <article key={u.id} className="enquiry-card admin-user-card">
                        <div className="enquiry-head">
                          <div className="enquiry-person">
                            <span className="enquiry-avatar" aria-hidden="true">
                              {initials(u.name)}
                            </span>
                            <div>
                              <h2>
                                {u.name}
                                {u.id === admin?.id ? (
                                  <span className="admin-you-tag">You</span>
                                ) : null}
                              </h2>
                              <div className="enquiry-contact">
                                <a href={`mailto:${u.email}`}>{u.email}</a>
                                <a href={`tel:${u.mobile}`} className="enquiry-phone">
                                  {u.mobile}
                                </a>
                              </div>
                            </div>
                          </div>
                          <div className="enquiry-meta">
                            <span className="enquiry-id">#{u.id}</span>
                            <span>Added {formatDate(u.created_at)}</span>
                            <span>
                              Last login: {u.last_login_at ? formatDate(u.last_login_at) : "Never"}
                            </span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>
    </main>
  );
}

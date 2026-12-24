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

const EMPTY_REG_FORM = { name: "", email: "", mobile: "" };

export default function AdminInbox() {
  /* ---------- Session / dashboard state ---------- */
  const [sessionState, setSessionState] = useState("checking"); // checking | guest | authed
  const [admin, setAdmin] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  /* ---------- Auth state ---------- */
  const [mode, setMode] = useState("login"); // login | register
  const [step, setStep] = useState("form"); // form | otp
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [regForm, setRegForm] = useState(EMPTY_REG_FORM);
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [pending, setPending] = useState(null); // { requestId, purpose, sentTo, devOtp }
  const [cooldown, setCooldown] = useState(0);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/contact", { cache: "no-store" });
      const payload = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAdmin(null);
        setData(null);
        setSessionState("guest");
        setAuthError("Your session has expired. Please login again.");
        return;
      }
      if (!res.ok) throw new Error(payload.error || "Could not load enquiries.");
      setData(payload);
    } catch (err) {
      setError(err.message || "Could not load enquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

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
  }, [loadEnquiries]);

  // Resend cooldown ticker.
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const switchMode = (next) => {
    setMode(next);
    setStep("form");
    setAuthError("");
    setOtp("");
    setPending(null);
    setCooldown(0);
  };

  const requestOtp = async () => {
    if (authBusy) return;
    setAuthError("");

    if (mode === "register") {
      if (!regForm.email.trim() || !regForm.mobile.trim()) {
        setAuthError("Enter your email and mobile number.");
        return;
      }
    } else if (!identifier.trim()) {
      setAuthError("Enter your registered email or mobile number.");
      return;
    }

    setAuthBusy(true);
    try {
      const endpoint = mode === "register" ? "/api/admin/register" : "/api/admin/login";
      const body = mode === "register" ? regForm : { identifier };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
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
      setRegForm(EMPTY_REG_FORM);
      setAuthError("");
      await loadEnquiries();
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
    setSessionState("guest");
    setMode("login");
    setStep("form");
    setPending(null);
    setOtp("");
    setCooldown(0);
    setIdentifier("");
    setQuery("");
    setError("");
    setAuthError("");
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
          <img src="/icon.svg" width="44" height="44" alt="InfiCore Technologies logo" />
          <span className="brand-text">
            InfiCore
            <small>Technologies</small>
          </span>
        </a>
        <div className="admin-topbar-actions">
          <span className="admin-pill">Backend · Admin</span>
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
              <h1>{mode === "register" ? "Create admin account" : "Admin login"}</h1>
              <p>
                {mode === "register"
                  ? "Register with your email and mobile number. We’ll send a 6-digit OTP to verify both and open your admin dashboard."
                  : "Login with your registered email or mobile number. We’ll send a 6-digit OTP to verify it’s you."}
              </p>
            </div>

            <div className="admin-auth-card">
              <div className="admin-tabs" role="tablist" aria-label="Admin authentication">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  className={`admin-tab${mode === "login" ? " active" : ""}`}
                  onClick={() => switchMode("login")}
                >
                  Login
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "register"}
                  className={`admin-tab${mode === "register" ? " active" : ""}`}
                  onClick={() => switchMode("register")}
                >
                  Register
                </button>
              </div>

              {step === "form" ? (
                <form className="admin-form" onSubmit={handleRequestSubmit} noValidate>
                  {mode === "register" ? (
                    <>
                      <div className="admin-field">
                        <label htmlFor="admin-name">Full name (optional)</label>
                        <input
                          id="admin-name"
                          type="text"
                          autoComplete="name"
                          placeholder="e.g. Nilesh Sharma"
                          value={regForm.name}
                          onChange={(e) =>
                            setRegForm((f) => ({ ...f, name: e.target.value }))
                          }
                          disabled={authBusy}
                        />
                      </div>
                      <div className="admin-field-row">
                        <div className="admin-field">
                          <label htmlFor="admin-email">Email address</label>
                          <input
                            id="admin-email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@company.com"
                            value={regForm.email}
                            onChange={(e) =>
                              setRegForm((f) => ({ ...f, email: e.target.value }))
                            }
                            disabled={authBusy}
                            required
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="admin-mobile">Mobile number</label>
                          <input
                            id="admin-mobile"
                            type="tel"
                            autoComplete="tel"
                            inputMode="tel"
                            placeholder="+91 98765 43210"
                            value={regForm.mobile}
                            onChange={(e) =>
                              setRegForm((f) => ({ ...f, mobile: e.target.value }))
                            }
                            disabled={authBusy}
                            required
                          />
                        </div>
                      </div>
                      <p className="admin-hint">
                        A 6-digit OTP will be sent to this email and mobile number for verification.
                      </p>
                    </>
                  ) : (
                    <div className="admin-field">
                      <label htmlFor="admin-identifier">Email or mobile number</label>
                      <input
                        id="admin-identifier"
                        type="text"
                        autoComplete="username"
                        placeholder="you@company.com or +91 98765 43210"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        disabled={authBusy}
                        required
                      />
                      <p className="admin-hint">
                        Use the email or mobile number you registered with. We’ll send a 6-digit OTP to
                        your registered email and mobile.
                      </p>
                    </div>
                  )}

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
                        <strong>{pending?.sentTo?.email || "your email"}</strong> and{" "}
                        <strong>{pending?.sentTo?.mobile || "your mobile"}</strong>.
                      </p>
                    </div>
                  </div>

                  {pending?.devOtp ? (
                    <div className="admin-otp-demo">
                      <div>
                        <span>Demo mode · Your OTP</span>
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
                    {authBusy
                      ? "Verifying…"
                      : pending?.purpose === "register"
                        ? "Verify & Create Account"
                        : "Verify & Login"}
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
              <span className="eyebrow">Contact enquiries</span>
              <h1>Admin Dashboard</h1>
              <p>
                Welcome{admin?.name ? `, ${admin.name}` : ""}. Every submission from the website
                contact form is stored in the <code>contact_enquiries</code> table and shown below,
                newest first.
              </p>
            </div>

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
        )}
      </section>
    </main>
  );
}

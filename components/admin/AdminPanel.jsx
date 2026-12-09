'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import BrandMark from '../BrandMark';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Inbox,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { ACADEMY, COURSE_OPTIONS, RESULT_STREAMS } from '../../data/siteData';

const SECTIONS = [
  {
    id: 'faculty',
    label: 'Faculty',
    icon: Users,
    detail: 'The people behind every achievement',
    singular: 'faculty member',
  },
  {
    id: 'results',
    label: 'Results & achievers',
    icon: Trophy,
    detail: 'Celebrate the students setting new standards',
    singular: 'result',
  },
  {
    id: 'enquiries',
    label: 'Enquiry inbox',
    icon: Inbox,
    detail: 'Every conversation starts here',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    detail: 'Keep your owner account secure',
  },
];
const blankFaculty = {
  name: '',
  role: '',
  subject: '',
  qualification: '',
  experience: '',
  initials: '',
  tag: '',
  glyph: 'founder',
  photo: '',
  featured: false,
  sortOrder: 0,
};
const blankResult = {
  name: '',
  year: String(new Date().getFullYear()),
  stream: 'Class 10th',
  course: '',
  scoreDisplay: '',
  numericScore: '',
  achievements: [],
  photo: '',
  sortOrder: 0,
};

async function api(url, options = {}) {
  const response = await fetch(url, {
    cache: 'no-store',
    ...options,
    headers: {
      ...(options.body && typeof options.body === 'string'
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(
      data.error || 'We could not complete this request. Please try again.',
    );
    error.status = response.status;
    throw error;
  }
  return data;
}

function Field({ label, hint, children }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
function PersonImage({ record }) {
  return record.photo ? (
    <img className="admin-avatar" src={record.photo} alt="" />
  ) : (
    <span className="admin-avatar admin-avatar-fallback">
      {record.initials ||
        record.name
          ?.split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join('') ||
        'VA'}
    </span>
  );
}

export default function AdminPanel({
  initialAdmin = null,
  configured = false,
  unavailable = false,
}) {
  const [admin, setAdmin] = useState(initialAdmin);
  const [section, setSection] = useState('faculty');
  const [records, setRecords] = useState([]);
  const [counts, setCounts] = useState({
    faculty: '—',
    results: '—',
    unread: '—',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(null);
  const sequence = useRef(0);
  const currentSection = SECTIONS.find((item) => item.id === section);

  const reportError = useCallback((failure) => {
    if (failure.status === 401) {
      setAdmin(null);
      setRecords([]);
      setEditing(null);
      setSelected(null);
    }
    setError(failure.message);
  }, []);

  const load = useCallback(async () => {
    if (!admin || section === 'settings') return;
    const requestId = ++sequence.current;
    setLoading(true);
    setError('');
    try {
      const data = await api(
        section === 'enquiries'
          ? `/api/admin/enquiries?${new URLSearchParams({ page: String(page), status, search })}`
          : `/api/admin/content/${section}`,
      );
      if (requestId !== sequence.current) return;
      setRecords(data.records);
      setTotal(data.total || 0);
      setCounts((previous) => ({
        ...previous,
        ...(section === 'enquiries'
          ? { unread: data.unread }
          : { [section]: data.records.length }),
      }));
    } catch (failure) {
      if (requestId === sequence.current) reportError(failure);
    } finally {
      if (requestId === sequence.current) setLoading(false);
    }
  }, [admin, section, page, status, search, reportError]);

  useEffect(() => {
    setRecords([]);
    const timer = setTimeout(load, section === 'enquiries' && search ? 250 : 0);
    return () => {
      clearTimeout(timer);
      sequence.current++;
    };
  }, [load, section, search]);

  useEffect(() => {
    if (!admin) return;
    let active = true;
    Promise.all([
      api('/api/admin/content/faculty'),
      api('/api/admin/content/results'),
      api('/api/admin/enquiries'),
    ])
      .then(([faculty, results, inbox]) => {
        if (active)
          setCounts({
            faculty: faculty.records.length,
            results: results.records.length,
            unread: inbox.unread,
          });
      })
      .catch((failure) => {
        if (active) reportError(failure);
      });
    return () => {
      active = false;
    };
  }, [admin, reportError]);

  const changeSection = (id) => {
    sequence.current++;
    setSection(id);
    setSearch('');
    setStatus('');
    setPage(1);
    setError('');
    setNotice('');
    setSelected(null);
    setEditing(null);
  };
  const logout = async () => {
    setBusy(true);
    try {
      await api('/api/admin/logout', { method: 'POST' });
      setAdmin(null);
      setRecords([]);
      setEditing(null);
      setSelected(null);
      setNotice('You have been signed out.');
    } catch (failure) {
      reportError(failure);
    } finally {
      setBusy(false);
    }
  };

  if (!admin)
    return (
      <Login
        configured={configured}
        unavailable={unavailable}
        error={error}
        notice={notice}
        onLogin={(account) => {
          setAdmin(account);
          setNotice('');
          setError('');
        }}
      />
    );

  const filtered =
    section === 'enquiries'
      ? records
      : records.filter((record) =>
          `${record.name} ${record.subject || record.stream || ''} ${record.year || ''}`
            .toLowerCase()
            .includes(search.toLowerCase()),
        );
  const remove = async (record) => {
    if (
      !window.confirm(
        `Delete ${record.name}? This removes the record from the public website.`,
      )
    )
      return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api(`/api/admin/content/${section}/${record.id}`, {
        method: 'DELETE',
      });
      setNotice('Record deleted. The public website has been updated.');
      await load();
    } catch (failure) {
      reportError(failure);
    } finally {
      setBusy(false);
    }
  };
  const updateEnquiry = async (record, nextStatus) => {
    setBusy(true);
    setError('');
    try {
      await api(`/api/admin/enquiries/${record.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setSelected((previous) =>
        previous?.id === record.id
          ? { ...previous, status: nextStatus }
          : previous,
      );
      await load();
    } catch (failure) {
      reportError(failure);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/" className="admin-brand">
          <BrandMark className="admin-brand-logo" />
          <span>
            <small>PROF. DILPREET WALIA’S</small>
            <strong>Vijay Academy</strong>
          </span>
        </Link>
        <div className="admin-workspace-label">OWNER WORKSPACE</div>
        <nav aria-label="Administration">
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              onClick={() => changeSection(item.id)}
              className={`admin-nav-item ${section === item.id ? 'is-active' : ''}`}
              aria-current={section === item.id ? 'page' : undefined}
            >
              <item.icon size={19} />
              <span>{item.label}</span>
              {item.id === 'enquiries' && Number(counts.unread) > 0 && (
                <b>{counts.unread}</b>
              )}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-live-note">
            <span /> Connected to your website
          </div>
          <p>Saved faculty and results appear across the public website.</p>
          <Link href="/" target="_blank" className="admin-site-link">
            View public website <ArrowUpRight size={16} />
          </Link>
        </div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <div>
            <LayoutDashboard size={16} />
            <span>Administration</span>
            <span className="admin-divider">/</span>
            <strong>{currentSection.label}</strong>
          </div>
          <button className="admin-signout" onClick={logout} disabled={busy}>
            <LogOut size={16} /> Sign out
          </button>
        </header>
        <main className="admin-main">
          <div className="admin-page-heading">
            <div>
              <p className="admin-eyebrow">ACADEMY MANAGEMENT</p>
              <h1>{currentSection.label}</h1>
              <p>{currentSection.detail}</p>
            </div>
            <span className="admin-owner">
              <span>{admin.email[0].toUpperCase()}</span>
              <div>
                <strong>Owner account</strong>
                <small>{admin.email}</small>
              </div>
            </span>
          </div>
          <div className="admin-stats">
            {[
              {
                label: 'Faculty members',
                value: counts.faculty,
                icon: Users,
                id: 'faculty',
              },
              {
                label: 'Published results',
                value: counts.results,
                icon: Trophy,
                id: 'results',
              },
              {
                label: 'New enquiries',
                value: counts.unread,
                icon: Inbox,
                id: 'enquiries',
              },
            ].map((item) => (
              <button
                key={item.id}
                className="admin-stat"
                onClick={() => changeSection(item.id)}
              >
                <span className={`admin-stat-icon ${item.id}`}>
                  <item.icon size={22} />
                </span>
                <span>
                  <small>{item.label}</small>
                  <strong>{item.value}</strong>
                </span>
                <ArrowUpRight size={17} />
              </button>
            ))}
          </div>
          {error && (
            <div className="admin-alert admin-alert-error" role="alert">
              {error}
            </div>
          )}
          {notice && (
            <div className="admin-alert" role="status">
              <Check size={18} />
              {notice}
            </div>
          )}
          {section === 'settings' ? (
            <>
              <EmailSettings
                email={admin.email}
                onChanged={() => {
                  setAdmin(null);
                  setNotice(
                    'Email updated. Please sign in with your new email and existing password.',
                  );
                }}
                onError={reportError}
              />
              <PasswordSettings
                onChanged={() => {
                  setAdmin(null);
                  setNotice(
                    'Password updated. Please sign in with your new password.',
                  );
                }}
                onError={reportError}
              />
            </>
          ) : (
            <section className="admin-card">
              <div className="admin-card-heading">
                <div>
                  <h2>
                    {section === 'enquiries'
                      ? 'All enquiries'
                      : section === 'faculty'
                        ? 'Your teaching team'
                        : 'The achievers board'}
                  </h2>
                  <p>
                    {section === 'enquiries'
                      ? 'Contact and admission messages, together in one place.'
                      : 'Keep your website accurate, one record at a time.'}
                  </p>
                </div>
                {section !== 'enquiries' && (
                  <button
                    className="admin-btn"
                    onClick={() =>
                      setEditing({
                        ...(section === 'faculty' ? blankFaculty : blankResult),
                        sortOrder: records.length,
                      })
                    }
                  >
                    <Plus size={17} /> Add {currentSection.singular}
                  </button>
                )}
              </div>
              <div className="admin-toolbar">
                <label className="admin-search">
                  <Search size={17} />
                  <input
                    aria-label={`Search ${currentSection.label.toLowerCase()}`}
                    placeholder={
                      section === 'enquiries'
                        ? 'Search name, email, mobile or course…'
                        : 'Search records…'
                    }
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                  />
                </label>
                {section === 'enquiries' && (
                  <select
                    aria-label="Filter enquiry status"
                    value={status}
                    onChange={(event) => {
                      setStatus(event.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All statuses</option>
                    {['new', 'read', 'contacted', 'archived'].map((value) => (
                      <option key={value} value={value}>
                        {value[0].toUpperCase() + value.slice(1)}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  className="admin-icon-btn"
                  onClick={load}
                  disabled={loading}
                  aria-label="Refresh records"
                >
                  <RefreshCw size={17} />
                </button>
              </div>
              {loading ? (
                <div className="admin-empty" role="status">
                  Loading your records…
                </div>
              ) : filtered.length === 0 ? (
                <div className="admin-empty">
                  <currentSection.icon size={34} />
                  <h3>
                    {search || status
                      ? 'No matching records'
                      : section === 'enquiries'
                        ? 'Your inbox is clear'
                        : 'A fresh start'}
                  </h3>
                  <p>
                    {section === 'enquiries'
                      ? 'New website enquiries will appear here.'
                      : `Add your first ${currentSection.singular} to publish it on the website.`}
                  </p>
                </div>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        {section === 'faculty' ? (
                          <>
                            <th>Faculty member</th>
                            <th>Subject & role</th>
                            <th>Display</th>
                            <th>Actions</th>
                          </>
                        ) : section === 'results' ? (
                          <>
                            <th>Achiever</th>
                            <th>Course / exam</th>
                            <th>Result</th>
                            <th>Actions</th>
                          </>
                        ) : (
                          <>
                            <th>From</th>
                            <th>Enquiry</th>
                            <th>Received</th>
                            <th>Status</th>
                            <th>Details</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((record) => (
                        <tr key={record.id}>
                          {section === 'enquiries' ? (
                            <>
                              <td>
                                <strong>{record.name}</strong>
                                <small>{record.email || record.phone}</small>
                              </td>
                              <td>
                                <span className="admin-badge">
                                  {record.type}
                                </span>
                                <small>
                                  {record.course || 'Contact message'}
                                </small>
                              </td>
                              <td>
                                {new Date(record.created_at).toLocaleDateString(
                                  'en-IN',
                                  {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  },
                                )}
                                <small>Email: {record.email_status}</small>
                              </td>
                              <td>
                                <span
                                  className={`admin-badge ${record.status}`}
                                >
                                  {record.status}
                                </span>
                              </td>
                              <td>
                                <button
                                  className="admin-text-btn"
                                  onClick={() => {
                                    setSelected(record);
                                    if (record.status === 'new')
                                      updateEnquiry(record, 'read');
                                  }}
                                >
                                  Open <ArrowUpRight size={14} />
                                </button>
                              </td>
                            </>
                          ) : (
                            <>
                              <td>
                                <div className="admin-person">
                                  <PersonImage record={record} />
                                  <div>
                                    <strong>{record.name}</strong>
                                    <small>
                                      {section === 'faculty'
                                        ? record.qualification
                                        : `Session ${record.year}`}
                                    </small>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <strong>
                                  {record.subject || record.stream}
                                </strong>
                                <small>
                                  {record.role || record.course || '—'}
                                </small>
                              </td>
                              <td>
                                {section === 'faculty' ? (
                                  <>
                                    <span className="admin-badge">
                                      {record.featured
                                        ? 'Spotlight'
                                        : 'Team member'}
                                    </span>
                                    <small>Order {record.sortOrder ?? 0}</small>
                                  </>
                                ) : (
                                  <>
                                    <strong className="admin-result-score">
                                      {record.scoreDisplay}
                                    </strong>
                                    <small>
                                      {record.achievements?.[0] ||
                                        'Published result'}
                                    </small>
                                  </>
                                )}
                              </td>
                              <td>
                                <div className="admin-actions">
                                  <button
                                    className="admin-icon-btn"
                                    onClick={() => setEditing(record)}
                                    disabled={busy}
                                    aria-label={`Edit ${record.name}`}
                                  >
                                    <Pencil size={16} />
                                  </button>
                                  <button
                                    className="admin-icon-btn admin-delete"
                                    onClick={() => remove(record)}
                                    disabled={busy}
                                    aria-label={`Delete ${record.name}`}
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="admin-table-footer">
                <span>
                  {section === 'enquiries'
                    ? `${total} enquiries · Page ${page} of ${Math.max(1, Math.ceil(total / 30))}`
                    : `${filtered.length} ${section === 'faculty' ? 'faculty members' : 'results'} shown`}
                </span>
                {section === 'enquiries' ? (
                  <div className="admin-actions">
                    <button
                      className="admin-icon-btn"
                      aria-label="Previous page"
                      disabled={page <= 1 || loading}
                      onClick={() => setPage((value) => value - 1)}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      className="admin-icon-btn"
                      aria-label="Next page"
                      disabled={page * 30 >= total || loading}
                      onClick={() => setPage((value) => value + 1)}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                ) : (
                  <span>
                    <span className="admin-dot" /> Changes publish when saved
                  </span>
                )}
              </div>
            </section>
          )}
          <footer className="admin-footnote">
            <ShieldCheck size={14} /> Private owner workspace <span>·</span>{' '}
            {ACADEMY.shortName}
          </footer>
        </main>
      </div>
      {editing && (
        <RecordEditor
          key={`${section}-${editing.id || 'new'}`}
          section={section}
          record={editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            setNotice(
              'Saved successfully. The public website has been updated.',
            );
            await load();
          }}
          onSessionExpired={reportError}
        />
      )}
      {selected && (
        <Modal title="Enquiry details" onClose={() => setSelected(null)}>
          <div className="admin-enquiry-detail">
            <span className="admin-badge">{selected.type} enquiry</span>
            <h3>{selected.name}</h3>
            <p>{new Date(selected.created_at).toLocaleString('en-IN')}</p>
            <dl>
              <dt>Email</dt>
              <dd>
                {selected.email ? (
                  <a href={`mailto:${selected.email}`}>{selected.email}</a>
                ) : (
                  'Not supplied'
                )}
              </dd>
              <dt>Mobile</dt>
              <dd>
                {selected.phone ? (
                  <a href={`tel:+91${selected.phone}`}>+91 {selected.phone}</a>
                ) : (
                  'Not supplied'
                )}
              </dd>
              <dt>Course</dt>
              <dd>{selected.course || 'General contact'}</dd>
              <dt>Email delivery</dt>
              <dd>{selected.email_status}</dd>
            </dl>
            <div className="admin-message-text">
              {selected.message || 'No additional message.'}
            </div>
            <Field label="Enquiry status">
              <select
                value={selected.status}
                disabled={busy}
                onChange={(event) =>
                  updateEnquiry(selected, event.target.value)
                }
              >
                {['new', 'read', 'contacted', 'archived'].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Login({
  configured,
  unavailable,
  error: inheritedError,
  notice,
  onLogin,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await api('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setPassword('');
      onLogin({ email: data.email });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="admin-login">
      <div className="admin-login-story">
        <Link href="/" className="admin-brand">
          <BrandMark className="admin-brand-logo" />
          <span>
            <small>PROF. DILPREET WALIA’S</small>
            <strong>Vijay Academy</strong>
          </span>
        </Link>
        <div className="admin-story-body">
          <span className="admin-story-tag">
            <span /> OWNER WORKSPACE
          </span>
          <h1>
            Great teaching.
            <br />
            Remarkable results.
            <br />
            <em>All in your hands.</em>
          </h1>
          <p>
            A simple space to celebrate your team, share student achievements,
            and stay close to every enquiry.
          </p>
          <div className="admin-story-features">
            <span>
              <Users size={18} /> Your faculty
            </span>
            <span>
              <Trophy size={18} /> Your achievers
            </span>
            <span>
              <Inbox size={18} /> Your conversations
            </span>
          </div>
        </div>
        <small>Built for the people who build futures.</small>
      </div>
      <div className="admin-login-side">
        <Link href="/" className="admin-back-link">
          <ArrowLeft size={16} /> Back to website
        </Link>
        <section className="admin-login-card">
          <div className="admin-lock-icon">
            <ShieldCheck size={28} />
          </div>
          <p className="admin-eyebrow">WELCOME BACK</p>
          <h2>Sign in to your academy</h2>
          <p>Use your owner email and admin password.</p>
          {(!configured || unavailable) && (
            <div className="admin-alert admin-alert-error" role="alert">
              The admin workspace is awaiting database setup. Follow the Admin
              setup steps in README, then sign in.
            </div>
          )}
          {notice && (
            <div className="admin-alert" role="status">
              {notice}
            </div>
          )}
          {(error || inheritedError) && (
            <div className="admin-alert admin-alert-error" role="alert">
              {error || inheritedError}
            </div>
          )}
          <form onSubmit={submit}>
            <Field label="Owner email">
              <input
                type="email"
                autoComplete="username"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@gmail.com"
              />
            </Field>
            <Field label="Admin password">
              <input
                type="password"
                autoComplete="current-password"
                required
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
              />
            </Field>
            <button
              className="admin-btn admin-login-submit"
              disabled={busy || !configured}
            >
              {busy ? 'Signing in…' : 'Sign in'}
              <ArrowUpRight size={18} />
            </button>
          </form>
          <p className="admin-login-privacy">
            <ShieldCheck size={14} /> Secure access for the academy owner only
          </p>
        </section>
        <small className="admin-login-copyright">
          © {new Date().getFullYear()} {ACADEMY.shortName}
        </small>
      </div>
    </main>
  );
}

function Modal({ title, children, onClose, busy = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="admin-dialog"
      aria-labelledby="admin-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="admin-dialog-header">
        <h2 id="admin-dialog-title">{title}</h2>
        <button
          className="admin-icon-btn"
          aria-label="Close dialog"
          disabled={busy}
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

function RecordEditor({ section, record, onClose, onSaved, onSessionExpired }) {
  const [form, setForm] = useState({
    ...record,
    achievementsText: (record.achievements || []).join('\n'),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const change = (key, value) =>
    setForm((previous) => ({ ...previous, [key]: value }));
  async function upload(file) {
    if (!file) return;
    setError('');
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      setError('Choose a JPEG, PNG, or WebP picture under 2 MB.');
      return;
    }
    setUploading(true);
    try {
      const data = await api('/api/admin/media', {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      });
      change('photo', data.url);
    } catch (failure) {
      setError(failure.message);
      if (failure.status === 401) onSessionExpired(failure);
    } finally {
      setUploading(false);
    }
  }
  async function submit(event) {
    event.preventDefault();
    if (busy || uploading) return;
    setBusy(true);
    setError('');
    try {
      await api(
        `/api/admin/content/${section}${record.id ? `/${record.id}` : ''}`,
        {
          method: record.id ? 'PATCH' : 'POST',
          body: JSON.stringify({
            ...form,
            achievements: form.achievementsText
              .split('\n')
              .map((value) => value.trim())
              .filter(Boolean),
          }),
        },
      );
      await onSaved();
    } catch (failure) {
      setError(failure.message);
      if (failure.status === 401) onSessionExpired(failure);
    } finally {
      setBusy(false);
    }
  }
  const input = (key, label, maxLength = 150, required = false, extra = {}) => (
    <Field label={label}>
      <input
        value={form[key] ?? ''}
        maxLength={maxLength}
        required={required}
        onChange={(event) => change(key, event.target.value)}
        {...extra}
      />
    </Field>
  );
  return (
    <Modal
      title={`${record.id ? 'Edit' : 'Add'} ${section === 'faculty' ? 'faculty member' : 'result & achiever'}`}
      onClose={onClose}
      busy={busy || uploading}
    >
      <form onSubmit={submit} className="admin-editor">
        <p className="admin-editor-intro">
          Your changes appear throughout the website after you save.
        </p>
        {error && (
          <div className="admin-alert admin-alert-error" role="alert">
            {error}
          </div>
        )}
        <fieldset disabled={busy || uploading}>
          <div className="admin-photo-picker">
            <PersonImage record={form} />
            <div>
              <label className="admin-upload-label">
                <ImagePlus size={16} />
                {uploading ? 'Uploading…' : 'Choose picture'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => upload(event.target.files?.[0])}
                />
              </label>
              <small>JPEG, PNG or WebP · up to 2 MB</small>
              {form.photo && (
                <button
                  type="button"
                  className="admin-text-btn"
                  onClick={() => change('photo', '')}
                >
                  Remove picture
                </button>
              )}
            </div>
          </div>
          <div className="admin-form-grid">
            {input(
              'name',
              section === 'faculty' ? 'Faculty name' : 'Student name',
              100,
              true,
            )}
            {section === 'faculty' ? (
              <>
                {input('role', 'Role / designation', 150, true)}
                {input('subject', 'Subject / teaching areas', 180, true)}
                {input('qualification', 'Qualifications', 200)}
                {input('experience', 'Experience')}
                {input('tag', 'Picture label / subject', 80)}
                {input('initials', 'Initials (picture fallback)', 5)}
                <Field label="Subject illustration">
                  <select
                    value={form.glyph}
                    onChange={(event) => change('glyph', event.target.value)}
                  >
                    {[
                      'founder',
                      'physics',
                      'chemistry',
                      'biology',
                      'mathematics',
                      'commerce',
                    ].map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </Field>
              </>
            ) : (
              <>
                {input('year', 'Result year', 4, true, {
                  inputMode: 'numeric',
                  pattern: '[0-9]{4}',
                })}
                <Field label="Stream / exam">
                  <input
                    list="admin-streams"
                    required
                    maxLength={100}
                    value={form.stream}
                    onChange={(event) => change('stream', event.target.value)}
                  />
                  <datalist id="admin-streams">
                    {RESULT_STREAMS.filter(
                      (option) => option.value !== 'all',
                    ).map((option) => (
                      <option key={option.value} value={option.value} />
                    ))}
                  </datalist>
                </Field>
                <Field label="Course">
                  <input
                    list="admin-courses"
                    maxLength={150}
                    value={form.course || ''}
                    onChange={(event) => change('course', event.target.value)}
                  />
                  <datalist id="admin-courses">
                    {COURSE_OPTIONS.map((value) => (
                      <option key={value} value={value} />
                    ))}
                  </datalist>
                </Field>
                {input(
                  'scoreDisplay',
                  'Score as displayed (e.g. 675 / 720)',
                  80,
                  true,
                )}
                <Field
                  label="Ranking score (0–100)"
                  hint="Use a comparable percentage or percentile. For marks, enter marks ÷ total × 100."
                >
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    step="0.0001"
                    value={form.numericScore}
                    onChange={(event) =>
                      change('numericScore', event.target.value)
                    }
                  />
                </Field>
                <div className="admin-span-two">
                  <Field
                    label="Achievements (one per line)"
                    hint="Up to 12 achievements, each under 200 characters."
                  >
                    <textarea
                      rows={4}
                      maxLength={2412}
                      value={form.achievementsText}
                      onChange={(event) =>
                        change('achievementsText', event.target.value)
                      }
                    />
                  </Field>
                </div>
              </>
            )}
            <Field
              label="Display order"
              hint="Lower numbers appear first; results are still ranked by score."
            >
              <input
                type="number"
                required
                min="0"
                max="10000"
                step="1"
                value={form.sortOrder ?? 0}
                onChange={(event) => change('sortOrder', event.target.value)}
              />
            </Field>
            {section === 'faculty' && (
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={Boolean(form.featured)}
                  onChange={(event) => change('featured', event.target.checked)}
                />
                <span>
                  Feature in the faculty spotlight
                  <small>Replaces the current spotlight selection.</small>
                </span>
              </label>
            )}
          </div>
        </fieldset>
        <div className="admin-dialog-footer">
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            disabled={busy || uploading}
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="admin-btn" disabled={busy || uploading}>
            <Check size={17} />
            {busy ? 'Saving…' : 'Save & publish'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function EmailSettings({ email, onChanged, onError }) {
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/api/admin/email', {
        method: 'POST',
        body: JSON.stringify({ newEmail, currentPassword }),
      });
      onChanged();
    } catch (failure) {
      setError(failure.message);
      if (failure.status === 401) onError(failure);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="admin-card admin-settings">
      <div className="admin-card-heading">
        <div>
          <h2>Change your email</h2>
          <p>Update the email address you use to sign in.</p>
        </div>
        <ShieldCheck size={27} />
      </div>
      <form onSubmit={submit}>
        {error && (
          <div className="admin-alert admin-alert-error" role="alert">
            {error}
          </div>
        )}
        <Field label="Current email">
          <input type="email" value={email} readOnly autoComplete="off" />
        </Field>
        <Field label="New email">
          <input
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            value={newEmail}
            onChange={(event) => setNewEmail(event.target.value)}
          />
        </Field>
        <Field label="Password to confirm email change">
          <input
            type="password"
            required
            maxLength={128}
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
        </Field>
        <p className="admin-settings-note">
          Changing your email signs out every active admin session. Sign in again
          with your new email and existing password.
        </p>
        <button className="admin-btn" disabled={busy}>
          {busy ? 'Updating...' : 'Update email'}
        </button>
      </form>
    </section>
  );
}

function PasswordSettings({ onChanged, onError }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (newPassword !== confirm) {
      setError('The new passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await api('/api/admin/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      onChanged();
    } catch (failure) {
      setError(failure.message);
      if (failure.status === 401) onError(failure);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="admin-card admin-settings">
      <div className="admin-card-heading">
        <div>
          <h2>Change your password</h2>
          <p>Choose a password used only for your admin account.</p>
        </div>
        <ShieldCheck size={27} />
      </div>
      <form onSubmit={submit}>
        {error && (
          <div className="admin-alert admin-alert-error" role="alert">
            {error}
          </div>
        )}
        <Field label="Current password">
          <input
            type="password"
            required
            autoComplete="current-password"
            maxLength={128}
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
        </Field>
        <Field
          label="New password"
          hint="Use 12–128 characters. A long, unique passphrase works well."
        >
          <input
            type="password"
            required
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
        </Field>
        <Field label="Confirm new password">
          <input
            type="password"
            required
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />
        </Field>
        <p className="admin-settings-note">
          Changing your password signs out every active admin session. Sign in
          again with the new password.
        </p>
        <button className="admin-btn" disabled={busy}>
          {busy ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </section>
  );
}

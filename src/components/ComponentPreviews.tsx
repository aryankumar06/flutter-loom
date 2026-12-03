import { useState, type FormEvent } from 'react';
import { Activity, ArrowRight, Check, Code2, LayoutGrid } from 'lucide-react';
import type { ComponentKind } from '../data/components';

export function ComponentPreview({ kind }: { kind: ComponentKind }) {
  if (kind === 'profile') {
    return <ProfileSurfacePreview />;
  }
  if (kind === 'checkout') {
    return <FocusedCheckoutPreview />;
  }
  return <QuietDashboardPreview />;
}

const DASHBOARD_SERIES = {
  '7d': {
    label: 'Last 7 days',
    metrics: [
      { label: 'Active screens', value: '12', detail: '3 responsive' },
      { label: 'Widget tokens', value: '36', detail: 'Material 3' },
      { label: 'Build budget', value: '60 fps', detail: '4.1 ms avg' },
    ],
    days: [
      { day: 'Mon', pct: 32, builds: 4 },
      { day: 'Tue', pct: 54, builds: 7 },
      { day: 'Wed', pct: 40, builds: 5 },
      { day: 'Thu', pct: 78, builds: 11 },
      { day: 'Fri', pct: 60, builds: 8 },
      { day: 'Sat', pct: 90, builds: 13 },
      { day: 'Sun', pct: 72, builds: 10 },
    ],
  },
  '30d': {
    label: 'Last 30 days',
    metrics: [
      { label: 'Active screens', value: '18', detail: '4 adaptive' },
      { label: 'Widget tokens', value: '48', detail: 'Material 3' },
      { label: 'Build budget', value: '60 fps', detail: '3.8 ms avg' },
    ],
    days: [
      { day: 'Mon', pct: 48, builds: 19 },
      { day: 'Tue', pct: 66, builds: 26 },
      { day: 'Wed', pct: 58, builds: 22 },
      { day: 'Thu', pct: 84, builds: 34 },
      { day: 'Fri', pct: 76, builds: 30 },
      { day: 'Sat', pct: 94, builds: 39 },
      { day: 'Sun', pct: 81, builds: 32 },
    ],
  },
} as const;

const WIDGET_SPECS = [
  { name: 'NavigationRail', layer: 'Shell', spec: '60px fixed · #0A203B' },
  { name: 'MetricSurface', layer: 'Card', spec: '1px hairline · #E2E6E6' },
  { name: 'RhythmChart', layer: 'Canvas', spec: '7 columns · 260ms ease' },
];

const ACTIVITY_ITEMS = [
  { id: '1', title: 'Updated NavigationRail spacing', time: '14m ago', status: 'Ready' },
  { id: '2', title: 'Synced ColorScheme tokens', time: '2h ago', status: 'Ready' },
  { id: '3', title: 'Verified 60 fps scroll budget', time: 'Yesterday', status: 'Verified' },
];

function QuietDashboardPreview() {
  const [navTab, setNavTab] = useState<'overview' | 'widgets' | 'activity'>('overview');
  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const [selectedDay, setSelectedDay] = useState<number>(5);
  const [exported, setExported] = useState(false);

  const series = DASHBOARD_SERIES[range];
  const activeDay = series.days[selectedDay];

  const handleExport = () => {
    setExported(true);
    window.setTimeout(() => setExported(false), 1800);
  };

  return (
    <div className="preview dashboard-preview">
      <div className="dashboard-sidebar" role="tablist" aria-label="Dashboard sections">
        <div className="mini-logo">FL</div>
        <div className="side-icons">
          <button
            type="button"
            role="tab"
            aria-selected={navTab === 'overview'}
            aria-label="Overview"
            className={navTab === 'overview' ? 'selected' : ''}
            onClick={() => setNavTab('overview')}
          >
            <LayoutGrid size={15} strokeWidth={1.6} />
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={navTab === 'widgets'}
            aria-label="Widgets"
            className={navTab === 'widgets' ? 'selected' : ''}
            onClick={() => setNavTab('widgets')}
          >
            <Code2 size={15} strokeWidth={1.6} />
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={navTab === 'activity'}
            aria-label="Activity"
            className={navTab === 'activity' ? 'selected' : ''}
            onClick={() => setNavTab('activity')}
          >
            <Activity size={15} strokeWidth={1.6} />
          </button>
        </div>
        <span className="side-bottom">AK</span>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-top">
          <span>Flutter Workspace · {series.label}</span>
          <div>
            <div className="range-switch" role="group" aria-label="Timeframe">
              <button
                type="button"
                className={range === '7d' ? 'is-selected' : ''}
                onClick={() => setRange('7d')}
              >
                7D
              </button>
              <button
                type="button"
                className={range === '30d' ? 'is-selected' : ''}
                onClick={() => setRange('30d')}
              >
                30D
              </button>
            </div>
            <span className="mini-avatar">AK</span>
          </div>
        </div>

        <div className="dashboard-greeting">
          <div>
            <span>{navTab === 'overview' ? 'Overview' : navTab === 'widgets' ? 'Widgets' : 'Activity'}</span>
            <h4>Good morning, Aryan.</h4>
          </div>
          <button type="button" onClick={handleExport}>
            {exported ? <Check size={11} strokeWidth={2} /> : null}
            {exported ? 'Snapshot saved' : 'Export snapshot'}
          </button>
        </div>

        {navTab === 'overview' && (
          <>
            <div className="metric-grid">
              {series.metrics.map((metric) => (
                <div key={metric.label}>
                  <span>{metric.label}</span>
                  <strong>{metric.value}</strong>
                  <small>{metric.detail}</small>
                </div>
              ))}
            </div>

            <div className="chart-card">
              <div>
                <div>
                  <span>Activity overview</span>
                  <strong>Weekly rhythm</strong>
                </div>
                <span className="chart-reading">
                  {activeDay.day}: {activeDay.builds} builds
                </span>
              </div>
              <div className="chart" role="group" aria-label="Weekly builds chart">
                {series.days.map((item, idx) => (
                  <button
                    key={item.day}
                    type="button"
                    aria-label={`${item.day}: ${item.builds} builds`}
                    aria-pressed={selectedDay === idx}
                    className={`chart-bar ${selectedDay === idx ? 'is-active' : ''}`}
                    style={{ height: `${item.pct}%` }}
                    onClick={() => setSelectedDay(idx)}
                  />
                ))}
              </div>
              <div className="chart-labels">
                {series.days.map((item, idx) => (
                  <span key={item.day} className={selectedDay === idx ? 'is-active' : ''}>
                    {item.day}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}

        {navTab === 'widgets' && (
          <div className="dashboard-subpanel">
            {WIDGET_SPECS.map((item) => (
              <div className="subpanel-row" key={item.name}>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.layer}</span>
                </div>
                <code>{item.spec}</code>
              </div>
            ))}
          </div>
        )}

        {navTab === 'activity' && (
          <div className="dashboard-subpanel">
            {ACTIVITY_ITEMS.map((item) => (
              <div className="subpanel-row" key={item.id}>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.time}</span>
                </div>
                <span className="subpanel-status">{item.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const PROFILE_STUDIES = [
  { id: 'rail', title: 'Nav Rail', detail: 'Adaptive Material 3 navigation rail', tone: '#d8d5ca' },
  { id: 'dive', title: 'Ocean Dive', detail: 'Pointer-captured swipe progression', tone: '#c2cbd0' },
  { id: 'tabs', title: 'Tab Surface', detail: 'Sliding hairline tab indicator', tone: '#9cafa9' },
  { id: 'sheet', title: 'Order Sheet', detail: 'Focused form & summary lockup', tone: '#d5b38e' },
] as const;

function ProfileSurfacePreview() {
  const [activeTab, setActiveTab] = useState<'collected' | 'about'>('collected');
  const [selectedStudy, setSelectedStudy] = useState<string>(PROFILE_STUDIES[0].id);
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState('Aryan Kumar');
  const [roleTitle, setRoleTitle] = useState('Flutter UI Architect');
  const [draftName, setDraftName] = useState(displayName);
  const [draftRole, setDraftRole] = useState(roleTitle);

  const activeStudy = PROFILE_STUDIES.find((s) => s.id === selectedStudy) ?? PROFILE_STUDIES[0];

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    if (draftName.trim()) setDisplayName(draftName.trim());
    if (draftRole.trim()) setRoleTitle(draftRole.trim());
    setIsEditing(false);
  };

  return (
    <div className="preview profile-preview">
      <div className="preview-topline">
        <span>flutter loom / profile</span>
        <span>02 / 03</span>
      </div>

      <div className="profile-main">
        <div className="avatar">
          {displayName
            .split(/\s+/)
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase() || 'AK'}
        </div>

        {isEditing ? (
          <form className="profile-edit-form" onSubmit={handleSave}>
            <input
              type="text"
              value={draftRole}
              aria-label="Role title"
              onChange={(e) => setDraftRole(e.target.value)}
            />
            <input
              type="text"
              value={draftName}
              aria-label="Display name"
              onChange={(e) => setDraftName(e.target.value)}
            />
            <div className="profile-edit-actions">
              <button className="preview-small-button is-primary" type="submit">
                Save
              </button>
              <button
                className="preview-small-button"
                type="button"
                onClick={() => {
                  setDraftName(displayName);
                  setDraftRole(roleTitle);
                  setIsEditing(false);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="profile-name">
              <span>{roleTitle}</span>
              <strong>{displayName}</strong>
            </div>
            <button
              className="preview-small-button"
              type="button"
              onClick={() => {
                setDraftName(displayName);
                setDraftRole(roleTitle);
                setIsEditing(true);
              }}
            >
              Edit profile
            </button>
          </>
        )}
      </div>

      <div className="profile-rule" />

      <div className="profile-stats">
        <div>
          <strong>04</strong>
          <span>Studies</span>
        </div>
        <div>
          <strong>03</strong>
          <span>Published</span>
        </div>
        <div>
          <strong>M3</strong>
          <span>System</span>
        </div>
      </div>

      <div className="profile-tabs" role="tablist" aria-label="Profile tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'collected'}
          className={activeTab === 'collected' ? 'active' : ''}
          onClick={() => setActiveTab('collected')}
        >
          Collected
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'about'}
          className={activeTab === 'about' ? 'active' : ''}
          onClick={() => setActiveTab('about')}
        >
          About
        </button>
        <span
          className="tab-rule"
          style={{ transform: activeTab === 'about' ? 'translateX(84px)' : 'translateX(0)' }}
        />
      </div>

      {activeTab === 'collected' ? (
        <>
          <div className="profile-grid">
            {PROFILE_STUDIES.map((study) => (
              <button
                key={study.id}
                type="button"
                aria-pressed={selectedStudy === study.id}
                className={`profile-tile ${selectedStudy === study.id ? 'is-selected' : ''}`}
                style={{ backgroundColor: study.tone }}
                onClick={() => setSelectedStudy(study.id)}
              >
                <span>{study.title}</span>
              </button>
            ))}
          </div>
          <p className="profile-study-caption">
            {activeStudy.title} — {activeStudy.detail}
          </p>
        </>
      ) : (
        <div className="profile-about-panel">
          <p>
            Independent Flutter UI study focused on quiet spacing, responsive layout constraints,
            and readable Material 3 surfaces.
          </p>
        </div>
      )}
    </div>
  );
}

function FocusedCheckoutPreview() {
  const [billing, setBilling] = useState<'annual' | 'monthly'>('annual');
  const [email, setEmail] = useState('aryan@flutterloom.dev');
  const [card, setCard] = useState('4242 •••• •••• 4242');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const total = billing === 'annual' ? '$48.00' : '$6.00';

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (card.replace(/\s+/g, '').length < 8) {
      setError('Enter valid card details.');
      return;
    }
    setError('');
    setConfirmed(true);
  };

  return (
    <div className="preview checkout-preview">
      <div className="preview-topline">
        <span>flutter loom / checkout</span>
        <span>03 / 03</span>
      </div>

      <div className="checkout-head">
        <span className="back-chevron" aria-hidden="true">
          ‹
        </span>
        <div>
          <span>{confirmed ? 'Order complete' : 'Almost there'}</span>
          <strong>{confirmed ? 'Receipt sent' : 'Complete your order'}</strong>
        </div>
      </div>

      <div className="checkout-body">
        <div className="checkout-summary">
          <span>Order summary</span>
          <strong>{billing === 'annual' ? 'Flutter Loom annual' : 'Flutter Loom monthly'}</strong>
          <small>Full Dart component source & prompts</small>

          <div className="billing-toggle" role="group" aria-label="Billing interval">
            <button
              type="button"
              className={billing === 'annual' ? 'is-selected' : ''}
              onClick={() => {
                setBilling('annual');
                setConfirmed(false);
              }}
            >
              Annual
            </button>
            <button
              type="button"
              className={billing === 'monthly' ? 'is-selected' : ''}
              onClick={() => {
                setBilling('monthly');
                setConfirmed(false);
              }}
            >
              Monthly
            </button>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <strong>{total}</strong>
          </div>
        </div>

        {confirmed ? (
          <div className="checkout-confirmed">
            <p>Confirmation sent to {email}.</p>
            <button type="button" onClick={() => setConfirmed(false)}>
              Modify order
            </button>
          </div>
        ) : (
          <form className="checkout-form" onSubmit={handleSubmit} noValidate>
            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
              />
            </label>
            <label>
              Card details
              <input
                type="text"
                value={card}
                onChange={(e) => {
                  setCard(e.target.value);
                  if (error) setError('');
                }}
              />
            </label>
            {error && <span className="checkout-error">{error}</span>}
            <button type="submit">
              Confirm purchase <ArrowRight size={14} strokeWidth={1.7} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

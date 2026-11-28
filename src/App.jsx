import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { buildQuoteUrl, buildTooltipLines, STATUS_LABEL } from '../mock-server/grid.js';
import './styles.css';

const LEGEND = [
  { key: 'leased', label: 'LEASED', hint: 'solid fill + text' },
  { key: 'vacant', label: 'VACANT', hint: 'hollow dot + text' },
  { key: 'reserved', label: 'RESERVED', hint: 'crosshatch + text' },
  { key: 'non-leasable', label: 'NON-LEASEABLE', hint: 'dense hatch + text' },
  { key: 'expiring', label: 'EXPIRING <= 30D', hint: 'diagonal stripe' },
  { key: 'pending', label: 'PENDING START', hint: 'corner badge' }
];

function MiniBar({ counts }) {
  const entries = [
    { key: 'leased', short: 'L', value: counts.leased },
    { key: 'pending', short: 'P', value: counts.pending },
    { key: 'reserved', short: 'R', value: counts.reserved },
    { key: 'vacant', short: 'V', value: counts.vacant }
  ].filter((item) => item.value > 0);
  const total = entries.reduce((sum, item) => sum + item.value, 0) || 1;
  return (
    <div className="mini-bar" data-testid="mini-bar" aria-label="Workstation status counts">
      {entries.map((item) => (
        <span
          key={item.key}
          className={`mini-bar__part mini-bar__part--${item.key}`}
          style={{ width: `${(item.value / total) * 100}%` }}
          title={`${STATUS_LABEL[item.key]}: ${item.value}`}
          data-testid={`mini-${item.key}`}
        >
          {item.short}{item.value}
        </span>
      ))}
    </div>
  );
}

function QuoteStub() {
  const unitId = new URLSearchParams(window.location.search).get('unitId') || '';
  return (
    <main className="quote-stub">
      <h1>Quote editor stub</h1>
      <p>The unit is preselected for the quote draft.</p>
      <p data-testid="preselected-unit">{unitId}</p>
      <a href="/sales/space-status">Back to floor view</a>
    </main>
  );
}

function SpaceStatus() {
  const [meta, setMeta] = useState(null);
  const [clubId, setClubId] = useState('');
  const [buildingId, setBuildingId] = useState('');
  const [floor, setFloor] = useState('F12');
  const [date, setDate] = useState('');
  const [grid, setGrid] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);
  const [leadId, setLeadId] = useState('');
  const [days, setDays] = useState(14);
  const [reserveResult, setReserveResult] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/meta')
      .then((res) => res.json())
      .then((payload) => {
        setMeta(payload);
        setClubId(payload.clubs[0].id);
        const firstBuilding = payload.buildings.find((b) => b.clubId === payload.clubs[0].id);
        setBuildingId(firstBuilding.id);
        const floors = payload.floors.find((f) => f.id === firstBuilding.id).floors;
        setFloor(floors.includes('F12') ? 'F12' : floors[0]);
        setDate(payload.today);
        setLeadId(payload.leads[0].id);
      })
      .catch((err) => setError(err.message));
  }, []);

  const buildings = useMemo(
    () => (meta ? meta.buildings.filter((b) => b.clubId === clubId) : []),
    [meta, clubId]
  );
  const floors = useMemo(
    () => (meta ? (meta.floors.find((f) => f.id === buildingId)?.floors || []) : []),
    [meta, buildingId]
  );

  const loadGrid = useCallback(async () => {
    if (!clubId || !buildingId || !floor || !date) return;
    const params = new URLSearchParams({ clubId, buildingId, floor, date });
    const res = await fetch(`/api/grid?${params}`);
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Unable to load grid');
    setGrid(payload);
  }, [clubId, buildingId, floor, date]);

  useEffect(() => {
    loadGrid().catch((err) => setError(err.message));
  }, [loadGrid]);

  const changeClub = (nextClubId) => {
    setClubId(nextClubId);
    const nextBuilding = meta.buildings.find((b) => b.clubId === nextClubId);
    setBuildingId(nextBuilding.id);
    const nextFloors = meta.floors.find((f) => f.id === nextBuilding.id).floors;
    setFloor(nextFloors.includes('F12') ? 'F12' : nextFloors[0]);
  };

  const changeBuilding = (nextBuildingId) => {
    setBuildingId(nextBuildingId);
    const nextFloors = meta.floors.find((f) => f.id === nextBuildingId).floors;
    setFloor(nextFloors.includes('F12') ? 'F12' : nextFloors[0]);
  };

  const openUnit = (unit) => {
    setSelected(unit);
    setReserveResult('');
  };

  const submitReservation = async () => {
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ unitId: selected.id, leadId, days: Number(days), date })
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Reservation failed');
      setReserveResult(
        `Reservation ${payload.id} created for ${payload.leadName} until ${payload.expiresAt}`
      );
      await loadGrid();
    } catch (err) {
      setError(err.message);
    }
  };

  if (error && !grid) return <main className="app"><p className="error">{error}</p></main>;

  const summary = grid?.summary;
  const units = grid?.units || [];

  return (
    <main className="app" data-testid="space-status">
      <header className="topbar">
        <h1>Room status · floor grid</h1>
        <div className="filters">
          <label>Club
            <select data-testid="club-select" value={clubId} onChange={(e) => changeClub(e.target.value)}>
              {meta?.clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>Building
            <select data-testid="building-select" value={buildingId} onChange={(e) => changeBuilding(e.target.value)}>
              {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </label>
          <label>Date
            <input
              type="date"
              data-testid="date-input"
              value={date}
              min={meta?.today}
              max={meta?.maxDate}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        </div>
      </header>

      <nav className="floors" data-testid="floor-tabs" aria-label="Floor tabs">
        {floors.map((item) => (
          <button
            key={item}
            type="button"
            data-testid={`floor-${item}`}
            className={item === floor ? 'active' : ''}
            onClick={() => setFloor(item)}
          >
            {item}
          </button>
        ))}
      </nav>

      <section className="cards" data-testid="summary-cards">
        <article className="card card--primary">
          <span className="card__title">Workstation occupancy · active lease</span>
          <strong data-testid="active-occupancy">{summary?.activeOccupancy || '0/0'}</strong>
        </article>
        <article className="card card--primary">
          <span className="card__title">Workstation occupancy · contracted</span>
          <strong data-testid="contracted-occupancy">{summary?.contractedOccupancy || '0/0'}</strong>
        </article>
        {[
          ['activeLeases', 'Active leases'],
          ['pendingLeaseStarts', 'Pending lease starts'],
          ['reserved', 'Reserved'],
          ['vacant', 'Vacant'],
          ['expiringWithin30Days', 'Expiring in 30 days']
        ].map(([key, label]) => (
          <article className="card" key={key}>
            <span className="card__title">{label}</span>
            <strong data-testid={`stat-${key}`}>{summary ? summary[key] : 0}</strong>
          </article>
        ))}
      </section>

      <aside className="legend" data-testid="legend" aria-label="Status legend">
        <h2>Legend</h2>
        {LEGEND.map((item) => (
          <div className="legend__row" key={item.key}>
            <span className={`legend__swatch legend__swatch--${item.key}`} aria-hidden="true" />
            <span className="legend__text">{item.label}</span>
            <small>{item.hint}</small>
          </div>
        ))}
      </aside>

      <section className="plan-wrap">
        <div className="plan" data-testid="floor-plan" data-floor={floor}>
          {units.map((unit) => (
            <div
              key={unit.id}
              role="button"
              tabIndex={0}
              data-testid={`unit-${unit.unit_no}`}
              data-unit-id={unit.id}
              data-status={unit.status}
              data-expiring={unit.expiringSoon ? 'true' : 'false'}
              className={`cell cell--${unit.status}${unit.expiringSoon ? ' cell--expiring' : ''}`}
              style={{
                gridColumn: `${unit.plan_x + 1} / span ${unit.plan_w}`,
                gridRow: `${unit.plan_y + 1} / span ${unit.plan_h}`
              }}
              onClick={() => openUnit(unit)}
              onKeyDown={(e) => { if (e.key === 'Enter') openUnit(unit); }}
              onMouseEnter={(e) => setHovered({
                x: e.clientX, y: e.clientY, lines: buildTooltipLines(unit, 'advisor')
              })}
              onMouseMove={(e) => setHovered((prev) => prev && { ...prev, x: e.clientX, y: e.clientY })}
              onMouseLeave={() => setHovered(null)}
            >
              <span className="cell__label">{unit.statusLabel}</span>
              <span className="cell__no">{unit.unit_no}</span>
              <span className="cell__ws">{unit.workstation_count} ws</span>
              {unit.kind === 'workstation-area' && <MiniBar counts={unit.counts} />}
              {unit.expiringSoon && (
                <span className="cell__stripe-tag" data-testid={`expiring-${unit.unit_no}`}>
                  EXPIRING IN 30D
                </span>
              )}
              {unit.pendingStart && (
                <span className="cell__badge" data-testid={`pending-${unit.unit_no}`}>
                  PENDING START
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {hovered && (
        <div
          className="tooltip"
          data-testid="tooltip"
          style={{ left: Math.min(hovered.x + 14, window.innerWidth - 300), top: hovered.y + 14 }}
        >
          {hovered.lines.map((line) => <div key={line}>{line}</div>)}
        </div>
      )}

      {selected && (
        <div className="drawer-backdrop" onClick={() => setSelected(null)}>
          <aside className="drawer" data-testid="drawer" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="drawer__close" data-testid="drawer-close" onClick={() => setSelected(null)}>
              Close
            </button>
            <h2>{selected.unit_no} · {selected.type}</h2>
            <p>Status: <strong>{selected.statusLabel}</strong> · Workstations: {selected.workstation_count}</p>
            <h3>Workstation details</h3>
            <ul data-testid="workstation-list">
              {selected.segments.filter((s) => s.count > 0).map((s, index) => (
                <li key={`${s.effective}-${index}`}>
                  {STATUS_LABEL[s.effective]} × {s.count}
                  {s.companyName ? ` · ${s.companyName}` : ''}
                  {s.endDate ? ` · until ${s.endDate}` : ''}
                  {s.owner === 'others' ? ' · third-party hold' : ''}
                </li>
              ))}
            </ul>
            {selected.status === 'vacant' && (
              <div className="drawer__actions">
                <h3>Vacant actions</h3>
                <label>Lead
                  <select data-testid="lead-select" value={leadId} onChange={(e) => setLeadId(e.target.value)}>
                    {meta?.leads.map((lead) => (
                      <option key={lead.id} value={lead.id}>{lead.name} · {lead.company}</option>
                    ))}
                  </select>
                </label>
                <label>Days
                  <input
                    type="number"
                    min="1"
                    max="180"
                    data-testid="days-input"
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                  />
                </label>
                <button type="button" data-testid="reserve-submit" onClick={submitReservation}>
                  Reserve for My Lead
                </button>
                <a className="button-link" data-testid="quote-link" href={buildQuoteUrl(selected.id)}>
                  Quote This Unit
                </a>
                {reserveResult && <p className="success" data-testid="reserve-result">{reserveResult}</p>}
              </div>
            )}
          </aside>
        </div>
      )}
      {error && <p className="error" data-testid="error">{error}</p>}
    </main>
  );
}

export default function App() {
  if (window.location.pathname.startsWith('/sales/quote')) return <QuoteStub />;
  return <SpaceStatus />;
}

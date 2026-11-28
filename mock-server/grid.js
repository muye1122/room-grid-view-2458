// In-memory fictional data layer for the room status floor grid.
// No real personal or company information is used.

const DAY_MS = 24 * 60 * 60 * 1000;
export const STATUS_LABEL = Object.freeze({
  leased: 'LEASED',
  vacant: 'VACANT',
  reserved: 'RESERVED',
  'non-leasable': 'NON-LEASEABLE',
  pending: 'PENDING START'
});

export function dateKey(input = new Date()) {
  const d = input instanceof Date ? input : new Date(input);
  return d.toISOString().slice(0, 10);
}

export function addDays(key, amount) {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + amount);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(from, to) {
  return Math.round((new Date(`${to}T00:00:00Z`) - new Date(`${from}T00:00:00Z`)) / DAY_MS);
}

export function isDateAllowed(key, today = dateKey()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(key))) return false;
  const delta = daysBetween(today, key);
  return delta >= 0 && delta <= 180;
}

const uuid = (tail) => `00000000-0000-4000-8000-${String(tail).padStart(12, '0')}`;
const TODAY = dateKey();

export const META = Object.freeze({
  clubs: [
    { id: 'club-north', name: 'North Club' },
    { id: 'club-river', name: 'River Club' }
  ],
  buildings: [
    { id: 'bld-a', clubId: 'club-north', name: 'Building A' },
    { id: 'bld-b', clubId: 'club-river', name: 'Building B' }
  ],
  floors: [
    { id: 'bld-a', floors: ['F11', 'F12', 'F13'] },
    { id: 'bld-b', floors: ['F08'] }
  ],
  leads: [
    { id: 'lead-01', name: 'J. Alder', company: 'Fictional Prospect One' },
    { id: 'lead-02', name: 'M.ROWAN', company: 'Fictional Prospect Two' },
    { id: 'lead-03', name: 'S. Lark', company: 'Fictional Prospect Three' }
  ]
});

const segment = (status, count, extra = {}) => ({ status, count, ...extra });

// Plan coordinates use an 18 x 14 CSS grid on every floor.
export const UNITS = [
  {
    id: uuid(1201), org_id: uuid(1), site_id: uuid(10),
    clubId: 'club-north', buildingId: 'bld-a', floor: 'F12',
    unit_no: 'A-1201', type: 'Workstation area', kind: 'workstation-area',
    workstation_count: 24, plan_x: 1, plan_y: 1, plan_w: 6, plan_h: 4,
    nonLeasableReason: null,
    segments: [segment('leased', 24, {
      companyName: 'Northstar Labs LLC',
      startDate: addDays(TODAY, -90), endDate: addDays(TODAY, 12)
    })]
  },
  {
    id: uuid(1202), org_id: uuid(1), site_id: uuid(10),
    clubId: 'club-north', buildingId: 'bld-a', floor: 'F12',
    unit_no: 'A-1202', type: 'Workstation area', kind: 'workstation-area',
    workstation_count: 16, plan_x: 8, plan_y: 1, plan_w: 5, plan_h: 4,
    nonLeasableReason: null,
    segments: [
      segment('leased', 10, {
        companyName: 'Willow Trading Co.',
        startDate: addDays(TODAY, -40), endDate: addDays(TODAY, 150)
      }),
      segment('reserved', 6, {
        owner: 'others', counterpartyName: 'Hidden Bay Ventures',
        reservedFrom: addDays(TODAY, -2), expiresAt: addDays(TODAY, 9)
      })
    ]
  },
  {
    id: uuid(1203), org_id: uuid(1), site_id: uuid(10),
    clubId: 'club-north', buildingId: 'bld-a', floor: 'F12',
    unit_no: 'A-1203', type: 'Private office', kind: 'private-office',
    workstation_count: 8, plan_x: 14, plan_y: 1, plan_w: 4, plan_h: 4,
    nonLeasableReason: null,
    segments: [segment('reserved', 8, {
      owner: 'others', counterpartyName: 'Quiet Capital Partners',
      reservedFrom: addDays(TODAY, -3), expiresAt: addDays(TODAY, 20)
    })]
  },
  {
    id: uuid(1204), org_id: uuid(1), site_id: uuid(10),
    clubId: 'club-north', buildingId: 'bld-a', floor: 'F12',
    unit_no: 'A-1204', type: 'Workstation area', kind: 'workstation-area',
    workstation_count: 12, plan_x: 1, plan_y: 6, plan_w: 5, plan_h: 4,
    nonLeasableReason: null,
    segments: [segment('pending', 12, {
      companyName: 'Cedar Partners',
      startDate: addDays(TODAY, 15), endDate: addDays(TODAY, 300)
    })]
  },
  {
    id: uuid(1205), org_id: uuid(1), site_id: uuid(10),
    clubId: 'club-north', buildingId: 'bld-a', floor: 'F12',
    unit_no: 'A-1205', type: 'Workstation area', kind: 'workstation-area',
    workstation_count: 20, plan_x: 7, plan_y: 6, plan_w: 6, plan_h: 4,
    nonLeasableReason: null,
    segments: [segment('vacant', 20)]
  },
  {
    id: uuid(1206), org_id: uuid(1), site_id: uuid(10),
    clubId: 'club-north', buildingId: 'bld-a', floor: 'F12',
    unit_no: 'A-1206', type: 'Building facility', kind: 'facility',
    workstation_count: 0, plan_x: 14, plan_y: 6, plan_w: 4, plan_h: 4,
    nonLeasableReason: 'Fire exit and electrical room',
    segments: [segment('non-leasable', 0, { reason: 'Fire exit and electrical room' })]
  },
  {
    id: uuid(1207), org_id: uuid(1), site_id: uuid(10),
    clubId: 'club-north', buildingId: 'bld-a', floor: 'F12',
    unit_no: 'A-1207', type: 'Workstation area', kind: 'workstation-area',
    workstation_count: 16, plan_x: 1, plan_y: 11, plan_w: 7, plan_h: 3,
    nonLeasableReason: null,
    segments: [
      segment('leased', 6, {
        companyName: 'Orion Design Studio',
        startDate: addDays(TODAY, -100), endDate: addDays(TODAY, 200)
      }),
      segment('reserved', 4, {
        owner: 'others', counterpartyName: 'Secret Tenant Holdings',
        reservedFrom: addDays(TODAY, -1), expiresAt: addDays(TODAY, 5)
      }),
      segment('vacant', 6)
    ]
  },
  {
    id: uuid(1208), org_id: uuid(1), site_id: uuid(10),
    clubId: 'club-north', buildingId: 'bld-a', floor: 'F12',
    unit_no: 'A-1208', type: 'Private office', kind: 'private-office',
    workstation_count: 6, plan_x: 9, plan_y: 11, plan_w: 5, plan_h: 3,
    nonLeasableReason: null,
    segments: [segment('leased', 6, {
      companyName: 'Bluebird Research',
      startDate: addDays(TODAY, -15), endDate: addDays(TODAY, 45)
    })]
  },
  {
    id: uuid(1101), org_id: uuid(1), site_id: uuid(10),
    clubId: 'club-north', buildingId: 'bld-a', floor: 'F11',
    unit_no: 'A-1101', type: 'Workstation area', kind: 'workstation-area',
    workstation_count: 18, plan_x: 1, plan_y: 1, plan_w: 8, plan_h: 5,
    nonLeasableReason: null,
    segments: [segment('leased', 18, {
      companyName: 'Harborlight Media',
      startDate: addDays(TODAY, -60), endDate: addDays(TODAY, 80)
    })]
  },
  {
    id: uuid(1102), org_id: uuid(1), site_id: uuid(10),
    clubId: 'club-north', buildingId: 'bld-a', floor: 'F11',
    unit_no: 'A-1102', type: 'Workstation area', kind: 'workstation-area',
    workstation_count: 14, plan_x: 10, plan_y: 1, plan_w: 7, plan_h: 5,
    nonLeasableReason: null,
    segments: [segment('vacant', 14)]
  },
  {
    id: uuid(1301), org_id: uuid(1), site_id: uuid(10),
    clubId: 'club-north', buildingId: 'bld-a', floor: 'F13',
    unit_no: 'A-1301', type: 'Private office', kind: 'private-office',
    workstation_count: 9, plan_x: 2, plan_y: 2, plan_w: 6, plan_h: 5,
    nonLeasableReason: null,
    segments: [segment('leased', 9, {
      companyName: 'Silverpine Advisory',
      startDate: addDays(TODAY, -30), endDate: addDays(TODAY, 21)
    })]
  },
  {
    id: uuid(1302), org_id: uuid(1), site_id: uuid(10),
    clubId: 'club-north', buildingId: 'bld-a', floor: 'F13',
    unit_no: 'A-1302', type: 'Building facility', kind: 'facility',
    workstation_count: 0, plan_x: 9, plan_y: 2, plan_w: 5, plan_h: 5,
    nonLeasableReason: 'Stairwell and storage',
    segments: [segment('non-leasable', 0, { reason: 'Stairwell and storage' })]
  },
  {
    id: uuid(801), org_id: uuid(2), site_id: uuid(20),
    clubId: 'club-river', buildingId: 'bld-b', floor: 'F08',
    unit_no: 'B-0801', type: 'Workstation area', kind: 'workstation-area',
    workstation_count: 22, plan_x: 1, plan_y: 2, plan_w: 8, plan_h: 5,
    nonLeasableReason: null,
    segments: [segment('leased', 22, {
      companyName: 'Meadowline Ventures',
      startDate: addDays(TODAY, -70), endDate: addDays(TODAY, 100)
    })]
  },
  {
    id: uuid(802), org_id: uuid(2), site_id: uuid(20),
    clubId: 'club-river', buildingId: 'bld-b', floor: 'F08',
    unit_no: 'B-0802', type: 'Workstation area', kind: 'workstation-area',
    workstation_count: 10, plan_x: 10, plan_y: 2, plan_w: 6, plan_h: 5,
    nonLeasableReason: null,
    segments: [segment('reserved', 10, {
      owner: 'others', counterpartyName: 'Hidden Ridge Group',
      reservedFrom: addDays(TODAY, -1), expiresAt: addDays(TODAY, 14)
    })]
  }
];

const RESERVATIONS = [];

function effectiveStatus(seg, asOf) {
  if (seg.status === 'non-leasable') return 'non-leasable';
  if (seg.status === 'leased') {
    if (asOf < seg.startDate) return 'pending';
    if (asOf > seg.endDate) return 'vacant';
    return 'leased';
  }
  if (seg.status === 'pending') {
    if (asOf >= seg.startDate && asOf <= seg.endDate) return 'leased';
    if (asOf > seg.endDate) return 'vacant';
    return 'pending';
  }
  if (seg.status === 'reserved') {
    if (asOf >= (seg.reservedFrom || addDays(asOf, -1)) && asOf <= seg.expiresAt) return 'reserved';
    return 'vacant';
  }
  return 'vacant';
}

export function computeUnit(unit, asOf = dateKey()) {
  const counts = { leased: 0, vacant: 0, reserved: 0, pending: 0, 'non-leasable': 0 };
  const resolved = unit.segments.map((seg) => {
    const state = effectiveStatus(seg, asOf);
    counts[state] += seg.count;
    return { ...seg, effective: state };
  });

  const activeRes = RESERVATIONS.find(
    (r) => r.unitId === unit.id && asOf >= r.startDate && asOf <= r.expiresAt && !r.cancelled
  );
  if (activeRes) {
    const take = Math.min(activeRes.workstations, counts.vacant);
    counts.vacant -= take;
    counts.reserved += take;
    resolved.push(segment('reserved', take, {
      owner: 'me', leadName: activeRes.leadName,
      reservedFrom: activeRes.startDate, expiresAt: activeRes.expiresAt, effective: 'reserved'
    }));
  }

  let status = 'vacant';
  if (unit.nonLeasableReason) status = 'non-leasable';
  else if (counts.leased > 0) status = 'leased';
  else if (counts.pending > 0) status = 'pending';
  else if (counts.reserved > 0) status = 'reserved';

  const expiringSegment = resolved.find(
    (seg) => seg.effective === 'leased' &&
      daysBetween(asOf, seg.endDate) >= 0 && daysBetween(asOf, seg.endDate) <= 30
  );

  return {
    id: unit.id,
    org_id: unit.org_id,
    site_id: unit.site_id,
    unit_no: unit.unit_no,
    type: unit.type,
    kind: unit.kind,
    workstation_count: unit.workstation_count,
    plan_x: unit.plan_x, plan_y: unit.plan_y, plan_w: unit.plan_w, plan_h: unit.plan_h,
    clubId: unit.clubId, buildingId: unit.buildingId, floor: unit.floor,
    status,
    statusLabel: STATUS_LABEL[status],
    counts,
    segments: resolved,
    expiringSoon: Boolean(expiringSegment),
    expiryDate: expiringSegment ? expiringSegment.endDate : null,
    pendingStart: counts.pending > 0,
    nonLeasableReason: unit.nonLeasableReason,
    legend: unit
  };
}

// Tooltip copy. Counterparty names for reservations owned by others are never exposed.
export function buildTooltipLines(unitView, viewerRole = 'advisor') {
  const lines = [
    `Unit ${unitView.unit_no}`,
    `Type: ${unitView.type}`,
    `Workstations: ${unitView.workstation_count}`,
    `Status: ${STATUS_LABEL[unitView.status]}`
  ];
  if (unitView.status === 'leased') {
    const seg = unitView.segments.find((s) => s.effective === 'leased');
    if (seg) lines.push(`Leased to ${seg.companyName}`, `Expiry date: ${seg.endDate}`);
  } else if (unitView.status === 'reserved') {
    const mine = unitView.segments.find((s) => s.effective === 'reserved' && s.owner === 'me');
    if (mine) lines.push(`Reserved for ${mine.leadName}`);
    else lines.push('Reserved by others');
  } else if (unitView.status === 'pending') {
    const seg = unitView.segments.find((s) => s.effective === 'pending');
    if (seg) lines.push(`Pending lease start: ${seg.companyName}`, `Start date: ${seg.startDate}`);
  } else if (unitView.status === 'non-leasable') {
    lines.push(`Reason: ${unitView.nonLeasableReason}`);
  } else {
    lines.push('Available for reservation');
  }
  if (viewerRole === 'advisor' && unitView.status === 'reserved') {
    return lines.filter((line) => line === 'Reserved by others' || !line.includes('counterparty'));
  }
  return lines;
}

export function buildQuoteUrl(unitId) {
  return `/sales/quote?unitId=${encodeURIComponent(unitId)}`;
}

export function getMeta() {
  return {
    clubs: META.clubs,
    buildings: META.buildings,
    floors: META.floors,
    leads: META.leads,
    today: dateKey(),
    maxDate: addDays(dateKey(), 180)
  };
}

export function getGrid({ clubId, buildingId, floor, date = dateKey() } = {}) {
  const units = UNITS
    .filter((u) => (!clubId || u.clubId === clubId)
      && (!buildingId || u.buildingId === buildingId)
      && (!floor || u.floor === floor))
    .map((u) => computeUnit(u, date));

  const total = units.reduce((sum, u) => sum + (u.nonLeasableReason ? 0 : u.workstation_count), 0);
  const leased = units.reduce((sum, u) => sum + u.counts.leased, 0);
  const pending = units.reduce((sum, u) => sum + u.counts.pending, 0);
  const reserved = units.reduce((sum, u) => sum + u.counts.reserved, 0);
  const vacant = units.reduce((sum, u) => sum + u.counts.vacant, 0);
  const expiring = units.filter((u) => u.expiringSoon)
    .reduce((sum, u) => sum + u.counts.leased, 0);

  return {
    date,
    units,
    summary: {
      totalWorkstations: total,
      activeLeaseWorkstations: leased,
      contractedWorkstations: leased + pending + reserved,
      activeOccupancy: `${leased}/${total}`,
      contractedOccupancy: `${leased + pending + reserved}/${total}`,
      activeLeases: units.filter((u) => u.status === 'leased').length,
      pendingLeaseStarts: pending,
      reserved,
      vacant,
      expiringWithin30Days: expiring
    }
  };
}

export function createReservation({ unitId, leadId, days, date = dateKey() }) {
  const unit = UNITS.find((u) => u.id === unitId);
  if (!unit) throw Object.assign(new Error('Unit not found'), { code: 404 });
  const lead = META.leads.find((l) => l.id === leadId);
  if (!lead) throw Object.assign(new Error('Lead not found'), { code: 400 });
  const amount = Number(days);
  if (!Number.isInteger(amount) || amount < 1 || amount > 180) {
    throw Object.assign(new Error('Days must be an integer from 1 to 180'), { code: 400 });
  }
  if (computeUnit(unit, date).status !== 'vacant') {
    throw Object.assign(new Error('Unit is not vacant on the selected date'), { code: 409 });
  }
  const record = {
    id: uuid(9000 + RESERVATIONS.length + 1),
    org_id: unit.org_id,
    site_id: unit.site_id,
    unitId,
    leadId,
    leadName: lead.name,
    workstations: unit.workstation_count,
    startDate: date,
    expiresAt: addDays(date, amount),
    created_at: new Date().toISOString(),
    created_by: 'advisor',
    updated_at: new Date().toISOString(),
    deleted_at: null,
    cancelled: false
  };
  RESERVATIONS.push(record);
  return record;
}

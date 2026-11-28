import { Router } from 'express';
import {
  createReservation,
  dateKey,
  getGrid,
  getMeta,
  isDateAllowed
} from './grid.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'room-grid-mock', date: dateKey() });
});

apiRouter.get('/meta', (_req, res) => {
  res.json(getMeta());
});

apiRouter.get('/grid', (req, res) => {
  const date = req.query.date || dateKey();
  if (!isDateAllowed(date)) {
    return res.status(400).json({ error: 'Date must be today or within the next 180 days' });
  }
  res.json(getGrid({
    clubId: req.query.clubId,
    buildingId: req.query.buildingId,
    floor: req.query.floor,
    date
  }));
});

apiRouter.post('/reservations', (req, res) => {
  try {
    const { unitId, leadId, days, date } = req.body || {};
    const effectiveDate = date || dateKey();
    if (!isDateAllowed(effectiveDate)) {
      return res.status(400).json({ error: 'Date must be today or within the next 180 days' });
    }
    const record = createReservation({ unitId, leadId, days, date: effectiveDate });
    res.status(201).json(record);
  } catch (error) {
    res.status(error.code || 500).json({ error: error.message });
  }
});

import { Router, Request, Response } from 'express';
import db from '../db';
import { authMiddleware, adminOnly } from '../middleware/auth';
import { ShiftTime } from '../types';
import { recalcAllAttendanceStatus } from './attendance';

const router = Router();

function isValidTime(time: string): boolean {
  const regex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return regex.test(time);
}

router.get('/', authMiddleware, (_req: Request, res: Response) => {
  const shiftTimes = db.prepare(
    'SELECT * FROM shift_times ORDER BY id'
  ).all() as ShiftTime[];

  const result: Record<string, { start: string; end: string }> = {};
  shiftTimes.forEach((st) => {
    result[st.shift] = { start: st.start_time, end: st.end_time };
  });

  res.json(result);
});

router.put('/', authMiddleware, adminOnly, (req: Request, res: Response) => {
  const { morning, afternoon, night } = req.body;

  if (!morning || !afternoon || !night) {
    res.status(400).json({ error: '请提供所有班次的时间' });
    return;
  }

  const shifts = [
    { shift: 'morning', start: morning.start, end: morning.end },
    { shift: 'afternoon', start: afternoon.start, end: afternoon.end },
    { shift: 'night', start: night.start, end: night.end },
  ];

  for (const s of shifts) {
    if (!isValidTime(s.start) || !isValidTime(s.end)) {
      res.status(400).json({ error: `时间格式不正确，请使用 HH:MM 格式` });
      return;
    }
  }

  const updateStmt = db.prepare(
    'UPDATE shift_times SET start_time = ?, end_time = ?, updated_at = datetime(\'now\', \'localtime\') WHERE shift = ?'
  );

  const transaction = db.transaction(() => {
    for (const s of shifts) {
      updateStmt.run(s.start, s.end, s.shift);
    }
  });

  transaction();

  recalcAllAttendanceStatus();

  const updated = db.prepare(
    'SELECT * FROM shift_times ORDER BY id'
  ).all() as ShiftTime[];

  const result: Record<string, { start: string; end: string }> = {};
  updated.forEach((st) => {
    result[st.shift] = { start: st.start_time, end: st.end_time };
  });

  res.json({ message: '班次时间更新成功', data: result });
});

export default router;

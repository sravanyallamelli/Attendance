import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database('attendance.db');
db.pragma('foreign_keys = ON');

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mobile TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'staff',
    status TEXT DEFAULT 'active',
    salary REAL DEFAULT 0,
    total_leaves INTEGER DEFAULT 20
  );
`);

// Add columns if they don't exist (for existing databases)
try {
  db.prepare("ALTER TABLE users ADD COLUMN salary REAL DEFAULT 0").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE users ADD COLUMN total_leaves INTEGER DEFAULT 20").run();
} catch (e) {}

db.exec(`
  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    lat REAL,
    lng REAL,
    photo TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS leaves (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    attachment TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS holidays (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date DATE UNIQUE NOT NULL,
    name TEXT NOT NULL,
    type TEXT DEFAULT 'public'
  );

  CREATE TABLE IF NOT EXISTS payslips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    month TEXT NOT NULL,
    year INTEGER NOT NULL,
    pdf_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// Seed Admin if not exists
const adminMobile = '7095011268';
const admin = db.prepare('SELECT * FROM users WHERE mobile = ?').get(adminMobile);
if (!admin) {
  db.prepare('INSERT INTO users (mobile, name, role) VALUES (?, ?, ?)').run(adminMobile, 'Admin', 'admin');
}

const app = express();
app.use(express.json({ limit: '50mb' }));

// Middleware to check if requester is admin
const isAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const requesterId = req.headers['x-requester-id'];
  if (!requesterId) return res.status(401).json({ error: 'Unauthorized' });
  
  const user = db.prepare('SELECT role FROM users WHERE id = ?').get(requesterId);
  if (user && (user as any).role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Forbidden: Admin access required' });
  }
};

// API Routes
app.post('/api/login', (req, res) => {
  const { mobile } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE mobile = ? AND status = 'active'").get(mobile);
  if (user) {
    res.json(user);
  } else {
    res.status(401).json({ error: 'User not found or inactive' });
  }
});

// Admin Staff Management
app.get('/api/admin/staff', isAdmin, (req, res) => {
  const staff = db.prepare("SELECT * FROM users WHERE role = 'staff'").all();
  res.json(staff);
});

app.post('/api/admin/staff', isAdmin, (req, res) => {
  const { mobile, name, salary } = req.body;
  try {
    db.prepare("INSERT INTO users (mobile, name, role, salary) VALUES (?, ?, 'staff', ?)").run(mobile, name, salary || 0);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: 'Mobile number already exists' });
  }
});

app.patch('/api/admin/staff/:id/status', isAdmin, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, id);
  res.json({ success: true });
});

app.delete('/api/admin/staff/:id', isAdmin, (req, res) => {
  const { id } = req.params;
  try {
    db.transaction(() => {
      db.prepare('DELETE FROM attendance WHERE user_id = ?').run(id);
      db.prepare('DELETE FROM leaves WHERE user_id = ?').run(id);
      db.prepare('DELETE FROM payslips WHERE user_id = ?').run(id);
      db.prepare('DELETE FROM users WHERE id = ? AND role = \'staff\'').run(id);
    })();
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to delete staff member' });
  }
});

// Attendance
app.post('/api/attendance', (req, res) => {
  const { mobile, type, lat, lng, photo } = req.body;
  const user = db.prepare('SELECT id FROM users WHERE mobile = ?').get(mobile);
  if (!user) return res.status(404).json({ error: 'User not found' });
  
  db.prepare('INSERT INTO attendance (user_id, type, lat, lng, photo) VALUES (?, ?, ?, ?, ?)').run((user as any).id, type, lat, lng, photo);
  res.json({ success: true });
});

app.get('/api/attendance/today/:user_id', (req, res) => {
  const { user_id } = req.params;
  const records = db.prepare(`
    SELECT * FROM attendance 
    WHERE user_id = ? 
    AND date(timestamp) = date('now', 'localtime')
    ORDER BY timestamp DESC
  `).all(user_id);
  res.json(records);
});

app.get('/api/attendance/yesterday/:user_id', (req, res) => {
  const { user_id } = req.params;
  const records = db.prepare(`
    SELECT * FROM attendance 
    WHERE user_id = ? 
    AND date(timestamp) = date('now', 'localtime', '-1 day')
    ORDER BY timestamp ASC
  `).all(user_id);
  res.json(records);
});

// Admin Reports
app.get('/api/admin/reports', isAdmin, (req, res) => {
  const { staffId, filter } = req.query;
  let query = `
    SELECT a.id, a.type, a.timestamp, a.lat, a.lng, a.photo, u.name, u.mobile 
    FROM attendance a
    JOIN users u ON a.user_id = u.id
  `;
  let conditions = [];
  let params = [];

  if (staffId && staffId !== 'all') {
    conditions.push(`a.user_id = ?`);
    params.push(staffId);
  }

  if (filter === 'today') {
    conditions.push(`date(a.timestamp) = date('now', 'localtime')`);
  } else if (filter === 'month') {
    conditions.push(`date(a.timestamp) >= date('now', 'start of month')`);
  } else {
    conditions.push(`date(a.timestamp) >= date('now', '-30 days')`);
  }

  if (conditions.length > 0) {
    query += ` WHERE ` + conditions.join(' AND ');
  }

  query += ` ORDER BY a.timestamp DESC`;
  
  const records = db.prepare(query).all(...params);
  res.json(records);
});

// Leave Management
app.get('/api/leaves/:user_id', (req, res) => {
  const { user_id } = req.params;
  const leaves = db.prepare('SELECT * FROM leaves WHERE user_id = ? ORDER BY created_at DESC').all(user_id);
  res.json(leaves);
});

app.post('/api/leaves', (req, res) => {
  const { user_id, type, start_date, end_date, reason, attachment } = req.body;
  try {
    db.prepare('INSERT INTO leaves (user_id, type, start_date, end_date, reason, attachment) VALUES (?, ?, ?, ?, ?, ?)')
      .run(user_id, type, start_date, end_date, reason, attachment);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: 'Failed to submit leave request' });
  }
});

app.get('/api/admin/leaves', isAdmin, (req, res) => {
  const leaves = db.prepare(`
    SELECT l.*, u.name, u.mobile 
    FROM leaves l 
    JOIN users u ON l.user_id = u.id 
    ORDER BY l.created_at DESC
  `).all();
  res.json(leaves);
});

app.patch('/api/admin/leaves/:id', isAdmin, (req, res) => {
  const { status } = req.body;
  const { id } = req.params;
  try {
    db.prepare('UPDATE leaves SET status = ? WHERE id = ?').run(status, id);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: 'Failed to update leave status' });
  }
});

// Holiday Management
app.get('/api/holidays', (req, res) => {
  const holidays = db.prepare('SELECT * FROM holidays ORDER BY date ASC').all();
  res.json(holidays);
});

app.post('/api/admin/holidays', isAdmin, (req, res) => {
  const { date, name, type } = req.body;
  try {
    db.prepare('INSERT INTO holidays (date, name, type) VALUES (?, ?, ?)').run(date, name, type || 'public');
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: 'Holiday already exists for this date' });
  }
});

app.delete('/api/admin/holidays/:id', isAdmin, (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM holidays WHERE id = ?').run(id);
  res.json({ success: true });
});

// Attendance Summary for Admin
app.get('/api/admin/summary', isAdmin, (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  
  const allStaff = db.prepare("SELECT * FROM users WHERE role = 'staff' AND status = 'active'").all() as any[];
  const presentToday = db.prepare(`
    SELECT DISTINCT user_id FROM attendance 
    WHERE date(timestamp) = date('now', 'localtime') AND type = 'IN'
  `).all() as any[];
  
  const onLeaveToday = db.prepare(`
    SELECT DISTINCT user_id FROM leaves 
    WHERE status = 'approved' 
    AND date('now', 'localtime') BETWEEN date(start_date) AND date(end_date)
  `).all() as any[];

  const presentIds = new Set(presentToday.map(p => p.user_id));
  const leaveIds = new Set(onLeaveToday.map(l => l.user_id));

  const summary = {
    present: presentIds.size,
    onLeave: leaveIds.size,
    absent: allStaff.length - presentIds.size - leaveIds.size,
    total: allStaff.length,
    presentList: allStaff.filter(s => presentIds.has(s.id)),
    onLeaveList: allStaff.filter(s => leaveIds.has(s.id)),
    absentList: allStaff.filter(s => !presentIds.has(s.id) && !leaveIds.has(s.id))
  };

  res.json(summary);
});

// Payslips
app.get('/api/payslips/:user_id', (req, res) => {
  const { user_id } = req.params;
  const payslips = db.prepare('SELECT * FROM payslips WHERE user_id = ? ORDER BY year DESC, month DESC').all(user_id);
  res.json(payslips);
});

app.post('/api/admin/payslips', isAdmin, (req, res) => {
  const { user_id, month, year, pdf_url } = req.body;
  try {
    db.prepare('INSERT INTO payslips (user_id, month, year, pdf_url) VALUES (?, ?, ?, ?)').run(user_id, month, year, pdf_url);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: 'Failed to upload payslip' });
  }
});

// Vite Middleware
if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(__dirname, 'dist');
  const fallbackPath = path.join(__dirname, '.');
  
  // Try to find where the static files are
  const finalPath = path.basename(__dirname) === 'dist' ? fallbackPath : distPath;
  
  app.use(express.static(finalPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(finalPath, 'index.html'));
  });
}

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

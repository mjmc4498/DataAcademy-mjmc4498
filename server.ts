import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import PDFDocument from 'pdfkit';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('data.db'); // Use a file so it survives dev reloads.

// Setup Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    module_id TEXT NOT NULL,
    score INTEGER NOT NULL,
    passed BOOLEAN NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

const insertUser = db.prepare('INSERT OR IGNORE INTO users (id, name) VALUES (?, ?)');
const getUser = db.prepare('SELECT * FROM users WHERE id = ?');
const getProgress = db.prepare('SELECT * FROM progress WHERE user_id = ?');
const insertProgress = db.prepare('INSERT INTO progress (user_id, module_id, score, passed) VALUES (?, ?, ?, ?)');

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post('/api/users', (req, res) => {
    const { id, name } = req.body;
    if (!id || !name) {
      return res.status(400).json({ error: 'id and name are required' });
    }
    insertUser.run(id, name);
    res.json({ success: true, id, name });
  });

  app.get('/api/users/:id', (req, res) => {
    const user = getUser.get(req.params.id) as any;
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const progress = getProgress.all(req.params.id);
    res.json({ ...user, progress });
  });

  app.post('/api/progress/:userId', (req, res) => {
    const { userId } = req.params;
    const { moduleId, score, passed } = req.body;
    insertProgress.run(userId, moduleId, score, passed ? 1 : 0);
    res.json({ success: true });
  });

  app.get('/api/certificate/:userId', (req, res) => {
    const user = getUser.get(req.params.userId) as any;
    if (!user) return res.status(404).send('User not found');

    const progress = getProgress.all(req.params.userId) as any[];
    // Ideally verify all modules are passed, but we trust the frontend request for this demo

    const doc = new PDFDocument({
        layout: 'landscape',
        size: 'A4',
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Certificado_Data_Manager_${user.name.replace(/\\s+/g, '_')}.pdf`);

    doc.pipe(res);

    // Certificate Design
    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).stroke('#1e3a8a');
    doc.rect(25, 25, doc.page.width - 50, doc.page.height - 50).stroke('#3b82f6');

    doc.y = 120;
    doc.fontSize(40).fillColor('#1e3a8a').text('Certificado en Data Management', { align: 'center' });
    doc.moveDown(1);
    doc.fontSize(20).fillColor('#4b5563').text('Este certificado se otorga a', { align: 'center' });
    doc.moveDown(1);
    doc.fontSize(35).fillColor('#111827').text(user.name, { align: 'center' });
    doc.moveDown(1);
    doc.fontSize(16).fillColor('#4b5563').text('Por haber completado satisfactoriamente todos los módulos de la academia formando profesionales modernos como Data Manager.', { align: 'center' });
    doc.moveDown(3);
    
    // Signatures and Date
    const today = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
    
    doc.fontSize(14).fillColor('#1f2937');
    doc.text('_________________________', 150, doc.page.height - 150);
    doc.text('Instructor Principal', 170, doc.page.height - 130);

    doc.text('_________________________', doc.page.width - 350, doc.page.height - 150);
    doc.text(`Fecha: ${today}`, doc.page.width - 320, doc.page.height - 130);

    doc.end();
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

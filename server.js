/**
 * Modern Express Backend Server - Al-Makkah Photo State & Composing Center
 * Serves the static client site, uploads management, persistent tracking data, and administrative portals.
 */

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 8080;

// Setup directories
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DB_FILE = path.join(__dirname, 'database.json');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR);
}

// Initialize persistent DB with initial mock orders matching client tracking codes
const initialDatabase = {
  'AK-9081': { 
    id: 'AK-9081',
    name: 'Zafar Iqbal',
    type: 'Domicile Creation', 
    title: 'Punjab Domicile Application (Ahmed Ali)', 
    details: 'Tehsil Yazman, District Bahawalpur. Commissioner challan paid.', 
    price: 600, 
    status: 'ready', 
    date: '2026-05-25',
    files: []
  },
  'AK-4721': { 
    id: 'AK-4721',
    name: 'Client Walk-in',
    type: 'ID/CNIC Formatting', 
    title: 'CNIC Photo Formatted (Standard 2x2)', 
    details: 'Background changed to NADRA standard blue. Auto-contrasted.', 
    price: 150, 
    status: 'progress', 
    date: '2026-05-25',
    files: ['/uploads/sample-cnic-photo.jpg']
  },
  'AK-3829': { 
    id: 'AK-3829',
    name: 'Chaudhary Bilal',
    type: 'Mobile Repairing', 
    title: 'Infinix Smart Screen Replacement', 
    details: 'Awaiting original screen display panel stock from Bahawalpur city.', 
    price: 3500, 
    status: 'waiting', 
    date: '2026-05-24',
    files: []
  },
  'AK-1022': { 
    id: 'AK-1022',
    name: 'Saeed Anwar',
    type: 'Online Forms', 
    title: 'NADRA Birth Certificate (Form-B) Processing', 
    details: 'Hospital birth record compiled, submitted to local Union Council office.', 
    price: 400, 
    status: 'ready', 
    date: '2026-05-25',
    files: []
  }
};

if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify(initialDatabase, null, 2));
}

// Load database helper
function readDB() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading database file:', err);
    return {};
  }
}

// Write database helper
function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (err) {
    console.error('Error saving to database file:', err);
    return false;
  }
}

// Multer configurations for file upload attachments
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    // Keep original filename but prepend timestamp to prevent overwriting
    cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '-'));
  }
});

const upload = multer({ storage: storage });

// Middleware configurations
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend assets
app.use(express.static(path.join(__dirname)));
app.use('/uploads', express.static(UPLOADS_DIR));

// --- API ROUTES ---

// 1. Fetch all orders (For Admin Panel)
app.get('/api/orders', (req, res) => {
  const db = readDB();
  res.json(Object.values(db));
});

// 2. Fetch specific order status (For Tracker)
app.get('/api/orders/:id', (req, res) => {
  const db = readDB();
  const orderId = req.params.id.trim().toUpperCase();
  
  if (db[orderId]) {
    res.json(db[orderId]);
  } else {
    res.status(404).json({ error: `Receipt ID ${orderId} not found.` });
  }
});

// 3. Submit a new order from front-end
app.post('/api/orders', (req, res) => {
  const db = readDB();
  const { name, type, title, details, price, files } = req.body;
  
  // Generate tracking receipt ID: AK-XXXX
  let orderId = '';
  do {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    orderId = `AK-${randomDigits}`;
  } while (db[orderId]); // ensure uniqueness

  const newOrder = {
    id: orderId,
    name: name || 'Client Walk-in',
    type: type || 'General Service',
    title: title || 'Custom Order',
    details: details || '',
    price: parseInt(price) || 0,
    status: 'received',
    date: new Date().toISOString().split('T')[0],
    files: files || []
  };

  db[orderId] = newOrder;
  writeDB(db);

  res.status(201).json(newOrder);
});

// 4. Update order status & price (For Admin Panel)
app.put('/api/orders/:id/status', (req, res) => {
  const db = readDB();
  const orderId = req.params.id.trim().toUpperCase();
  const { status, details, price } = req.body;

  if (db[orderId]) {
    if (status !== undefined) db[orderId].status = status;
    if (details !== undefined) db[orderId].details = details;
    if (price !== undefined) db[orderId].price = parseInt(price) || 0;
    
    writeDB(db);
    res.json(db[orderId]);
  } else {
    res.status(404).json({ error: `Receipt ID ${orderId} not found.` });
  }
});

// 5. File upload handler
app.post('/api/upload', upload.single('document'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }
  
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ url: fileUrl, filename: req.file.originalname });
});

// Start Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  AL-MAKKAH PHOTO STATE & COMPOSING CENTER PORTAL`);
  console.log(`  Backend is successfully running at http://localhost:${PORT}`);
  console.log(`  Admin workspace available at http://localhost:${PORT}/admin.html`);
  console.log(`==================================================`);
});

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('./db'); // Namma create panna database connection
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'my_super_secret_key_123';

// ==========================================
// 1. AUTHENTICATION ROUTES [cite: 16]
// ==========================================

// Register Route [cite: 18]
app.post('/api/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Email already irukka nu check panrom
    const existingUser = await db('users').where({ email }).first();
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Password-ai hash panrom (security-kaga) 
    const hashedPassword = await bcrypt.hash(password, 10);

    // Pudhu user-ai database-il save panrom
    await db('users').insert({ email, password: hashedPassword });
    
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login Route [cite: 18]
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Database-il user irukkangala nu thedurom
    const user = await db('users').where({ email }).first();
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Password correct-a nu check panrom
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Login successful aana piragu JWT token generate panrom 
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1d' });

    res.json({ message: 'Login successful', token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during login' });
  }
});
// ==========================================
// Middleware: Token Check Panrathukku
// ==========================================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  // Frontend-il irundhu "Bearer <token>" nu varum, adhil token-ai mattum edukurom
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user; // Token correct na, user details-ai req-il save panrom
    next();
  });
};

// ==========================================
// 2. TEMPLATES API
// ==========================================

// GET: Ellam templates-um paaka
app.get('/api/templates', async (req, res) => {
  try {
    const templates = await db('templates').select('*');
    res.json(templates);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
});

// GET: Oru specific template details paaka
app.get('/api/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const template = await db('templates').where({ id }).first();
    
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    res.json(template);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch template details' });
  }
});

// ==========================================
// 3. FAVORITES API (Only for Logged-in Users)
// ==========================================

// POST: Template-ai favorite aaka (Middleware use panrom)
app.post('/api/favorites/:templateId', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const templateId = req.params.templateId;

    // Template already database-il irukka nu check panrom
    const template = await db('templates').where({ id: templateId }).first();
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Already favorite pannitangala nu check panrom
    const existingFavorite = await db('favorites').where({ user_id: userId, template_id: templateId }).first();
    
    if (existingFavorite) {
      // Oruvela already irundhal, adhai remove panrom (Toggle feature - extra points kidaikkum!)
      await db('favorites').where({ id: existingFavorite.id }).del();
      return res.json({ message: 'Removed from favorites' });
    }

    // Pudhusa favorite panrom
    await db('favorites').insert({ user_id: userId, template_id: templateId });
    res.status(201).json({ message: 'Added to favorites' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update favorites' });
  }
});

// GET: User-oda ellam favorited templates-ai edukkum route
app.get('/api/favorites', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // 'favorites' table-aiyum 'templates' table-aiyum join panni data edukurom
    const favoriteTemplates = await db('favorites')
      .join('templates', 'favorites.template_id', 'templates.id')
      .where('favorites.user_id', userId)
      .select('templates.*');

    res.json(favoriteTemplates);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch favorites' });
  }
});
// Basic test route
app.get('/', (req, res) => {
  res.send('API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
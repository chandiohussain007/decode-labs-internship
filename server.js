const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Connect to SQLite Database
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE, (err) => {
    if (err) {
        console.error('==================================================');
        console.error('CRITICAL: SQLite connection failed!', err.message);
        console.error('Please run "node init-db.js" first to setup schemas.');
        console.error('==================================================');
    } else {
        console.log('[DATABASE] Connected to SQLite successfully.');
    }
});

// ==========================================================================
// REST API CRUD Endpoints: PROJECTS
// ==========================================================================

/**
 * GET /api/projects (READ ALL)
 * Retrieves list of dynamic projects from database
 */
app.get('/api/projects', (req, res) => {
    db.all(`SELECT * FROM projects`, [], (err, rows) => {
        if (err) {
            console.error('[API ERROR] GET /api/projects:', err.message);
            return res.status(500).json({ error: 'Failed to retrieve projects from database.' });
        }
        return res.json(rows);
    });
});

/**
 * POST /api/projects (CREATE)
 * Inserts a new digital craft project record
 */
app.post('/api/projects', (req, res) => {
    const { category, categoryLabel, imgClass, numLabel, title, description } = req.body;

    // Basic Validation
    if (!category || !title || !description) {
        return res.status(400).json({ error: 'Fields "category", "title", and "description" are required.' });
    }

    const finalCategoryLabel = categoryLabel || category;
    const finalImgClass = imgClass || 'web-img-1';
    
    // Auto-generate numeric indices for mock formatting
    const randNum = String(Math.floor(Math.random() * 90) + 10);
    const finalNumLabel = numLabel || `${randNum} / VIRTUAL CRAFT`;

    const sql = `
        INSERT INTO projects (category, categoryLabel, imgClass, num, numLabel, title, description) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [category, finalCategoryLabel, finalImgClass, randNum, finalNumLabel, title, description];

    db.run(sql, params, function(err) {
        if (err) {
            console.error('[API ERROR] POST /api/projects:', err.message);
            return res.status(500).json({ error: 'Failed to insert project record.' });
        }
        console.log(`[API SUCCESS] Created project item id ${this.lastID}`);
        return res.status(201).json({
            id: this.lastID,
            message: 'Project created successfully.'
        });
    });
});

/**
 * PUT /api/projects/:id (UPDATE)
 * Updates details of an existing project
 */
app.put('/api/projects/:id', (req, res) => {
    const { id } = req.params;
    const { category, categoryLabel, imgClass, numLabel, title, description } = req.body;

    const fieldsToUpdate = [];
    const params = [];

    if (category) { fieldsToUpdate.push("category = ?"); params.push(category); }
    if (categoryLabel) { fieldsToUpdate.push("categoryLabel = ?"); params.push(categoryLabel); }
    if (imgClass) { fieldsToUpdate.push("imgClass = ?"); params.push(imgClass); }
    if (numLabel) { fieldsToUpdate.push("numLabel = ?"); params.push(numLabel); }
    if (title) { fieldsToUpdate.push("title = ?"); params.push(title); }
    if (description) { fieldsToUpdate.push("description = ?"); params.push(description); }

    if (fieldsToUpdate.length === 0) {
        return res.status(400).json({ error: 'No fields provided for updates.' });
    }

    params.push(id);
    const sql = `UPDATE projects SET ${fieldsToUpdate.join(', ')} WHERE id = ?`;

    db.run(sql, params, function(err) {
        if (err) {
            console.error('[API ERROR] PUT /api/projects:', err.message);
            return res.status(500).json({ error: 'Database update operation failed.' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: `Project record with id ${id} not found.` });
        }
        console.log(`[API SUCCESS] Updated project item id ${id}`);
        return res.json({
            message: 'Project updated successfully.',
            changes: this.changes
        });
    });
});

/**
 * DELETE /api/projects/:id (DELETE)
 * Removes a project record from database
 */
app.delete('/api/projects/:id', (req, res) => {
    const { id } = req.params;

    db.run(`DELETE FROM projects WHERE id = ?`, id, function(err) {
        if (err) {
            console.error('[API ERROR] DELETE /api/projects:', err.message);
            return res.status(500).json({ error: 'Database deletion operation failed.' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: `Project record with id ${id} not found.` });
        }
        console.log(`[API SUCCESS] Deleted project item id ${id}`);
        return res.json({
            message: 'Project deleted successfully.',
            changes: this.changes
        });
    });
});

// ==========================================================================
// REST API Endpoints: CONTACT MESSAGES
// ==========================================================================

/**
 * POST /api/contact (CREATE MESSAGE)
 * Validates input and persists message submission into SQLite
 */
app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;

    // Validation checks
    if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'Name field cannot be left blank.' });
    }
    if (!email || typeof email !== 'string' || email.trim() === '') {
        return res.status(400).json({ error: 'Email address field cannot be left blank.' });
    }
    if (!message || typeof message !== 'string' || message.trim() === '') {
        return res.status(400).json({ error: 'Message body cannot be left blank.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
        return res.status(400).json({ error: 'Please enter a valid email structure (e.g. user@domain.com).' });
    }

    const submittedAt = new Date().toISOString();
    const sql = `INSERT INTO messages (name, email, message, submittedAt) VALUES (?, ?, ?, ?)`;
    const params = [name.trim(), email.trim(), message.trim(), submittedAt];

    db.run(sql, params, function(err) {
        if (err) {
            console.error('[API ERROR] POST /api/contact:', err.message);
            return res.status(500).json({ error: 'Failed to write message details into database.' });
        }
        console.log(`[DATABASE SUCCESS] Saved contact message id ${this.lastID}`);
        return res.status(201).json({
            success: true,
            message: 'Feedback submitted and stored in SQLite.'
        });
    });
});

/**
 * GET /api/contact (READ ALL MESSAGES)
 * Retrieves contact messages stored in database
 */
app.get('/api/contact', (req, res) => {
    db.all(`SELECT * FROM messages ORDER BY id DESC`, [], (err, rows) => {
        if (err) {
            console.error('[API ERROR] GET /api/contact:', err.message);
            return res.status(500).json({ error: 'Failed to query messages.' });
        }
        return res.json(rows);
    });
});

// Fallback to serving main entrypoint index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server listener
app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`Express SQL Server started on port ${PORT}`);
    console.log(`Access the application at http://localhost:${PORT}`);
    console.log(`==================================================`);
});

// Graceful Decommissioning
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error decommissioning database connection:', err.message);
        } else {
            console.log('\n[OFFLINE] Closed SQLite database connection.');
        }
        process.exit(0);
    });
});

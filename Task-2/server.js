const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-Memory Database Mocks
const projects = [
    {
        id: 1,
        category: "web",
        categoryLabel: "Web Design",
        imgClass: "web-img-1",
        num: "01",
        numLabel: "01 / WEB ARCHITECTURE",
        title: "The Tactile Web Experience",
        description: "A fluid desktop interface incorporating natural textures and physical animation curves."
    },
    {
        id: 2,
        category: "branding",
        categoryLabel: "Branding",
        imgClass: "brand-img-1",
        num: "02",
        numLabel: "02 / BRAND SYSTEMS",
        title: "Ethereal Blue Branding",
        description: "A comprehensive design system created for a wellness-centered tech ecosystem."
    },
    {
        id: 3,
        category: "tactile",
        categoryLabel: "Tactile Interface",
        imgClass: "tactile-img-1",
        num: "03",
        numLabel: "03 / HUMAN INTERFACES",
        title: "Organic Soundscape Player",
        description: "A responsive music streaming app leveraging earthy gradients and soft-shadow controls."
    },
    {
        id: 4,
        category: "web",
        categoryLabel: "Web Design",
        imgClass: "web-img-2",
        num: "04",
        numLabel: "04 / ECOSYSTEM DESIGN",
        title: "Grounded Portfolio Hub",
        description: "A minimalist CMS landing page made for architects and spatial creators."
    }
];

let messages = [];

// ==========================================================================
// REST API Endpoints
// ==========================================================================

/**
 * GET /api/projects
 * Retrieves list of dynamic projects for portfolio grid
 */
app.get('/api/projects', (req, res) => {
    res.json(projects);
});

/**
 * POST /api/contact
 * Handles new contact message submission with validation
 */
app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;

    // 1. Validate fields presence & data types
    if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'Name field cannot be left blank.' });
    }
    if (!email || typeof email !== 'string' || email.trim() === '') {
        return res.status(400).json({ error: 'Email address field cannot be left blank.' });
    }
    if (!message || typeof message !== 'string' || message.trim() === '') {
        return res.status(400).json({ error: 'Message body cannot be left blank.' });
    }

    // 2. Validate email structure
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
        return res.status(400).json({ error: 'Please enter a valid email structure (e.g. user@domain.com).' });
    }

    // 3. Save message in database
    const newMessage = {
        id: messages.length + 1,
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        submittedAt: new Date().toISOString()
    };

    messages.push(newMessage);
    console.log(`[API SUCCESS] New message registered:`, newMessage);

    return res.status(201).json({
        success: true,
        message: 'Message saved successfully.'
    });
});

/**
 * GET /api/contact
 * Retrieves saved messages (useful for verification and admin panels)
 */
app.get('/api/contact', (req, res) => {
    res.json(messages);
});

// Fallback to serving main entrypoint index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server listener
app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`Server started successfully on port ${PORT}`);
    console.log(`Access the application at http://localhost:${PORT}`);
    console.log(`==================================================`);
});

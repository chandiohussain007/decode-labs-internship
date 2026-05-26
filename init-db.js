const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    console.log('==================================================');
    console.log('Initializing SQLite database schema...');
    console.log('==================================================');

    // Reset database state for testing clean setup
    db.run(`DROP TABLE IF EXISTS projects`);
    db.run(`DROP TABLE IF EXISTS messages`);

    // Create projects table (holds digital craft entries)
    db.run(`CREATE TABLE projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category TEXT NOT NULL,
        categoryLabel TEXT NOT NULL,
        imgClass TEXT NOT NULL,
        num TEXT NOT NULL,
        numLabel TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL
    )`, (err) => {
        if (err) {
            console.error('Failed to create "projects" table:', err.message);
        } else {
            console.log('[SCHEMA] Created "projects" table');
        }
    });

    // Create messages table (holds user contact records)
    db.run(`CREATE TABLE messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        submittedAt TEXT NOT NULL
    )`, (err) => {
        if (err) {
            console.error('Failed to create "messages" table:', err.message);
        } else {
            console.log('[SCHEMA] Created "messages" table');
        }
    });

    // Seed Initial portfolio records
    const initialProjects = [
        ["web", "Web Design", "web-img-1", "01", "01 / WEB ARCHITECTURE", "The Tactile Web Experience", "A fluid desktop interface incorporating natural textures and physical animation curves."],
        ["branding", "Branding", "brand-img-1", "02", "02 / BRAND SYSTEMS", "Ethereal Blue Branding", "A comprehensive design system created for a wellness-centered tech ecosystem."],
        ["tactile", "Tactile Interface", "tactile-img-1", "03", "03 / HUMAN INTERFACES", "Organic Soundscape Player", "A responsive music streaming app leveraging earthy gradients and soft-shadow controls."],
        ["web", "Web Design", "web-img-2", "04", "04 / ECOSYSTEM DESIGN", "Grounded Portfolio Hub", "A minimalist CMS landing page made for architects and spatial creators."]
    ];

    const insertStmt = db.prepare(`
        INSERT INTO projects (category, categoryLabel, imgClass, num, numLabel, title, description) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const project of initialProjects) {
        insertStmt.run(project, (err) => {
            if (err) {
                console.error('Failed seeding project:', err.message);
            }
        });
    }
    insertStmt.finalize();
    console.log('[SEED] Successfully added default portfolio entries.');
});

db.close((err) => {
    if (err) {
        return console.error('Error closing database after seeding:', err.message);
    }
    console.log('==================================================');
    console.log('SQLite Setup Complete. Connection closed.');
    console.log('==================================================');
});

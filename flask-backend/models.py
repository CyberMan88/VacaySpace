"""
Database models for VacaySpace Flask API
מודלים של בסיס נתונים
"""
import sqlite3
from datetime import datetime
import json
import os

# Get absolute path to database
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_PATH = os.path.join(BASE_DIR, 'vacations_flask.db')

def get_db():
    """Get database connection"""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize database with tables"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            firstName TEXT NOT NULL,
            lastName TEXT NOT NULL,
            role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Countries table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS countries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL
        )
    ''')
    
    # Vacations table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS vacations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            destination TEXT NOT NULL,
            countryId INTEGER NOT NULL,
            description TEXT NOT NULL,
            price REAL NOT NULL,
            startDate TEXT NOT NULL,
            endDate TEXT NOT NULL,
            imageUrl TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (countryId) REFERENCES countries(id)
        )
    ''')
    
    # Likes table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS likes (
            userId INTEGER NOT NULL,
            vacationId INTEGER NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (userId, vacationId),
            FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (vacationId) REFERENCES vacations(id) ON DELETE CASCADE
        )
    ''')
    
    conn.commit()
    conn.close()
    print("Database initialized successfully")

def seed_database():
    """Seed database with initial data"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Check if already seeded
    cursor.execute('SELECT COUNT(*) FROM users')
    if cursor.fetchone()[0] > 0:
        conn.close()
        print("Database already seeded")
        return
    
    # Import bcrypt for password hashing
    import bcrypt
    
    # Hash passwords
    admin_password = bcrypt.hashpw('admin123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    user_password = bcrypt.hashpw('user123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    # Insert users
    cursor.execute('''
        INSERT INTO users (email, password, firstName, lastName, role)
        VALUES (?, ?, ?, ?, ?)
    ''', ('admin@vacayspace.com', admin_password, 'Admin', 'User', 'admin'))
    
    cursor.execute('''
        INSERT INTO users (email, password, firstName, lastName, role)
        VALUES (?, ?, ?, ?, ?)
    ''', ('user@vacayspace.com', user_password, 'Regular', 'User', 'user'))
    
    # Insert countries
    countries = [
        'France', 'Japan', 'Czech Republic', 'Greece', 'Italy',
        'Thailand', 'Switzerland', 'Kenya', 'Norway', 'New Zealand',
        'Maldives', 'Iceland', 'Brazil'
    ]
    
    for country in countries:
        cursor.execute('INSERT INTO countries (name) VALUES (?)', (country,))
    
    # Insert vacations with Hebrew descriptions
    vacations = [
        ('Paris Romance', 1, 'חופשה רומנטית בפריז - עיר האורות. ביקור במגדל אייפל, הלובר ומסעדות יוקרתיות', 2500, '2025-05-01', '2025-05-08', '../api/uploads/paris.jpg'),
        ('Tokyo Adventure', 2, 'הרפתקה ביפן - טוקיו המודרנית. טכנולוגיה, מקדשים עתיקים וסושי מעולה', 3200, '2025-06-15', '2025-06-25', '../api/uploads/tokyo.jpg'),
        ('Prague Heritage', 3, 'עיר עתיקה מרהיבה - פראג. ארכיטקטורה גותית, בירה צ׳כית וגשר קרל', 1800, '2025-04-20', '2025-04-27', '../api/uploads/european_city.jpg'),
        ('Santorini Dreams', 4, 'חלום יווני - סנטוריני. בתים לבנים, שקיעות מדהימות ומאכלים ים תיכוניים', 2800, '2025-07-10', '2025-07-17', '../api/uploads/santorini.jpg'),
        ('Tuscan Countryside', 5, 'כפרים איטלקיים באזור טוסקנה. יין, פסטה וכרמים רומנטיים', 2400, '2025-09-05', '2025-09-12', '../api/uploads/tuscany.jpg'),
        ('Bangkok Escape', 6, 'בנגקוק - תאילנד. שווקים צבעוניים, מקדשים בודהיסטיים ואוכל רחוב', 2100, '2025-08-01', '2025-08-10', '../api/uploads/bangkok.jpg'),
        ('Swiss Alps', 7, 'הרי האלפים השוויצריים. סקי, שוקולד ונופים מרהיבים', 3500, '2025-12-15', '2025-12-22', '../api/uploads/mountain_resort.jpg'),
        ('African Safari', 8, 'ספארי בקניה - חיות בר באפריקה. אריות, פילים וזריחות מדהימות', 4200, '2025-10-10', '2025-10-20', '../api/uploads/safari.jpg'),
        ('Norway Fjords', 9, 'הפיורדים הנורווגיים - טבע מרהיב. הרים, מפלים וכפרים קטנים', 3100, '2025-06-01', '2025-06-08', '../api/uploads/norway.jpg'),
        ('New Zealand Nature', 10, 'ניו זילנד - טבע פראי. הרים, חופים וחוויות אקסטרים', 4500, '2025-11-01', '2025-11-14', '../api/uploads/newzealand.jpg'),
        ('Maldives Paradise', 11, 'גן עדן באיים המלדיביים. בונגלוס על המים ושנורקלינג', 5000, '2025-08-20', '2025-08-27', '../api/uploads/island_paradise.jpg'),
        ('Iceland Adventure', 12, 'איסלנד - ארץ האש והקרח. מעיינות חמים, קרחונים וזוהר צפוני', 3800, '2025-03-15', '2025-03-22', '../api/uploads/tropical_beach.jpg')
    ]
    
    for vacation in vacations:
        cursor.execute('''
            INSERT INTO vacations (destination, countryId, description, price, startDate, endDate, imageUrl)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', vacation)
    
    conn.commit()
    conn.close()
    print("Database seeded successfully with Hebrew descriptions!")

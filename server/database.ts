import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';
import bcrypt from 'bcryptjs';

// Initialize SQLite database
const dbPath = path.join(process.cwd(), 'vacation_system.db');
const db = new sqlite3.Database(dbPath);

// Promisify database methods with proper typing
const dbGet = promisify(db.get.bind(db)) as (sql: string, params?: any[]) => Promise<any>;
const dbAll = promisify(db.all.bind(db)) as (sql: string, params?: any[]) => Promise<any[]>;

// Custom promisified run function that returns proper result
const dbRun = (sql: string, params?: any[]): Promise<sqlite3.RunResult> => {
  return new Promise((resolve, reject) => {
    db.run(sql, params || [], function(err) {
      if (err) {
        reject(err);
      } else {
        resolve(this);
      }
    });
  });
};

// Database initialization
export async function initializeDatabase() {
  try {
    // Create roles table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL
      )
    `);

    // Create users table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (role_id) REFERENCES roles (id)
      )
    `);

    // Create countries table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS countries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL
      )
    `);

    // Create vacations table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS vacations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        destination TEXT NOT NULL,
        country_id INTEGER NOT NULL,
        description TEXT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        image_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (country_id) REFERENCES countries (id)
      )
    `);

    // Create likes table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS likes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        vacation_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (vacation_id) REFERENCES vacations (id) ON DELETE CASCADE,
        UNIQUE(user_id, vacation_id)
      )
    `);

    console.log('Database tables created successfully');
    await seedInitialData();
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

// Seed initial data as specified in requirements
async function seedInitialData() {
  try {
    // Insert roles
    await dbRun('INSERT OR IGNORE INTO roles (name) VALUES (?)', ['Admin']);
    await dbRun('INSERT OR IGNORE INTO roles (name) VALUES (?)', ['User']);

    // Insert countries
    const countries = [
      'Maldives', 'Switzerland', 'Czech Republic', 'Kenya', 'Fiji',
      'Japan', 'Italy', 'France', 'Thailand', 'Greece',
      'Norway', 'New Zealand', 'Brazil', 'Morocco', 'Iceland'
    ];

    for (const country of countries) {
      await dbRun('INSERT OR IGNORE INTO countries (name) VALUES (?)', [country]);
    }

    // Check if users already exist
    const existingUsers = await dbAll('SELECT COUNT(*) as count FROM users') as Array<{count: number}>;
    if (existingUsers[0].count === 0) {
      
      // Insert admin user
      const adminPassword = await bcrypt.hash('admin123', 10);
      await dbRun(`
        INSERT INTO users (first_name, last_name, email, password, role_id) 
        VALUES (?, ?, ?, ?, (SELECT id FROM roles WHERE name = 'Admin'))
      `, ['Admin', 'User', 'admin@vacayspace.com', adminPassword]);

      // Insert regular user
      const userPassword = await bcrypt.hash('user123', 10);
      await dbRun(`
        INSERT INTO users (first_name, last_name, email, password, role_id) 
        VALUES (?, ?, ?, ?, (SELECT id FROM roles WHERE name = 'User'))
      `, ['John', 'Doe', 'user@vacayspace.com', userPassword]);

      console.log('Sample users created - Admin: admin@vacayspace.com/admin123, User: user@vacayspace.com/user123');
    }

    // Check if vacations already exist
    const existingVacations = await dbAll('SELECT COUNT(*) as count FROM vacations') as Array<{count: number}>;
    if (existingVacations[0].count === 0) {
      // Insert sample vacations
      const sampleVacations = [
        {
          destination: 'Maldives Paradise',
          country: 'Maldives',
          description: 'Experience luxury overwater bungalows with crystal clear waters and pristine beaches',
          price: 2850,
          startDate: '2024-12-15',
          endDate: '2024-12-22',
          imageUrl: '/api/uploads/tropical_beach.jpg'
        },
        {
          destination: 'Alpine Retreat',
          country: 'Switzerland',
          description: 'Cozy mountain lodge with stunning Alpine views and world-class skiing',
          price: 1950,
          startDate: '2024-12-20',
          endDate: '2024-12-27',
          imageUrl: '/api/uploads/mountain_resort.jpg'
        },
        {
          destination: 'Historic Prague',
          country: 'Czech Republic',
          description: 'Explore medieval architecture and charming cobblestone streets in this romantic city',
          price: 850,
          startDate: '2024-11-10',
          endDate: '2024-11-17',
          imageUrl: '/api/uploads/european_city.jpg'
        },
        {
          destination: 'African Safari',
          country: 'Kenya',
          description: 'Witness the Great Migration and experience luxury safari lodges in the Masai Mara',
          price: 3200,
          startDate: '2025-01-15',
          endDate: '2025-01-25',
          imageUrl: '/api/uploads/safari.jpg'
        },
        {
          destination: 'Tropical Island',
          country: 'Fiji',
          description: 'Private overwater villas with direct access to coral reefs and pristine lagoons',
          price: 2400,
          startDate: '2025-02-01',
          endDate: '2025-02-08',
          imageUrl: '/api/uploads/island_paradise.jpg'
        },
        {
          destination: 'Tokyo Experience',
          country: 'Japan',
          description: 'Immerse yourself in Japanese culture with traditional ryokans and modern city exploration',
          price: 1800,
          startDate: '2024-11-25',
          endDate: '2024-12-05',
          imageUrl: '/api/uploads/tokyo.jpg'
        },
        {
          destination: 'Tuscan Countryside',
          country: 'Italy',
          description: 'Wine tasting and cooking classes in charming Italian villages',
          price: 1200,
          startDate: '2024-10-15',
          endDate: '2024-10-25',
          imageUrl: '/api/uploads/tuscany.jpg'
        },
        {
          destination: 'Parisian Romance',
          country: 'France',
          description: 'Romantic getaway with luxury hotels and Seine river cruises',
          price: 1600,
          startDate: '2024-11-01',
          endDate: '2024-11-08',
          imageUrl: '/api/uploads/paris.jpg'
        },
        {
          destination: 'Bangkok Adventure',
          country: 'Thailand',
          description: 'Street food tours and temple visits in vibrant Bangkok',
          price: 950,
          startDate: '2025-01-10',
          endDate: '2025-01-20',
          imageUrl: '/api/uploads/bangkok.jpg'
        },
        {
          destination: 'Santorini Sunset',
          country: 'Greece',
          description: 'Breathtaking sunsets and white-washed buildings overlooking the Aegean Sea',
          price: 1400,
          startDate: '2025-02-15',
          endDate: '2025-02-25',
          imageUrl: '/api/uploads/santorini.jpg'
        },
        {
          destination: 'Norwegian Fjords',
          country: 'Norway',
          description: 'Cruise through spectacular fjords with northern lights viewing opportunities',
          price: 2200,
          startDate: '2024-12-01',
          endDate: '2024-12-10',
          imageUrl: '/api/uploads/norway.jpg'
        },
        {
          destination: 'New Zealand Adventure',
          country: 'New Zealand',
          description: 'Adventure sports and stunning landscapes across both North and South Islands',
          price: 2800,
          startDate: '2025-03-01',
          endDate: '2025-03-15',
          imageUrl: '/api/uploads/newzealand.jpg'
        }
      ];

      for (const vacation of sampleVacations) {
        await dbRun(`
          INSERT INTO vacations (destination, country_id, description, price, start_date, end_date, image_url)
          VALUES (?, (SELECT id FROM countries WHERE name = ?), ?, ?, ?, ?, ?)
        `, [
          vacation.destination,
          vacation.country,
          vacation.description,
          vacation.price,
          vacation.startDate,
          vacation.endDate,
          vacation.imageUrl
        ]);
      }

      console.log('Sample vacations created');
    }

    console.log('Database seeded successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

// Database query functions
export const database = {
  // User operations
  async createUser(userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    roleId: number;
  }) {
    const result = await dbRun(`
      INSERT INTO users (first_name, last_name, email, password, role_id)
      VALUES (?, ?, ?, ?, ?)
    `, [userData.firstName, userData.lastName, userData.email, userData.password, userData.roleId]);
    
    if (!result || !result.lastID) {
      throw new Error('Failed to create user - no ID returned');
    }
    
    return dbGet('SELECT * FROM users WHERE id = ?', [result.lastID]);
  },

  async getUserByEmail(email: string) {
    return dbGet(`
      SELECT u.*, r.name as role_name 
      FROM users u 
      JOIN roles r ON u.role_id = r.id 
      WHERE u.email = ?
    `, [email]);
  },

  async getUserById(id: number) {
    return dbGet(`
      SELECT u.*, r.name as role_name 
      FROM users u 
      JOIN roles r ON u.role_id = r.id 
      WHERE u.id = ?
    `, [id]);
  },

  // Vacation operations
  async getAllVacations(userId?: number) {
    const query = `
      SELECT 
        v.*,
        c.name as country_name,
        COUNT(l.id) as likes_count,
        ${userId ? `CASE WHEN ul.user_id IS NOT NULL THEN 1 ELSE 0 END as is_liked` : '0 as is_liked'}
      FROM vacations v
      JOIN countries c ON v.country_id = c.id
      LEFT JOIN likes l ON v.id = l.vacation_id
      ${userId ? `LEFT JOIN likes ul ON v.id = ul.vacation_id AND ul.user_id = ?` : ''}
      GROUP BY v.id, c.name
      ORDER BY v.start_date ASC
    `;
    
    return userId ? dbAll(query, [userId]) : dbAll(query);
  },

  async getVacationById(id: number, userId?: number) {
    const query = `
      SELECT 
        v.*,
        c.name as country_name,
        COUNT(l.id) as likes_count,
        ${userId ? `CASE WHEN ul.user_id IS NOT NULL THEN 1 ELSE 0 END as is_liked` : '0 as is_liked'}
      FROM vacations v
      JOIN countries c ON v.country_id = c.id
      LEFT JOIN likes l ON v.id = l.vacation_id
      ${userId ? `LEFT JOIN likes ul ON v.id = ul.vacation_id AND ul.user_id = ?` : ''}
      WHERE v.id = ?
      GROUP BY v.id, c.name
    `;
    
    return userId ? dbGet(query, [userId, id]) : dbGet(query, [id]);
  },

  async createVacation(vacationData: {
    destination: string;
    countryId: number;
    description: string;
    price: number;
    startDate: string;
    endDate: string;
    imageUrl?: string;
  }) {
    const result = await dbRun(`
      INSERT INTO vacations (destination, country_id, description, price, start_date, end_date, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      vacationData.destination,
      vacationData.countryId,
      vacationData.description,
      vacationData.price,
      vacationData.startDate,
      vacationData.endDate,
      vacationData.imageUrl
    ]);
    
    if (!result || !result.lastID) {
      throw new Error('Failed to create vacation - no ID returned');
    }
    
    return this.getVacationById(result.lastID);
  },

  async updateVacation(id: number, vacationData: {
    destination: string;
    countryId: number;
    description: string;
    price: number;
    startDate: string;
    endDate: string;
    imageUrl?: string;
  }) {
    await dbRun(`
      UPDATE vacations 
      SET destination = ?, country_id = ?, description = ?, price = ?, start_date = ?, end_date = ?, image_url = ?
      WHERE id = ?
    `, [
      vacationData.destination,
      vacationData.countryId,
      vacationData.description,
      vacationData.price,
      vacationData.startDate,
      vacationData.endDate,
      vacationData.imageUrl,
      id
    ]);
    
    return this.getVacationById(id);
  },

  async deleteVacation(id: number) {
    return dbRun('DELETE FROM vacations WHERE id = ?', [id]);
  },

  // Like operations
  async likeVacation(userId: number, vacationId: number) {
    return dbRun('INSERT OR IGNORE INTO likes (user_id, vacation_id) VALUES (?, ?)', [userId, vacationId]);
  },

  async unlikeVacation(userId: number, vacationId: number) {
    return dbRun('DELETE FROM likes WHERE user_id = ? AND vacation_id = ?', [userId, vacationId]);
  },

  // Country operations
  async getAllCountries() {
    return dbAll('SELECT * FROM countries ORDER BY name');
  },

  async getCountryByName(name: string) {
    return dbGet('SELECT * FROM countries WHERE name = ?', [name]);
  },

  // Role operations
  async getRoleByName(name: string) {
    return dbGet('SELECT * FROM roles WHERE name = ?', [name]);
  }
};

// Close database connection
export function closeDatabase() {
  db.close();
}
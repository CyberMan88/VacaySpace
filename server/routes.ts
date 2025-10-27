import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import bcrypt from "bcryptjs";
import path from "path";
import { database, initializeDatabase } from "./database";
import { generateToken, authenticateToken, optionalAuth, requireAdmin, AuthenticatedRequest } from "./middleware/auth";
import { upload, handleUploadError } from "./middleware/upload";

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize database
  await initializeDatabase();

  // Serve uploaded files
  app.use('/api/uploads', express.static(path.join(process.cwd(), 'server', 'uploads')));

  // Authentication routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { firstName, lastName, email, password } = req.body;

      // Validation
      if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      if (password.length < 4) {
        return res.status(400).json({ error: 'Password must be at least 4 characters long' });
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Please enter a valid email address' });
      }

      // Check if user already exists
      const existingUser = await database.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'Email already registered' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Get user role (default to User)
      const userRole = await database.getRoleByName('User');
      if (!userRole) {
        return res.status(500).json({ error: 'User role not found' });
      }

      // Create user
      const newUser = await database.createUser({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        roleId: userRole.id
      });

      // Generate token
      const token = generateToken({
        id: newUser.id,
        email: newUser.email,
        first_name: newUser.first_name,
        last_name: newUser.last_name,
        role_name: 'User'
      });

      res.status(201).json({
        token,
        user: {
          id: newUser.id,
          firstName: newUser.first_name,
          lastName: newUser.last_name,
          email: newUser.email,
          role: 'User'
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Registration failed' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      if (password.length < 4) {
        return res.status(400).json({ error: 'Password must be at least 4 characters long' });
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Please enter a valid email address' });
      }

      // Find user
      const user = await database.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Generate token
      const token = generateToken(user);

      res.json({
        token,
        user: {
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          email: user.email,
          role: user.role_name
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  });

  // Get current user
  app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res) => {
    res.json({
      user: {
        id: req.user!.id,
        firstName: req.user!.firstName,
        lastName: req.user!.lastName,
        email: req.user!.email,
        role: req.user!.roleName
      }
    });
  });

  // Vacation routes
  app.get('/api/vacations', optionalAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const vacations = await database.getAllVacations(req.user?.id);
      
      const formattedVacations = vacations.map(vacation => ({
        id: vacation.id,
        destination: vacation.destination,
        country: vacation.country_name,
        description: vacation.description,
        price: vacation.price,
        startDate: vacation.start_date,
        endDate: vacation.end_date,
        imageUrl: vacation.image_url,
        likesCount: vacation.likes_count,
        isLiked: Boolean(vacation.is_liked)
      }));

      res.json(formattedVacations);
    } catch (error) {
      console.error('Error fetching vacations:', error);
      res.status(500).json({ error: 'Failed to fetch vacations' });
    }
  });

  app.get('/api/vacations/:id', optionalAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const vacation = await database.getVacationById(parseInt(req.params.id), req.user?.id);
      
      if (!vacation) {
        return res.status(404).json({ error: 'Vacation not found' });
      }

      const formattedVacation = {
        id: vacation.id,
        destination: vacation.destination,
        country: vacation.country_name,
        description: vacation.description,
        price: vacation.price,
        startDate: vacation.start_date,
        endDate: vacation.end_date,
        imageUrl: vacation.image_url,
        likesCount: vacation.likes_count,
        isLiked: Boolean(vacation.is_liked)
      };

      res.json(formattedVacation);
    } catch (error) {
      console.error('Error fetching vacation:', error);
      res.status(500).json({ error: 'Failed to fetch vacation' });
    }
  });

  app.post('/api/vacations', authenticateToken, requireAdmin, upload.single('image'), async (req: AuthenticatedRequest, res) => {
    try {
      const { destination, country, description, price, startDate, endDate } = req.body;

      // Validation
      if (!destination || !country || !description || !price || !startDate || !endDate) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      const numericPrice = parseFloat(price);
      if (numericPrice <= 0 || numericPrice > 10000) {
        return res.status(400).json({ error: 'Price must be between $1 and $10,000' });
      }

      // Date validation
      const start = new Date(startDate);
      const end = new Date(endDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (start < today) {
        return res.status(400).json({ error: 'Start date cannot be in the past' });
      }

      if (end <= start) {
        return res.status(400).json({ error: 'End date must be after start date' });
      }

      // Get or create country
      let countryRecord = await database.getCountryByName(country);
      if (!countryRecord) {
        // For now, return error if country doesn't exist
        return res.status(400).json({ error: 'Invalid country. Please select from available countries.' });
      }

      // Handle image upload
      let imageUrl = null;
      if (req.file) {
        imageUrl = `/api/uploads/${req.file.filename}`;
      }

      // Create vacation
      const vacation = await database.createVacation({
        destination,
        countryId: countryRecord.id,
        description,
        price: numericPrice,
        startDate,
        endDate,
        imageUrl
      });

      const formattedVacation = {
        id: vacation.id,
        destination: vacation.destination,
        country: vacation.country_name,
        description: vacation.description,
        price: vacation.price,
        startDate: vacation.start_date,
        endDate: vacation.end_date,
        imageUrl: vacation.image_url,
        likesCount: vacation.likes_count,
        isLiked: Boolean(vacation.is_liked)
      };

      res.status(201).json(formattedVacation);
    } catch (error) {
      console.error('Error creating vacation:', error);
      res.status(500).json({ error: 'Failed to create vacation' });
    }
  });

  app.put('/api/vacations/:id', authenticateToken, requireAdmin, upload.single('image'), async (req: AuthenticatedRequest, res) => {
    try {
      const vacationId = parseInt(req.params.id);
      const { destination, country, description, price, startDate, endDate } = req.body;

      // Check if vacation exists
      const existingVacation = await database.getVacationById(vacationId);
      if (!existingVacation) {
        return res.status(404).json({ error: 'Vacation not found' });
      }

      // Validation
      if (!destination || !country || !description || !price || !startDate || !endDate) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      const numericPrice = parseFloat(price);
      if (numericPrice <= 0 || numericPrice > 10000) {
        return res.status(400).json({ error: 'Price must be between $1 and $10,000' });
      }

      // Date validation (allow past dates for editing)
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (end <= start) {
        return res.status(400).json({ error: 'End date must be after start date' });
      }

      // Get country
      const countryRecord = await database.getCountryByName(country);
      if (!countryRecord) {
        return res.status(400).json({ error: 'Invalid country. Please select from available countries.' });
      }

      // Handle image upload (optional for edit)
      let imageUrl = existingVacation.image_url;
      if (req.file) {
        imageUrl = `/api/uploads/${req.file.filename}`;
      }

      // Update vacation
      const vacation = await database.updateVacation(vacationId, {
        destination,
        countryId: countryRecord.id,
        description,
        price: numericPrice,
        startDate,
        endDate,
        imageUrl
      });

      const formattedVacation = {
        id: vacation.id,
        destination: vacation.destination,
        country: vacation.country_name,
        description: vacation.description,
        price: vacation.price,
        startDate: vacation.start_date,
        endDate: vacation.end_date,
        imageUrl: vacation.image_url,
        likesCount: vacation.likes_count,
        isLiked: Boolean(vacation.is_liked)
      };

      res.json(formattedVacation);
    } catch (error) {
      console.error('Error updating vacation:', error);
      res.status(500).json({ error: 'Failed to update vacation' });
    }
  });

  app.delete('/api/vacations/:id', authenticateToken, requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const vacationId = parseInt(req.params.id);

      // Check if vacation exists
      const vacation = await database.getVacationById(vacationId);
      if (!vacation) {
        return res.status(404).json({ error: 'Vacation not found' });
      }

      // Delete vacation
      await database.deleteVacation(vacationId);

      res.json({ message: 'Vacation deleted successfully' });
    } catch (error) {
      console.error('Error deleting vacation:', error);
      res.status(500).json({ error: 'Failed to delete vacation' });
    }
  });

  // Like routes
  app.post('/api/vacations/:id/like', authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const vacationId = parseInt(req.params.id);
      const userId = req.user!.id;

      // Check if vacation exists
      const vacation = await database.getVacationById(vacationId);
      if (!vacation) {
        return res.status(404).json({ error: 'Vacation not found' });
      }

      // Add like
      await database.likeVacation(userId, vacationId);

      res.json({ message: 'Vacation liked successfully' });
    } catch (error) {
      console.error('Error liking vacation:', error);
      res.status(500).json({ error: 'Failed to like vacation' });
    }
  });

  app.delete('/api/vacations/:id/like', authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const vacationId = parseInt(req.params.id);
      const userId = req.user!.id;

      // Check if vacation exists
      const vacation = await database.getVacationById(vacationId);
      if (!vacation) {
        return res.status(404).json({ error: 'Vacation not found' });
      }

      // Remove like
      await database.unlikeVacation(userId, vacationId);

      res.json({ message: 'Vacation unliked successfully' });
    } catch (error) {
      console.error('Error unliking vacation:', error);
      res.status(500).json({ error: 'Failed to unlike vacation' });
    }
  });

  // Countries route
  app.get('/api/countries', async (req, res) => {
    try {
      const countries = await database.getAllCountries();
      res.json(countries);
    } catch (error) {
      console.error('Error fetching countries:', error);
      res.status(500).json({ error: 'Failed to fetch countries' });
    }
  });

  // Handle upload errors
  app.use(handleUploadError);

  const httpServer = createServer(app);
  return httpServer;
}
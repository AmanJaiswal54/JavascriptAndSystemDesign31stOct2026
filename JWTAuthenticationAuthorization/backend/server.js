const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
app.use(express.json());

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

const JWT_SECRET = process.env.JWT_SECRET || 'HELLO_WORLD_SECRET_KEY';
const PORT = process.env.PORT || 5055;
const COOKIE_NAME = 'token';

// In-memory store for demonstration (use a database and bcrypt in production)
// Seeded with a sample admin account so you can test role-based authorization immediately
const customers = [
  {
    customerId: 'CUST-1000',
    name: 'admin',
    email: 'admin@gmail.com',
    password: 'admin123',
    role: 'admin',
  },
];
let nextCustomerId = 1001;

// Helper to parse cookies from the incoming Cookie header
function getTokenFromCookieHeader(req) {
  const cookieHeader = req.headers['cookie'];
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(';');
  for (const part of cookies) {
    const [rawName, ...rest] = part.trim().split('=');
    if (rawName === COOKIE_NAME) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

// Helper to set the token cookie on the response
function setTokenCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 1000, // 1 hour in milliseconds (matches expiresIn: '1h')
  });
}

// Helper to clear the token cookie on logout
function clearTokenCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}

// Helper to validate customerId exists in the customer store
function findCustomerById(customerId) {
  return customers.find((c) => c.customerId === customerId);
}

// Authentication middleware: verifies JWT from Cookie header and loads current customer
function authenticateCustomer(req, res, next) {
  const token = getTokenFromCookieHeader(req);

  if (!token) {
    return res.status(401).json({ error: 'Token cookie is required' });
  }

  jwt.verify(token, JWT_SECRET, (err, payload) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    const customer = findCustomerById(payload.customerId);
    if (!customer) {
      return res.status(401).json({ error: 'Invalid customer ID in token' });
    }

    req.customer = {
      customerId: customer.customerId,
      name: customer.name,
      email: customer.email,
      role: customer.role,
    };
    next();
  });
}

// Authorization middleware: restricts route to specified roles
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.customer) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.customer.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient role permissions' });
    }
    next();
  };
}

// Authorization middleware: allows access only if user is admin or owns :customerId
function authorizeCustomerOwner(req, res, next) {
  if (!req.customer) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const targetId = req.params.customerId;
  if (req.customer.role === 'admin' || req.customer.customerId === targetId) {
    return next();
  }
  return res.status(403).json({ error: 'Forbidden: you can only access your own customer record' });
}

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like curl or mobile apps)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Cookie'],
  })
);

// Signup route: creates customer with 'customer' role and sets JWT cookie
app.post('/api/signup', (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  const existing = customers.find((c) => c.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const newCustomer = {
    customerId: `CUST-${nextCustomerId++}`,
    name,
    email,
    password, // Hash with bcrypt in production
    role: 'customer',
  };
  customers.push(newCustomer);

  const token = jwt.sign(
    { customerId: newCustomer.customerId, role: newCustomer.role },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  setTokenCookie(res, token);

  return res.status(201).json({
    message: 'Signup successful',
    customer: {
      customerId: newCustomer.customerId,
      name: newCustomer.name,
      email: newCustomer.email,
      role: newCustomer.role,
    },
  });
});

// Login route: validates credentials, verifies existing cookie token if present, or signs a new one
app.post('/api/login', (req, res) => {
  const { email, password, customerId } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const customer = customers.find(
    (c) => c.email.toLowerCase() === email.toLowerCase() && c.password === password
  );

  if (!customer) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // If customerId is provided on login, validate that it matches the account
  if (customerId && customerId.trim() !== customer.customerId) {
    return res.status(403).json({ error: 'Customer ID does not match this account' });
  }

  // Validate that the account has a valid customerId before signing or reusing
  if (!findCustomerById(customer.customerId)) {
    return res.status(400).json({ error: 'Customer ID validation failed' });
  }

  // Check if a valid token cookie is already present in the Cookie header
  const incomingToken = getTokenFromCookieHeader(req);
  if (incomingToken) {
    try {
      const payload = jwt.verify(incomingToken, JWT_SECRET);
      if (payload.customerId === customer.customerId && findCustomerById(payload.customerId)) {
        return res.json({
          message: 'Login successful (reused existing token)',
          customer: {
            customerId: customer.customerId,
            name: customer.name,
            email: customer.email,
            role: customer.role,
          },
        });
      }
    } catch (_) {
      // Token is invalid or expired; fall through and issue a new one
    }
  }

  const token = jwt.sign(
    { customerId: customer.customerId, role: customer.role },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  setTokenCookie(res, token);

  return res.json({
    message: 'Login successful',
    customer: {
      customerId: customer.customerId,
      name: customer.name,
      email: customer.email,
      role: customer.role,
    },
  });
});

// Logout route: clears the token cookie
app.post('/api/logout', (req, res) => {
  clearTokenCookie(res);
  return res.json({ message: 'Logged out successfully' });
});

// Protected route: returns authenticated customer details
app.get('/api/me', authenticateCustomer, (req, res) => {
  return res.json({ customer: req.customer });
});

// Authorized route: returns a specific customer if owner or admin
app.get(
  '/api/customers/:customerId',
  authenticateCustomer,
  authorizeCustomerOwner,
  (req, res) => {
    const target = findCustomerById(req.params.customerId);
    if (!target) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    return res.json({
      customer: {
        customerId: target.customerId,
        name: target.name,
        email: target.email,
        role: target.role,
      },
    });
  }
);

// Authorized admin-only route: lists all customers without passwords
app.get('/api/admin/customers', authenticateCustomer, authorizeRoles('admin'), (req, res) => {
  const safeCustomers = customers.map(({ password, ...rest }) => rest);
  return res.json({ customers: safeCustomers });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
# Wissen Seat Booking System - Design Document

## Table of Contents
1. [High-Level Design (HLD)](#high-level-design-hld)
2. [Low-Level Design (LLD)](#low-level-design-lld)
3. [Architecture Design](#architecture-design)

---

## High-Level Design (HLD)

### 1. System Overview
The Wissen Seat Booking System is a web-based application that manages office seat reservations for Wissen employees working in a hybrid rotation model. The system supports 50 total seats with 40 fixed seats and 10 flexible seats, managing two employee groups (A and B) on alternating weekly schedules.

### 2. Key Features
- **Authentication**: Email/password-based login with session management
- **Group-based Scheduling**: Automatic working day assignment based on 2-week rotation
- **Seat Booking**: Different booking rules for working vs non-working days
- **Seat Release**: Ability to release booked seats, increasing flexible seat pool
- **Real-time Availability**: Dynamic seat availability tracking per day

### 3. System Components

#### 3.1 Frontend Layer
- **Technology**: HTML, CSS, Vanilla JavaScript
- **Components**:
  - Login Page: User authentication interface
  - Dashboard: Main booking interface with weekly view
  - Navigation Bar: User info and logout functionality

#### 3.2 Backend Layer
- **Technology**: Node.js with Express.js
- **Components**:
  - Authentication Service
  - Schedule Calculator Service
  - Booking Management Service
  - Seat Availability Service

#### 3.3 Database Layer
- **Technology**: MongoDB with Mongoose ODM
- **Collections**:
  - Users: Employee information and credentials
  - Bookings: Seat booking records
  - DailySeats: Daily seat availability tracking

### 4. Core Business Logic

#### 4.1 Week Rotation Schedule
```
Week 1 (Odd weeks):
- Group A: Mon, Tue, Wed
- Group B: Thu, Fri

Week 2 (Even weeks):
- Group A: Thu, Fri
- Group B: Mon, Tue, Wed
```

#### 4.2 Seat Allocation Rules
1. **Working Day Booking**:
   - Employees book from 40 reserved seats
   - Marked as "REGULAR" seat type

2. **Non-Working Day Booking** (Flexible):
   - Employees book from flexible pool: 10 + released seats
   - Marked as "FLEX" seat type

3. **Seat Release**:
   - Released seats add to flexible pool
   - Booking status changed to "RELEASED"

### 5. High-Level Data Flow

```
User Login → Authentication → Session Creation → Dashboard Load
              ↓
Dashboard → Fetch Schedule → Fetch Seat Availability → Render Weekly View
              ↓
User Action (Book/Release) → Validate Rules → Update Database → Update UI
```

---

## Low-Level Design (LLD)

### 1. Database Schema Design

#### 1.1 Users Collection
```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  group: String (enum: ["A", "B"], required),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `email`: Unique index for login lookup

#### 1.2 Bookings Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User', required),
  date: Date (required),
  status: String (enum: ["BOOKED", "RELEASED"], required),
  seatType: String (enum: ["REGULAR", "FLEX"], required),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- Compound index: `{userId: 1, date: 1}` (unique)
- Index: `{date: 1, status: 1}` for availability queries

#### 1.3 DailySeats Collection
```javascript
{
  _id: ObjectId,
  date: Date (required, unique),
  totalSeats: Number (default: 50),
  regularBooked: Number (default: 0),
  flexBooked: Number (default: 0),
  releasedSeats: Number (default: 0),
  availableFlexSeats: Number (computed: 10 + releasedSeats),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `date`: Unique index for daily tracking

### 2. API Endpoint Specifications

#### 2.1 Authentication Routes (`/api/auth`)

**POST /api/auth/login**
```javascript
Request Body:
{
  name: String,
  email: String,
  password: String,
  group: String ("A" | "B")
}

Response (200):
{
  success: true,
  user: {
    id: String,
    name: String,
    email: String,
    group: String
  },
  token: String
}

Response (400/401):
{
  success: false,
  message: String
}
```

**GET /api/auth/me**
```javascript
Headers:
{
  Authorization: "Bearer <token>"
}

Response (200):
{
  success: true,
  user: {
    id: String,
    name: String,
    email: String,
    group: String
  }
}
```

**POST /api/auth/logout**
```javascript
Response (200):
{
  success: true,
  message: "Logged out successfully"
}
```

#### 2.2 Schedule Routes (`/api/schedule`)

**GET /api/schedule**
```javascript
Headers:
{
  Authorization: "Bearer <token>"
}

Response (200):
{
  success: true,
  weekNumber: Number,
  workingDays: Array<String>, // e.g., ["Monday", "Tuesday", "Wednesday"]
  group: String
}
```

#### 2.3 Booking Routes (`/api/booking`)

**GET /api/booking/seats/:date**
```javascript
Parameters:
- date: String (YYYY-MM-DD format)

Response (200):
{
  success: true,
  date: String,
  isWorkingDay: Boolean,
  availableSeats: Number,
  userBooking: {
    status: String | null,
    seatType: String | null
  },
  seatDetails: {
    totalSeats: 50,
    regularBooked: Number,
    flexBooked: Number,
    regularAvailable: Number,
    flexAvailable: Number
  }
}
```

**POST /api/booking/book**
```javascript
Request Body:
{
  date: String (YYYY-MM-DD)
}

Response (200):
{
  success: true,
  message: "Seat booked successfully",
  booking: {
    date: String,
    status: "BOOKED",
    seatType: String
  }
}

Response (400):
{
  success: false,
  message: String // "Already booked", "No seats available", etc.
}
```

**POST /api/booking/release**
```javascript
Request Body:
{
  date: String (YYYY-MM-DD)
}

Response (200):
{
  success: true,
  message: "Seat released successfully"
}

Response (400):
{
  success: false,
  message: String // "No booking found", etc.
}
```

### 3. Core Algorithms

#### 3.1 Week Number Calculation
```javascript
function getWeekNumber(date) {
  // Calculate week number from a reference start date
  const startDate = new Date('2025-01-06'); // Reference Monday
  const diffTime = date.getTime() - startDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const weekNumber = Math.floor(diffDays / 7) + 1;
  return weekNumber;
}

function getWorkingDays(group, weekNumber) {
  const isOddWeek = weekNumber % 2 === 1;

  if (group === 'A') {
    return isOddWeek
      ? ['Monday', 'Tuesday', 'Wednesday']
      : ['Thursday', 'Friday'];
  } else { // Group B
    return isOddWeek
      ? ['Thursday', 'Friday']
      : ['Monday', 'Tuesday', 'Wednesday'];
  }
}

function isWorkingDay(date, group) {
  const weekNumber = getWeekNumber(date);
  const workingDays = getWorkingDays(group, weekNumber);
  const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
  return workingDays.includes(dayName);
}
```

#### 3.2 Seat Booking Algorithm
```javascript
async function bookSeat(userId, date) {
  // Step 1: Check if user already has booking
  const existingBooking = await Booking.findOne({
    userId: userId,
    date: date,
    status: 'BOOKED'
  });

  if (existingBooking) {
    throw new Error('Already booked for this date');
  }

  // Step 2: Get user details
  const user = await User.findById(userId);

  // Step 3: Determine if working day
  const isWorking = isWorkingDay(new Date(date), user.group);

  // Step 4: Get or create daily seats record
  let dailySeats = await DailySeat.findOne({ date: date });
  if (!dailySeats) {
    dailySeats = await DailySeat.create({ date: date });
  }

  // Step 5: Check availability and determine seat type
  let seatType;

  if (isWorking) {
    // Working day - use regular seat
    const availableRegular = 40 - dailySeats.regularBooked;
    if (availableRegular <= 0) {
      throw new Error('No regular seats available');
    }
    seatType = 'REGULAR';
    dailySeats.regularBooked += 1;
  } else {
    // Non-working day - use flex seat
    const availableFlex = 10 + dailySeats.releasedSeats - dailySeats.flexBooked;
    if (availableFlex <= 0) {
      throw new Error('No flexible seats available');
    }
    seatType = 'FLEX';
    dailySeats.flexBooked += 1;
  }

  // Step 6: Create booking and update daily seats
  const booking = await Booking.create({
    userId: userId,
    date: date,
    status: 'BOOKED',
    seatType: seatType
  });

  await dailySeats.save();

  return booking;
}
```

#### 3.3 Seat Release Algorithm
```javascript
async function releaseSeat(userId, date) {
  // Step 1: Find active booking
  const booking = await Booking.findOne({
    userId: userId,
    date: date,
    status: 'BOOKED'
  });

  if (!booking) {
    throw new Error('No active booking found for this date');
  }

  // Step 2: Update booking status
  booking.status = 'RELEASED';
  await booking.save();

  // Step 3: Update daily seats
  const dailySeats = await DailySeat.findOne({ date: date });

  if (booking.seatType === 'REGULAR') {
    dailySeats.regularBooked -= 1;
    dailySeats.releasedSeats += 1;
  } else {
    dailySeats.flexBooked -= 1;
  }

  await dailySeats.save();

  return booking;
}
```

### 4. Frontend Component Design

#### 4.1 Login Page (login.html)
**Structure**:
```html
<div class="login-container">
  <form id="loginForm">
    <input type="text" name="name" required>
    <input type="email" name="email" required>
    <input type="password" name="password" required>
    <select name="group" required>
      <option value="A">Group A</option>
      <option value="B">Group B</option>
    </select>
    <button type="submit">Login</button>
  </form>
</div>
```

**JavaScript Functions**:
- `handleLogin(event)`: Form submission handler
- `authenticateUser(credentials)`: API call to /api/auth/login
- `storeAuthToken(token)`: Store token in localStorage
- `redirectToDashboard()`: Navigate to dashboard

#### 4.2 Dashboard Page (dashboard.html)
**Structure**:
```html
<nav class="navbar">
  <h1>Office Seat Booking</h1>
  <div class="user-info">
    <span id="userName"></span>
    <button id="logoutBtn">Logout</button>
  </div>
</nav>

<main class="dashboard">
  <section class="user-card">
    <!-- User info, group, week, working days -->
  </section>

  <section class="weekly-grid">
    <!-- 5 day cards (Mon-Fri) -->
  </section>
</main>
```

**JavaScript Functions**:
- `loadDashboard()`: Initialize dashboard on page load
- `fetchUserInfo()`: API call to /api/auth/me
- `fetchSchedule()`: API call to /api/schedule
- `fetchSeatsForWeek()`: Batch API calls for Mon-Fri
- `renderUserCard(userData, scheduleData)`: Render user info section
- `renderWeeklyGrid(seatsData)`: Render day cards
- `handleBookSeat(date)`: Book button click handler
- `handleReleaseSeat(date)`: Release button click handler
- `updateCardState(date, newData)`: Update specific day card

#### 4.3 Day Card Component
```html
<div class="day-card" data-date="2025-01-06">
  <h3 class="day-name">Monday</h3>
  <p class="day-type">Working Day</p>
  <p class="available-seats">Available: 25</p>
  <div class="card-actions">
    <button class="btn-book">Book Seat</button>
    <button class="btn-release" disabled>Release Seat</button>
  </div>
</div>
```

**State Management**:
```javascript
const cardStates = {
  available: { color: 'green', bookEnabled: true, releaseEnabled: false },
  booked: { color: 'blue', bookEnabled: false, releaseEnabled: true },
  full: { color: 'red', bookEnabled: false, releaseEnabled: false },
  notAllowed: { color: 'grey', bookEnabled: false, releaseEnabled: false }
};
```

### 5. Validation Rules

#### 5.1 Backend Validations
1. **Duplicate Booking Prevention**:
   ```javascript
   // Check if user already has BOOKED status for date
   if (existingBooking && existingBooking.status === 'BOOKED') {
     return error('Already booked');
   }
   ```

2. **Seat Availability Check**:
   ```javascript
   if (isWorkingDay && availableRegular <= 0) {
     return error('No regular seats available');
   }
   if (!isWorkingDay && availableFlex <= 0) {
     return error('No flexible seats available');
   }
   ```

3. **Date Validation**:
   ```javascript
   const bookingDate = new Date(date);
   const today = new Date();
   today.setHours(0, 0, 0, 0);

   if (bookingDate < today) {
     return error('Cannot book past dates');
   }
   ```

4. **User Authentication**:
   ```javascript
   // Middleware to verify token/session
   if (!req.user) {
     return res.status(401).json({ success: false, message: 'Unauthorized' });
   }
   ```

#### 5.2 Frontend Validations
1. **Form Input Validation**:
   ```javascript
   if (!name || !email || !password || !group) {
     showError('All fields are required');
     return;
   }

   if (!isValidEmail(email)) {
     showError('Invalid email format');
     return;
   }
   ```

2. **Button State Management**:
   ```javascript
   // Disable book button if:
   // - Already booked
   // - No seats available
   // - Past date
   ```

### 6. Error Handling

#### 6.1 Backend Error Responses
```javascript
// Standard error response format
{
  success: false,
  message: String,
  error: String (optional, for debugging)
}

// Common error codes:
// 400 - Bad Request (validation errors)
// 401 - Unauthorized (authentication failed)
// 404 - Not Found
// 500 - Internal Server Error
```

#### 6.2 Frontend Error Handling
```javascript
async function handleAPIError(error) {
  if (error.status === 401) {
    // Redirect to login
    localStorage.removeItem('authToken');
    window.location.href = 'login.html';
  } else {
    // Show error message to user
    showNotification(error.message || 'An error occurred', 'error');
  }
}
```

---

## Architecture Design

### 1. System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                  WISSEN CLIENT LAYER                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ login.html   │  │dashboard.html│  │  style.css   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌─────────────────────────────────────────────────────┐    │
│  │            script.js (Vanilla JavaScript)           │    │
│  │  - API Client                                       │    │
│  │  - DOM Manipulation                                 │    │
│  │  - State Management                                 │    │
│  └─────────────────────────────────────────────────────┘    │
└────────────────────────────┬─────────────────────────────────┘
                             │ HTTP/HTTPS
                             │ REST API
                             │
┌────────────────────────────┴─────────────────────────────────┐
│                     APPLICATION LAYER                         │
│  ┌────────────────────────────────────────────────────┐      │
│  │              Express.js Server                      │      │
│  │                 (server.js)                         │      │
│  └────────────────────────────────────────────────────┘      │
│  ┌────────────────────────────────────────────────────┐      │
│  │                  Middleware                         │      │
│  │  - Authentication (auth middleware)                 │      │
│  │  - CORS                                             │      │
│  │  - Body Parser                                      │      │
│  │  - Error Handler                                    │      │
│  └────────────────────────────────────────────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │ Auth Routes  │  │Booking Routes│  │Schedule Routes│       │
│  │  /api/auth   │  │ /api/booking │  │ /api/schedule │       │
│  └──────┬───────┘  └──────┬───────┘  └──────┬────────┘       │
│         │                 │                  │                │
│  ┌──────┴─────────────────┴──────────────────┴────────┐      │
│  │                  Controllers                        │      │
│  │  - AuthController                                   │      │
│  │  - BookingController                                │      │
│  │  - ScheduleController                               │      │
│  └─────────────────────────┬───────────────────────────┘      │
│                            │                                  │
│  ┌─────────────────────────┴───────────────────────────┐     │
│  │                  Business Logic                      │     │
│  │  - Week Calculation Service                          │     │
│  │  - Seat Allocation Service                           │     │
│  │  - Validation Service                                │     │
│  └─────────────────────────┬───────────────────────────┘     │
└────────────────────────────┼──────────────────────────────────┘
                             │
                             │ Mongoose ODM
                             │
┌────────────────────────────┴──────────────────────────────────┐
│                      DATA LAYER                                │
│  ┌────────────────────────────────────────────────────┐       │
│  │                MongoDB Database                     │       │
│  └────────────────────────────────────────────────────┘       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   Users      │  │   Bookings   │  │ DailySeats   │        │
│  │ Collection   │  │  Collection  │  │  Collection  │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
└───────────────────────────────────────────────────────────────┘
```

### 2. Component Interaction Flow

#### 2.1 User Login Flow
```
User (Browser)
    │
    ├─► 1. Submit login form (login.html)
    │
    ├─► 2. POST /api/auth/login
    │       {name, email, password, group}
    │
Express Server
    │
    ├─► 3. AuthController.login()
    │
    ├─► 4. Check if user exists
    │       └─► Query Users collection
    │
    ├─► 5. If not exists, create user
    │       └─► Hash password
    │       └─► Insert into Users collection
    │
    ├─► 6. If exists, verify password
    │       └─► Compare hashed password
    │
    ├─► 7. Generate session/token
    │
    └─► 8. Return user data + token
             │
User (Browser) ◄─┘
    │
    └─► 9. Store token in localStorage
    │
    └─► 10. Redirect to dashboard.html
```

#### 2.2 Dashboard Load Flow
```
User (Browser)
    │
    ├─► 1. Load dashboard.html
    │
    ├─► 2. GET /api/auth/me
    │       Headers: {Authorization: token}
    │
Express Server
    │
    ├─► 3. Auth middleware validates token
    │
    ├─► 4. Return user data
    │
User (Browser) ◄─┘
    │
    ├─► 5. GET /api/schedule
    │
Express Server
    │
    ├─► 6. Calculate current week number
    │
    ├─► 7. Determine working days for user's group
    │
    ├─► 8. Return schedule data
    │
User (Browser) ◄─┘
    │
    ├─► 9. GET /api/booking/seats/:date (x5 for Mon-Fri)
    │
Express Server
    │
    ├─► 10. For each date:
    │       ├─► Check if working day for user
    │       ├─► Query DailySeats collection
    │       ├─► Query user's booking status
    │       └─► Calculate availability
    │
    └─► 11. Return seat data for each day
             │
User (Browser) ◄─┘
    │
    └─► 12. Render user card and weekly grid
```

#### 2.3 Seat Booking Flow
```
User (Browser)
    │
    ├─► 1. Click "Book Seat" button
    │
    ├─► 2. POST /api/booking/book
    │       Body: {date: "2025-01-06"}
    │
Express Server
    │
    ├─► 3. BookingController.bookSeat()
    │
    ├─► 4. Validate user authentication
    │
    ├─► 5. Check for existing booking
    │       └─► Query Bookings collection
    │
    ├─► 6. Get user group from Users collection
    │
    ├─► 7. Calculate if working day
    │
    ├─► 8. Get/Create DailySeats record
    │       └─► Query DailySeats collection
    │
    ├─► 9. Validate seat availability
    │       ├─► Working day: Check regular seats
    │       └─► Non-working day: Check flex seats
    │
    ├─► 10. Transaction:
    │       ├─► Create Booking document
    │       └─► Update DailySeats counters
    │
    └─► 11. Return success response
             │
User (Browser) ◄─┘
    │
    ├─► 12. Update button states
    │
    └─► 13. Update available seats count
```

#### 2.4 Seat Release Flow
```
User (Browser)
    │
    ├─► 1. Click "Release Seat" button
    │
    ├─► 2. POST /api/booking/release
    │       Body: {date: "2025-01-06"}
    │
Express Server
    │
    ├─► 3. BookingController.releaseSeat()
    │
    ├─► 4. Find active booking
    │       └─► Query Bookings collection
    │
    ├─► 5. Validate booking exists
    │
    ├─► 6. Transaction:
    │       ├─► Update Booking.status = "RELEASED"
    │       ├─► Decrement DailySeats counter
    │       └─► Increment releasedSeats if REGULAR type
    │
    └─► 7. Return success response
             │
User (Browser) ◄─┘
    │
    ├─► 8. Update button states
    │
    └─► 9. Update available seats count
```

### 3. Data Flow Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Request Flow                          │
└─────────────────────────────────────────────────────────┘

Browser                 Express                MongoDB
   │                       │                      │
   ├─── HTTP Request ─────►│                      │
   │                       │                      │
   │                       ├─ Middleware          │
   │                       │   (Auth, CORS)       │
   │                       │                      │
   │                       ├─ Route Handler       │
   │                       │                      │
   │                       ├─ Controller          │
   │                       │   (Business Logic)   │
   │                       │                      │
   │                       ├─── Query ───────────►│
   │                       │                      │
   │                       │                      ├─ Execute
   │                       │                      │
   │                       │◄─── Result ──────────┤
   │                       │                      │
   │                       ├─ Format Response     │
   │                       │                      │
   │◄─── HTTP Response ────┤                      │
   │                       │                      │

┌─────────────────────────────────────────────────────────┐
│                  State Management                        │
└─────────────────────────────────────────────────────────┘

Browser State:
- localStorage: authToken
- Session State: user info, schedule, current bookings

Server State:
- Session/Token Store
- Request Context

Database State:
- Persistent: Users, Bookings, DailySeats
```

### 4. Security Architecture

#### 4.1 Authentication & Authorization
```
┌──────────────────────────────────────────────────────┐
│              Authentication Flow                      │
└──────────────────────────────────────────────────────┘

1. Login Request
   ├─► Validate credentials
   ├─► Hash password (bcrypt)
   └─► Generate token/session

2. Token Storage
   └─► localStorage (client-side)

3. Subsequent Requests
   ├─► Extract token from Authorization header
   ├─► Verify token
   └─► Attach user to request object

4. Protected Routes
   └─► Auth middleware validates before controller
```

#### 4.2 Security Measures
1. **Password Hashing**: bcrypt with salt rounds
2. **Input Validation**: Sanitize all user inputs
3. **CORS Configuration**: Restrict allowed origins
4. **Rate Limiting**: Prevent brute force attacks
5. **Session Management**: Secure token generation
6. **SQL Injection Prevention**: Mongoose parameterized queries
7. **XSS Prevention**: Content-Type headers, input sanitization

### 5. Deployment Architecture

```
┌─────────────────────────────────────────────────────┐
│              Development Environment                 │
└─────────────────────────────────────────────────────┘

Frontend:
- Serve via file:// or local server
- Port: N/A (static files) or 3001

Backend:
- Node.js Express server
- Port: 3000
- Environment: Development

Database:
- MongoDB (local or Atlas)
- Port: 27017 (local)

┌─────────────────────────────────────────────────────┐
│             Production Architecture                  │
└─────────────────────────────────────────────────────┘

┌──────────────┐
│   Browser    │
└──────┬───────┘
       │
       ├─ HTTPS (443)
       │
┌──────▼───────────────────────────────────────────┐
│            CDN / Static Hosting               │
│         (Frontend: HTML, CSS, JS)             │
└──────┬───────────────────────────────────────────┘
       │
       ├─ API Calls (HTTPS)
       │
┌──────▼───────────────────────────────────────────┐
│         Application Server                     │
│         (Node.js + Express)                    │
│         - Load Balancer                        │
│         - Multiple instances                   │
└──────┬───────────────────────────────────────────┘
       │
       ├─ MongoDB Connection
       │
┌──────▼───────────────────────────────────────────┐
│         MongoDB Atlas                          │
│         - Replica Set                          │
│         - Automatic Backups                    │
└────────────────────────────────────────────────────┘
```

### 6. Scalability Considerations

#### 6.1 Database Optimization
- **Indexes**: Proper indexes on frequently queried fields
- **Connection Pooling**: MongoDB connection pool
- **Query Optimization**: Aggregation pipelines for complex queries

#### 6.2 Application Optimization
- **Caching Strategy**:
  - Cache schedule calculations
  - Cache daily seat availability (TTL: 1 minute)
  - Session caching

- **Load Balancing**: Multiple Express instances behind load balancer

- **API Rate Limiting**: Per-user rate limits

#### 6.3 Frontend Optimization
- **Minification**: Minify JS/CSS
- **CDN**: Serve static assets via CDN
- **Lazy Loading**: Load dashboard data on-demand
- **Debouncing**: Debounce API calls

### 7. Monitoring & Logging

```
Application Logs:
├─ Authentication attempts
├─ Booking/Release actions
├─ API errors
└─ Performance metrics

Database Logs:
├─ Query performance
├─ Connection pool status
└─ Error logs

Client Logs:
├─ Console errors
├─ API failures
└─ User actions (analytics)
```

### 8. Project Structure

```
wissen-seat-booking/
│
├── backend/
│   ├── config/
│   │   └── database.js           # MongoDB connection
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── Booking.js            # Booking schema
│   │   └── DailySeat.js          # DailySeat schema
│   ├── routes/
│   │   ├── auth.js               # Auth routes
│   │   ├── booking.js            # Booking routes
│   │   └── schedule.js           # Schedule routes
│   ├── controllers/
│   │   ├── authController.js     # Auth logic
│   │   ├── bookingController.js  # Booking logic
│   │   └── scheduleController.js # Schedule logic
│   ├── middleware/
│   │   ├── auth.js               # Auth middleware
│   │   └── errorHandler.js       # Error handling
│   ├── services/
│   │   ├── weekCalculator.js     # Week number logic
│   │   └── seatAllocator.js      # Seat allocation logic
│   ├── utils/
│   │   └── validators.js         # Input validation
│   ├── .env                      # Environment variables
│   ├── package.json
│   └── server.js                 # Entry point
│
├── frontend/
│   ├── assets/
│   │   └── logo.png
│   ├── css/
│   │   └── style.css             # Styles
│   ├── js/
│   │   ├── login.js              # Login logic
│   │   ├── dashboard.js          # Dashboard logic
│   │   ├── api.js                # API client
│   │   └── utils.js              # Helper functions
│   ├── login.html                # Login page
│   └── dashboard.html            # Dashboard page
│
├── README.md
└── .gitignore
```

---

## Summary

This design document provides a comprehensive blueprint for the Wissen Seat Booking System:

1. **HLD** covers the system overview, components, and business logic at a high level
2. **LLD** details the database schemas, API specifications, algorithms, and validation rules
3. **Architecture** illustrates the system structure, data flow, security measures, and deployment strategy

The design follows a three-tier architecture (Client, Application, Database) with clear separation of concerns, making the system maintainable, scalable, and easy to understand for Wissen developers.

---

**© 2026 Wissen Technology. All rights reserved.**

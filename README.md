# Wissen Seat Booking System

A full-stack web application for managing Wissen office seat reservations with a 2-week rotation schedule for employee groups.

## Features

- **User Authentication**: Simple email/password login with session management
- **Group-based Scheduling**: Automatic working day assignment for Groups A and B
- **Seat Booking**: Book regular seats on working days or flexible seats on non-working days
- **Seat Release**: Release booked seats to increase the flexible seat pool
- **Real-time Availability**: Dynamic seat availability tracking
- **Clean UI**: Simple, professional interface with responsive design

## Screenshots

### Login Page
![Login Page](.screenshots/login%20page%20view.png)

### Login with Credentials
![Login Page with Credentials](.screenshots/login%20page%20with%20credentials%20added%20view.png)

### Dashboard After Login
![Dashboard After Login](.screenshots/view%20of%20dashboard%20after%20login.png)

### Dashboard After Booking
![Dashboard After Booking](.screenshots/dashboad%20view%20after%20booking.png)

### Database User Table
![Database User Table](.screenshots/database%20user%20table%20view.png)

## Technology Stack

### Frontend
- HTML5
- CSS3
- Vanilla JavaScript
- Fetch API

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- Express Session
- bcryptjs for password hashing

## Project Structure

```
wissen-seat-booking/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Booking.js
│   │   └── DailySeat.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── booking.js
│   │   └── schedule.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   └── scheduleController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── services/
│   │   └── weekCalculator.js
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── utils.js
│   │   ├── login.js
│   │   └── dashboard.js
│   ├── login.html
│   └── dashboard.html
├── design.md
├── plan.txt
└── README.md
```

## Installation & Setup

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   - Edit `.env` file and update:
     - `MONGODB_URI`: Your MongoDB connection string
     - `SESSION_SECRET`: A secure random string for session encryption
     - `PORT`: Server port (default: 3000)

4. Start MongoDB:
   - If using local MongoDB:
     ```bash
     mongod
     ```
   - If using MongoDB Atlas, ensure your connection string is correct in `.env`

5. Start the backend server:
   ```bash
   npm start
   ```

   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:3000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Open `login.html` in your web browser:
   - Double-click the file, or
   - Use a local web server (recommended):
     ```bash
     # Using Python 3
     python -m http.server 8000

     # Using Node.js http-server
     npx http-server -p 8000
     ```

   Then visit `http://localhost:8000/login.html`

## Usage

### Login

1. Open `login.html` in your browser
2. Enter your credentials:
   - **Name**: Your full name
   - **Email**: Your email address
   - **Password**: At least 6 characters
   - **Group**: Select Group A or Group B
3. Click **Login**
   - If you're a new user, an account will be created automatically
   - If you're an existing user, your password will be verified

![Login Page Example](.screenshots/login%20page%20with%20credentials%20added%20view.png)

### Dashboard

After login, you'll see:

1. **User Information Card**:
   - Your name and group
   - Current week number
   - Your working days for this week

2. **Weekly Booking Grid** (Monday to Friday):
   - Each day shows:
     - Day name
     - Whether it's a working or non-working day for you
     - Available seats
     - Book/Release buttons

![Dashboard View](.screenshots/view%20of%20dashboard%20after%20login.png)

### Booking Seats

Click the **"Book Seat"** button on any available day. The system will:
- Update the seat availability
- Change button states
- Show confirmation notification
- Update the UI in real-time

![Dashboard After Booking](.screenshots/dashboad%20view%20after%20booking.png)

### Booking Rules

- **Working Days**:
  - You can book from 40 reserved seats
  - Marked as "REGULAR" seat type

- **Non-Working Days** (Flexible):
  - You can book from flexible pool: 10 + released seats
  - Marked as "FLEX" seat type

- **Seat Release**:
  - Released regular seats add to the flexible pool
  - Released flexible seats are returned to the pool

### Schedule Logic

The system uses a 2-week rotation:

**Week 1 (Odd weeks)**:
- Group A: Monday, Tuesday, Wednesday
- Group B: Thursday, Friday

**Week 2 (Even weeks)**:
- Group A: Thursday, Friday
- Group B: Monday, Tuesday, Wednesday

## API Documentation

### Authentication

**POST** `/api/auth/login`
- Body: `{ name, email, password, group }`
- Response: User object and session cookie

**GET** `/api/auth/me`
- Response: Current user information

**POST** `/api/auth/logout`
- Response: Success message

### Schedule

**GET** `/api/schedule`
- Response: Week number and working days for current user

### Booking

**GET** `/api/booking/seats/:date`
- Response: Seat availability for specified date

**POST** `/api/booking/book`
- Body: `{ date }`
- Response: Booking confirmation

**POST** `/api/booking/release`
- Body: `{ date }`
- Response: Release confirmation

## Database Schema

### Users Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  group: "A" | "B"
}
```

![Database Users Table](.screenshots/database%20user%20table%20view.png)

### Bookings Collection
```javascript
{
  userId: ObjectId,
  date: Date,
  status: "BOOKED" | "RELEASED",
  seatType: "REGULAR" | "FLEX"
}
```

### DailySeats Collection
```javascript
{
  date: Date,
  totalSeats: 50,
  regularBooked: Number,
  flexBooked: Number,
  releasedSeats: Number
}
```

## Development

### Adding Demo Data

You can create sample users by logging in with different credentials. The system will automatically create user accounts on first login.

Example Wissen users:
- Alice (alice@wissen.com, Group A)
- Bob (bob@wissen.com, Group B)
- Carol (carol@wissen.com, Group A)
- David (david@wissen.com, Group B)
- Emma (emma@wissen.com, Group A)

### Modifying the Schedule

To change the schedule start date, edit `backend/services/weekCalculator.js`:

```javascript
const startDate = new Date('2025-01-06'); // Set your start date (a Monday)
```

### Customizing Seat Numbers

To change the total seats, edit the models and business logic:
- Total seats: Update `DailySeat` model default value
- Regular seats: Update logic in `bookingController.js`
- Flexible seats: Update calculation in `weekCalculator.js`

## Troubleshooting

### Cannot connect to MongoDB
- Ensure MongoDB is running
- Check your `MONGODB_URI` in `.env`
- For MongoDB Atlas, ensure your IP is whitelisted

### CORS errors
- Ensure backend server is running on port 3000
- Check that `API_BASE_URL` in `frontend/js/api.js` matches your backend URL

### Session not persisting
- Check that cookies are enabled in your browser
- Ensure `credentials: 'include'` is set in fetch requests

### Booking validation errors
- Verify the date format is YYYY-MM-DD
- Check that the date is not in the past
- Ensure seats are available for the selected day

## Security Considerations

For production deployment:

1. **Environment Variables**:
   - Use strong `SESSION_SECRET`
   - Never commit `.env` to version control

2. **CORS**:
   - Update CORS settings to allow only specific origins
   - Remove `origin: true` in production

3. **HTTPS**:
   - Enable HTTPS for all communications
   - Set `secure: true` for session cookies

4. **Rate Limiting**:
   - Add rate limiting to prevent abuse
   - Use packages like `express-rate-limit`

5. **Input Validation**:
   - All user inputs are validated
   - Use additional validation libraries if needed

## License

This project is developed by Jashan Sahni.

## Support

For issues or questions, please contact Jashan Sahni support team or refer to the design document (`design.md`).

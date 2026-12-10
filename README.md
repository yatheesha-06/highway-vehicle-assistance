# Highway Vehicle Assistance 🚗

A web-based vehicle breakdown assistance platform that allows customers to submit service requests and track booking status, while administrators manage customer bookings through a secure dashboard.

## Features

### Customer Features
- Submit vehicle assistance requests.
- Enter customer, vehicle, and breakdown details.
- Share GPS coordinates when available.
- Receive a booking ID.
- Track booking status.

### Admin Features
- Secure admin login using JWT authentication.
- View customer service requests.
- Update booking statuses.
- Manage bookings through an admin dashboard.
- Session-based frontend logout.

### Backend Security
- Password hashing using bcryptjs.
- JWT-based authentication.
- Login rate limiting.
- Input validation.
- Invalid booking ID handling.
- JSON request-size protection.
- Centralized error handling.

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens
- bcryptjs
- express-rate-limit
- dotenv
- CORS

## Project Structure

```text
highway-vehicle-assistance/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   └── .gitignore
│
├── frontend/
│   ├── homepage.html
│   ├── loginpage.html
│   ├── register.html
│   ├── dashboard.html
│   ├── admin.html
│   ├── servicerequest.html
│   ├── bookingstatus.html
│   ├── serviceprovider.html
│   ├── trackmechanic.html
│   └── script.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yatheesha-06/highway-vehicle-assistance.git
```

### 2. Open the Backend Folder

```bash
cd highway-vehicle-assistance/backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the backend folder using `.env.example` as a template.

Configure these variables:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/highwaydb
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=your_bcrypt_password_hash
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d
```

Use your own secure credentials. Never upload `.env` to GitHub.

### 5. Start the Backend

```bash
npm start
```

Backend server:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 6. Open the Frontend

Open the required HTML pages using VS Code Live Server or another local web server.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/requests` | Create a booking |
| GET | `/api/requests/:id` | Track a booking |
| POST | `/api/admin/login` | Admin login |
| POST | `/api/admin/logout` | Admin logout response |
| GET | `/api/requests` | View all bookings (admin) |
| PATCH | `/api/requests/:id/status` | Update booking status (admin) |
| GET | `/api/health` | Check server health |

Admin endpoints require JWT authentication where applicable.

## Booking Statuses

- Pending
- Assigned
- In Progress
- Completed
- Cancelled

## Testing

The backend has been manually tested for:

- Successful booking creation.
- Invalid phone number rejection.
- Invalid vehicle type rejection.
- Missing required fields.
- Invalid GPS coordinates.
- Invalid booking IDs.
- Non-existent bookings.
- Malformed JSON requests.
- Oversized request rejection.
- API health checks.

## Future Improvements

- Online payment integration.
- Mechanic location tracking.
- SMS notifications.
- Deployment to a cloud hosting platform.
- Improved admin and customer experience.

## Author

**Yatheesha**

GitHub: https://github.com/yatheesha-06

## License

This project is currently available under the ISC license declared in the backend package configuration.

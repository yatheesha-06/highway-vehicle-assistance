
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");

const app = express();

// =====================================
// CONFIGURATION
// =====================================

const PORT = process.env.PORT || 5000;

const MONGODB_URI =
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/highwaydb";

const ALLOWED_VEHICLES = [
    "Car",
    "Bike",
    "Truck",
    "Bus",
    "Other"
];

const ALLOWED_STATUSES = [
    "Pending",
    "Assigned",
    "In Progress",
    "Completed",
    "Cancelled"
];

// =====================================
// MIDDLEWARE
// =====================================

app.use(cors());

app.use(express.json({ limit: "10kb" }));

app.use(express.urlencoded({
    extended: true,
    limit: "10kb"
}));

// =====================================
// ADMIN LOGIN RATE LIMITER
// =====================================

const adminLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});

// =====================================
// DATABASE MODEL
// =====================================

const requestSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 80
        },

        phone: {
            type: String,
            required: true,
            trim: true,
            match: /^[6-9]\d{9}$/
        },

        vehicle: {
            type: String,
            required: true,
            enum: ALLOWED_VEHICLES
        },

        problem: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 500
        },

        location: {
            lat: {
                type: Number,
                min: -90,
                max: 90
            },
            lng: {
                type: Number,
                min: -180,
                max: 180
            }
        },

        status: {
            type: String,
            enum: ALLOWED_STATUSES,
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
);

const Request = mongoose.model("Request", requestSchema);

// =====================================
// ADMIN AUTHENTICATION
// =====================================

function authenticateAdmin(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }

        req.admin = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
}

// =====================================
// HEALTH CHECK
// =====================================

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Highway Vehicle Assistance API is running"
    });
});

// =====================================
// ADMIN LOGIN
// =====================================

app.post(
    "/api/admin/login",
    adminLoginLimiter,
    async (req, res, next) => {
        try {
            const { username, password } = req.body || {};

            if (
                typeof username !== "string" ||
                typeof password !== "string" ||
                !username.trim() ||
                !password
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Username and password are required"
                });
            }

            if (
                username.trim() !== process.env.ADMIN_USERNAME ||
                !process.env.ADMIN_PASSWORD_HASH ||
                !process.env.JWT_SECRET
            ) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid username or password"
                });
            }

            const passwordMatch = await bcrypt.compare(
                password,
                process.env.ADMIN_PASSWORD_HASH
            );

            if (!passwordMatch) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid username or password"
                });
            }

            const token = jwt.sign(
                {
                    username: username.trim(),
                    role: "admin"
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: process.env.JWT_EXPIRES_IN || "1d"
                }
            );

            return res.json({
                success: true,
                message: "Login successful",
                token
            });

        } catch (error) {
            next(error);
        }
    }
);

// =====================================
// ADMIN LOGOUT
// =====================================

app.post("/api/admin/logout", authenticateAdmin, (req, res) => {
    res.json({
        success: true,
        message: "Logout successful"
    });
});

// =====================================
// CUSTOMER BOOKING VALIDATION
// =====================================

function validateBooking(data) {
    const { name, phone, vehicle, problem, location } = data;

    if (
        typeof name !== "string" ||
        typeof phone !== "string" ||
        typeof vehicle !== "string" ||
        typeof problem !== "string"
    ) {
        return "Please provide valid booking details.";
    }

    if (name.trim().length < 2 || name.trim().length > 80) {
        return "Name must contain between 2 and 80 characters.";
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
        return "Please enter a valid 10-digit Indian mobile number.";
    }

    if (!ALLOWED_VEHICLES.includes(vehicle)) {
        return "Please select a valid vehicle type.";
    }

    if (problem.trim().length < 3 || problem.trim().length > 500) {
        return "Problem description must contain between 3 and 500 characters.";
    }

    if (location !== undefined && location !== null) {
        if (
            typeof location !== "object" ||
            Array.isArray(location) ||
            typeof location.lat !== "number" ||
            typeof location.lng !== "number" ||
            !Number.isFinite(location.lat) ||
            !Number.isFinite(location.lng) ||
            location.lat < -90 ||
            location.lat > 90 ||
            location.lng < -180 ||
            location.lng > 180
        ) {
            return "Please provide valid location coordinates.";
        }
    }

    return null;
}

// =====================================
// CREATE CUSTOMER BOOKING
// =====================================

async function createRequest(req, res, next) {
    try {
        const validationError = validateBooking(req.body || {});

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const { name, phone, vehicle, problem, location } = req.body;

        const newRequest = new Request({
            name: name.trim(),
            phone: phone.trim(),
            vehicle,
            problem: problem.trim(),
            location: location || undefined
        });

        const savedRequest = await newRequest.save();

        return res.status(201).json({
            success: true,
            message: "Service request created successfully",
            request: savedRequest,
            booking: savedRequest
        });

    } catch (error) {
        next(error);
    }
}

app.post("/api/requests", createRequest);

// Legacy customer booking route
app.post("/request", createRequest);

// =====================================
// CUSTOMER TRACK BOOKING
// =====================================

app.get("/api/requests/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const booking = await Request.findById(id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        return res.json({
            success: true,
            request: booking,
            booking
        });

    } catch (error) {
        next(error);
    }
});

// =====================================
// ADMIN GET ALL BOOKINGS
// =====================================

async function getAllRequests(req, res, next) {
    try {
        const requests = await Request.find()
            .sort({ createdAt: -1 });

        return res.json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        next(error);
    }
}

app.get(
    "/api/requests",
    authenticateAdmin,
    getAllRequests
);

// Legacy admin list route
app.get(
    "/requests",
    authenticateAdmin,
    getAllRequests
);

// =====================================
// ADMIN UPDATE BOOKING STATUS
// =====================================

app.patch(
    "/api/requests/:id/status",
    authenticateAdmin,
    async (req, res, next) => {
        try {
            const { id } = req.params;
            const { status } = req.body || {};

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid booking ID"
                });
            }

            if (
                typeof status !== "string" ||
                !ALLOWED_STATUSES.includes(status)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid booking status"
                });
            }

            const updatedRequest = await Request.findByIdAndUpdate(
                id,
                { status },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!updatedRequest) {
                return res.status(404).json({
                    success: false,
                    message: "Booking not found"
                });
            }

            return res.json({
                success: true,
                message: "Booking status updated successfully",
                request: updatedRequest,
                booking: updatedRequest
            });

        } catch (error) {
            next(error);
        }
    }
);

// =====================================
// NOT FOUND HANDLER
// =====================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

// =====================================
// CENTRAL ERROR HANDLER
// =====================================

app.use((error, req, res, next) => {
    console.error("Request error:", error.message);

    if (error.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            message: "Request is too large."
        });
    }

    if (
        error instanceof SyntaxError &&
        error.status === 400 &&
        "body" in error
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body."
        });
    }

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Please check the submitted booking details."
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid data provided."
        });
    }

    return res.status(500).json({
        success: false,
        message: "An unexpected server error occurred."
    });
});

// =====================================
// START SERVER
// =====================================

async function startServer() {
    try {
        if (
            !process.env.JWT_SECRET ||
            !process.env.ADMIN_USERNAME ||
            !process.env.ADMIN_PASSWORD_HASH
        ) {
            throw new Error(
                "Missing admin authentication settings in .env"
            );
        }

        await mongoose.connect(MONGODB_URI);

        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup error:", error.message);
        process.exit(1);
    }
}

startServer();

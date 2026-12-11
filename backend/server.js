
const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const sanitizeInput = require('./middleware/sanitizeInput');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const connectDB = require('./config/db');
const logger = require('./config/logger');
const { setIO } = require('./utils/socket');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const tokenRoutes = require('./routes/tokenRoutes');
const queueRoutes = require('./routes/queueRoutes');
const organizationRoutes = require('./routes/organizationRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const aiRoutes = require('./routes/aiRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const User = require('./models/User');

const app = express();
const server = http.createServer(app);

const allowedOrigin =
    process.env.FRONTEND_URL || 'http://localhost:3000';

// Security middleware
app.use(helmet());

app.use(cors({
    origin: allowedOrigin,
    credentials: true
}));

app.use(express.json({ limit: '1mb' }));
app.use(sanitizeInput);

app.use('/api', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests. Please try again later.'
    }
}));

app.use(express.urlencoded({
    extended: false,
    limit: '1mb'
}));

app.use(cookieParser());

// Request logging
app.use((req, res, next) => {
    logger.info('HTTP request', {
        method: req.method,
        path: req.path
    });

    next();
});

// Backend health check
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'QUEueless Backend is running!',
        database: 'QUEueless',
        realtime: 'Socket.IO enabled'
    });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/tokens', tokenRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Socket.IO server
const io = new Server(server, {
    cors: {
        origin: allowedOrigin,
        credentials: true
    },
    transports: ['websocket', 'polling']
});

setIO(io);

// Socket.IO authentication
io.use(async (socket, next) => {
    try {
        const cookieHeader =
            socket.handshake.headers.cookie || '';

        const tokenCookie = cookieHeader
            .split(';')
            .map((item) => item.trim())
            .find((item) => item.startsWith('token='));

        const token = tokenCookie
            ? decodeURIComponent(tokenCookie.slice(6))
            : null;

        if (!token) {
            return next(new Error('Authentication required'));
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.id)
            .select('_id role organization isActive tokenVersion');

        if (!user || !user.isActive) {
            return next(new Error('Invalid user session'));
        }

        // Reject previously invalidated sessions
        if (
            decoded.tokenVersion !==
            (user.tokenVersion ?? 0)
        ) {
            return next(new Error('Session expired. Please login again.'));
        }

        socket.user = user;

        next();

    } catch (error) {
        logger.warn('Socket authentication failed', {
            message: error.message
        });

        next(new Error('Invalid or expired socket session'));
    }
});

// Authenticated socket connections
io.on('connection', (socket) => {
    const userId = socket.user._id.toString();

    socket.join(`user:${userId}`);

    if (socket.user.organization) {
        socket.join(
            `organization:${socket.user.organization.toString()}`
        );
    }

    logger.info('Authenticated socket connected', {
        userId,
        role: socket.user.role
    });

    socket.on('disconnect', (reason) => {
        logger.info('Socket disconnected', {
            userId,
            reason
        });
    });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, () => {
            logger.info(
                `QUEueless API and Socket.IO running on port ${PORT}`
            );
        });
    } catch (error) {
        logger.error('Server startup failed', {
            message: error.message
        });

        process.exit(1);
    }
};

startServer();

module.exports = {
    app,
    server,
    io
};

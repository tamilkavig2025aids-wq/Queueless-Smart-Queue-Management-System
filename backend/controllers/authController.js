const { getIO } = require("../utils/socket");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT with session version
const generateToken = (userId, tokenVersion = 0) => {
    return jwt.sign(
        {
            id: userId,
            tokenVersion
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
};

// Set authentication cookie
const setAuthCookie = (res, token) => {
    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 24 * 60 * 60 * 1000
    });
};

// Register customer
const registerUser = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "customer"
        });

        const token = generateToken(
            user._id,
            user.tokenVersion ?? 0
        );

        setAuthCookie(res, token);

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                organization: user.organization
                    ? user.organization.toString()
                    : null
            }
        });
    } catch (error) {
        next(error);
    }
};

// Login user
const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken(
            user._id,
            user.tokenVersion ?? 0
        );

        setAuthCookie(res, token);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                organization: user.organization
                    ? user.organization.toString()
                    : null
            }
        });
    } catch (error) {
        next(error);
    }
};

// Logout user and invalidate existing JWT sessions

const logoutUser = async (req, res, next) => {
    try {
        const token = req.cookies?.token;

        if (token) {
            try {
                const decoded = jwt.verify(
                    token,
                    process.env.JWT_SECRET
                );

                const user = await User.findOneAndUpdate(
                    {
                        _id: decoded.id,
                        tokenVersion: decoded.tokenVersion ?? 0
                    },
                    {
                        $inc: { tokenVersion: 1 }
                    },
                    { new: true }
                );

                if (user) {
                    const io = getIO();

                    if (io) {
                        io.in(`user:${decoded.id}`).disconnectSockets(true);
                    }
                }
            } catch (error) {
                // Clear the cookie even if the token is invalid.
            }
        }

        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
        });

        return res.status(200).json({
            success: true,
            message: "Logout successful. Session invalidated."
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    registerUser,
    loginUser,
    logoutUser
};

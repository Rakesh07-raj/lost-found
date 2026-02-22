const User = require("../models/user-model");
const LostItem = require("../models/lostitem");
const FoundItem = require("../models/Founditem");
const { generateTokenAndSendCookie } = require("../utils/auth");


// 🔐 FIXED ADMIN CREDENTIALS
const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "admin123456";


// ==============================
// 📝 USER SIGNUP
// ==============================
const handleUserSignUp = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ msg: "User already exists!" });
        }

        const user = await User.create({
            name,
            email,
            password,
        });

        return res.status(201).json({
            msg: "Signup successful",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            msg: `Internal Server Error : ${err.message}`
        });
    }
};



// ==============================
// 🔐 USER SIGNIN (ADMIN + USER)
// ==============================
const handleUserSignIn = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 🔥 1️⃣ ADMIN LOGIN (FIXED)
        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {

            const adminUser = {
                _id: "64f000000000000000000001",
                name: "Admin",
                email: ADMIN_EMAIL,
                role: "admin"
            };

            generateTokenAndSendCookie(adminUser, res);

            return res.status(200).json({
                msg: "Admin Signin successful",
                user: adminUser
            });
        }

        // 👤 2️⃣ NORMAL USER LOGIN (UNCHANGED)
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: "User not found!" });
        }

        const isMatch = await user.verifyPassword(password);
        if (!isMatch) {
            return res.status(400).json({ msg: "Wrong password!" });
        }

        generateTokenAndSendCookie(user, res);

        return res.status(200).json({
            msg: "User Signin successful",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            msg: `Internal Server Error : ${err.message}`
        });
    }
};



// ==============================
// 👤 GET CURRENT USER
// ==============================
const handleGetCurrentUser = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ msg: "Unauthorized" });
        }

        return res.status(200).json({
            user: req.user
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            msg: `Internal Server Error : ${err.message}`
        });
    }
};



// ==============================
// 🚪 LOGOUT USER
// ==============================
const handleLogoutUser = async (req, res) => {
    try {
        res.clearCookie("auth_token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        });

        return res.status(200).json({
            msg: "Logout successful"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            msg: `Internal Server Error : ${err.message}`
        });
    }
};



// ==============================
// 📜 GET USER HISTORY
// ==============================
const handleGetUserHistory = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ msg: "Unauthorized" });
        }
        const userId = req.user._id;

        const lostHistory = await LostItem.find({
            $or: [
                { userId: userId },
                { claimedBy: userId }
            ],
            status: { $in: ['found', 'closed'] }
        }).populate('userId claimedBy', 'name email');

        const foundHistory = await FoundItem.find({
            $or: [
                { userId: userId },
                { claimedBy: userId }
            ],
            status: { $in: ['claimed', 'closed'] }
        }).populate('userId claimedBy', 'name email');

        return res.status(200).json({
            lost: lostHistory,
            found: foundHistory
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            msg: `Internal Server Error : ${err.message}`
        });
    }
};

module.exports = {
    handleUserSignUp,
    handleUserSignIn,
    handleGetCurrentUser,
    handleLogoutUser,
    handleGetUserHistory
};

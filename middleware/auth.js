const jwt = require('jsonwebtoken');
const { ApiError } = require('../utils/errorHandler');
const User = require('../models/user');
const config = require('../config/config');

// Protect routes - user must be logged in
exports.protect = async (req, res, next) => {
    try {
        let token;
        
        // 1) Get token from header, cookie or query string
        if (
            req.headers.authorization && 
            req.headers.authorization.startsWith('Bearer')
        ) {
            token = req.headers.authorization.split(' ')[1];
        } else if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }
        
        // 2) Check if token exists
        if (!token) {
            return next(
                new ApiError(401, 'You are not logged in! Please log in to get access.')
            );
        }
        
        // 3) Verify token
        const decoded = await jwt.verify(token, config.jwt.secret);
        
        // 4) Check if user still exists
        const currentUser = await User.findById(decoded._id);
        if (!currentUser) {
            return next(
                new ApiError(401, 'The user belonging to this token no longer exists.')
            );
        }
        
        // 5) Check if user changed password after the token was issued
        if (currentUser.changedPasswordAfter(decoded.iat)) {
            return next(
                new ApiError(401, 'User recently changed password! Please log in again.')
            );
        }
        
        // GRANT ACCESS TO PROTECTED ROUTE
        req.user = currentUser;
        res.locals.user = currentUser; // For templates
        next();
    } catch (error) {
        next(error);
    }
};

// Restrict to certain roles
exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        // roles ['admin', 'lead-guide']. role='user'
        if (!roles.includes(req.user.role)) {
            return next(
                new ApiError(403, 'You do not have permission to perform this action')
            );
        }
        next();
    };
};

// Only for rendered pages, no errors!
exports.isLoggedIn = async (req, res, next) => {
    if (req.cookies.token) {
        try {
            // 1) Verify token
            const decoded = await jwt.verify(
                req.cookies.token,
                config.jwt.secret
            );

            // 2) Check if user still exists
            const currentUser = await User.findById(decoded._id);
            if (!currentUser) {
                return next();
            }

            // 3) Check if user changed password after the token was issued
            if (currentUser.changedPasswordAfter(decoded.iat)) {
                return next();
            }

            // THERE IS A LOGGED IN USER
            res.locals.user = currentUser;
            return next();
        } catch (err) {
            return next();
        }
    }
    next();
};

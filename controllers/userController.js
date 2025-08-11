const User = require('../models/user');
const { ApiError } = require('../utils/errorHandler');

// @desc    Get all users
// @route   GET /api/v1/users
// @access  Private/Admin
exports.getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find().select('-password');
        
        res.status(200).json({
            status: 'success',
            results: users.length,
            data: {
                users
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single user
// @route   GET /api/v1/users/:id
// @access  Private/Admin
exports.getUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        
        if (!user) {
            return next(new ApiError(404, 'No user found with that ID'));
        }
        
        res.status(200).json({
            status: 'success',
            data: {
                user
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update user
// @route   PATCH /api/v1/users/:id
// @access  Private
exports.updateUser = async (req, res, next) => {
    try {
        // 1) Create error if user POSTs password data
        if (req.body.password || req.body.passwordConfirm) {
            return next(
                new ApiError(
                    400,
                    'This route is not for password updates. Please use /update-password.'
                )
            );
        }
        
        // 2) Filter out unwanted field names that are not allowed to be updated
        const filteredBody = {};
        const allowedFields = ['username', 'email', 'avatar', 'bio'];
        
        Object.keys(req.body).forEach(el => {
            if (allowedFields.includes(el)) {
                filteredBody[el] = req.body[el];
            }
        });
        
        // 3) Update user document
        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            filteredBody,
            {
                new: true,
                runValidators: true
            }
        ).select('-password');
        
        res.status(200).json({
            status: 'success',
            data: {
                user: updatedUser
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete user
// @route   DELETE /api/v1/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res, next) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        
        res.status(204).json({
            status: 'success',
            data: null
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user profile
// @route   GET /api/v1/users/me
// @access  Private
exports.getMe = (req, res, next) => {
    req.params.id = req.user.id;
    next();
};

const { ApiError } = require('../utils/errorHandler');

/**
 * Middleware to restrict access based on user roles
 * @param {...String} roles - Allowed roles (e.g., 'admin', 'user')
 * @returns {Function} Middleware function
 */
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(
                new ApiError(401, 'You must be logged in to access this route')
            );
        }

        if (!roles.includes(req.user.role)) {
            return next(
                new ApiError(
                    403,
                    `User role ${req.user.role} is not authorized to access this route`
                )
            );
        }

        next();
    };
};

/**
 * Middleware to check if the user is the owner of the resource
 * @param {String} modelName - Name of the model to check ownership against
 * @param {String} idParam - Name of the route parameter containing the resource ID
 * @param {String} userField - Field in the model that references the owner (default: 'user')
 * @returns {Function} Middleware function
 */
const checkOwnership = (modelName, idParam, userField = 'user') => {
    return async (req, res, next) => {
        try {
            const Model = require(`../models/${modelName.toLowerCase()}`);
            const doc = await Model.findById(req.params[idParam]);

            if (!doc) {
                return next(
                    new ApiError(404, `No ${modelName} found with that ID`)
                );
            }

            // Allow admins to modify any resource
            if (req.user.role === 'admin') {
                return next();
            }

            // Check if the current user is the owner of the resource
            if (doc[userField].toString() !== req.user.id) {
                return next(
                    new ApiError(
                        403,
                        'You do not have permission to perform this action'
                    )
                );
            }

            // Store the document in the request object for use in the controller
            req.doc = doc;
            next();
        } catch (error) {
            next(error);
        }
    };
};

/**
 * Middleware to check if a resource exists
 * @param {String} modelName - Name of the model to check
 * @param {String} idParam - Name of the route parameter containing the resource ID
 * @returns {Function} Middleware function
 */
const checkIfExists = (modelName, idParam) => {
    return async (req, res, next) => {
        try {
            const Model = require(`../models/${modelName.toLowerCase()}`);
            const doc = await Model.findById(req.params[idParam]);

            if (!doc) {
                return next(
                    new ApiError(404, `No ${modelName} found with that ID`)
                );
            }

            // Store the document in the request object for use in the controller
            req.doc = doc;
            next();
        } catch (error) {
            next(error);
        }
    };
};

module.exports = {
    authorize,
    checkOwnership,
    checkIfExists
};

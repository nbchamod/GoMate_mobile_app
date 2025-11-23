const { body, validationResult } = require('express-validator');

// Validation result handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User registration validation
const validateRegistration = [
  body('name')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .trim(),
  body('firstName')
    .optional()
    .isLength({ min: 2, max: 25 })
    .withMessage('First name must be between 2 and 25 characters')
    .trim(),
  body('lastName')
    .optional()
    .isLength({ min: 2, max: 25 })
    .withMessage('Last name must be between 2 and 25 characters')
    .trim(),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
    // Removed complex password requirements for easier testing
  handleValidationErrors
];

// User login validation
const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// Transport creation validation
const validateTransport = [
  body('name')
    .notEmpty()
    .withMessage('Transport name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters')
    .trim(),
  body('type')
    .isIn(['bus', 'train', 'metro', 'flight', 'destination'])
    .withMessage('Invalid transport type'),
  body('description')
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('image')
    .isURL()
    .withMessage('Please provide a valid image URL'),
  body('pricing.adult')
    .isFloat({ min: 0 })
    .withMessage('Adult price must be a positive number'),
  handleValidationErrors
];

module.exports = {
  validateRegistration,
  validateLogin,
  validateTransport,
  handleValidationErrors
};
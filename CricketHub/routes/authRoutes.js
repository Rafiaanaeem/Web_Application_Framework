
const express = require('express');
const { body, validationResult } = require('express-validator');

const authController = require('../controllers/authController');

const router = express.Router();

// Registration page
router.get('/register', authController.showRegister);

// Register account
router.post(
    '/register',
    [
        body('name')
            .trim()
            .notEmpty()
            .withMessage('Name is required.')
            .isLength({ min: 2, max: 50 })
            .withMessage('Name must be 2 to 50 characters.'),

        body('email')
            .trim()
            .isEmail()
            .withMessage('Enter a valid email address.')
            .normalizeEmail(),

        body('password')
            .isLength({ min: 8 })
            .withMessage('Password must contain at least 8 characters.')
    ],
    (req, res, next) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).render('auth/register', {
                title: 'Create Account | CricketHub',
                errors: errors.array(),
                oldInput: {
                    name: req.body.name,
                    email: req.body.email
                }
            });
        }

        next();
    },
    authController.register
);

// Login page
router.get('/login', authController.showLogin);

// Login account
router.post(
    '/login',
    [
        body('email')
            .trim()
            .isEmail()
            .withMessage('Enter a valid email address.'),

        body('password')
            .notEmpty()
            .withMessage('Password is required.')
    ],
    (req, res, next) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).render('auth/login', {
                title: 'Login | CricketHub',
                errors: errors.array(),
                oldInput: { email: req.body.email }
            });
        }

        next();
    },
    authController.login
);

// Logout
router.post('/logout', authController.logout);

module.exports = router;

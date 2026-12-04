
const bcrypt = require('bcrypt');
const User = require('../models/user');

// Display registration page
exports.showRegister = (req, res) => {
    res.render('auth/register', {
        title: 'Create Account | CricketHub',
        errors: [],
        oldInput: {}
    });
};

// Register a new user
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User().findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(409).render('auth/register', {
                title: 'Create Account | CricketHub',
                errors: [{ msg: 'An account with this email already exists.' }],
                oldInput: { name, email }
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await User().create({
    name,
    email,
    password: hashedPassword
});

        req.session.user = {
            id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role
        };

        req.session.save((error) => {
            if (error) {
                return res.status(500).send('Could not create your session.');
            }

            res.redirect('/');
        });

    } catch (error) {
        console.error('Registration Error:', error.message);

        res.status(500).render('auth/register', {
            title: 'Create Account | CricketHub',
            errors: [{ msg: 'Registration failed. Please try again.' }],
            oldInput: {
                name: req.body.name,
                email: req.body.email
            }
        });
    }
};

// Display login page
exports.showLogin = (req, res) => {
    res.render('auth/login', {
        title: 'Login | CricketHub',
        errors: [],
        oldInput: {}
    });
};

// Login existing user
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User().findOne({
            email: email.toLowerCase()
        });

        if (!user) {
            return res.status(401).render('auth/login', {
                title: 'Login | CricketHub',
                errors: [{ msg: 'Invalid email or password.' }],
                oldInput: { email }
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatches) {
            return res.status(401).render('auth/login', {
                title: 'Login | CricketHub',
                errors: [{ msg: 'Invalid email or password.' }],
                oldInput: { email }
            });
        }

        // Regenerate session after successful login
        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).send('Could not create your session.');
            }

            req.session.user = {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            };

            req.session.save((saveError) => {
                if (saveError) {
                    return res.status(500).send('Could not save your session.');
                }

                res.redirect('/');
            });
        });

    } catch (error) {
        console.error('Login Error:', error.message);

        res.status(500).render('auth/login', {
            title: 'Login | CricketHub',
            errors: [{ msg: 'Login failed. Please try again.' }],
            oldInput: { email: req.body.email }
        });
    }
};

// Logout user
exports.logout = (req, res, next) => {
    req.session.destroy((error) => {
        if (error) {
            return next(error);
        }

        res.clearCookie('crickethub.sid');
        res.redirect('/auth/login');
    });
};

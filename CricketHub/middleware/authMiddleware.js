
// Check whether a user is logged in
exports.isAuthenticated = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    next();
};

// Check whether the logged-in user is an admin
exports.isAdmin = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    if (req.session.user.role !== 'admin') {
        return res.status(403).send('Access Denied: Admins only.');
    }

    next();
};

// Make logged-in user information available in EJS
exports.attachUser = (req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
};

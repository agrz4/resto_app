const restrictTo = (roles) => {
    return (req, res, next) => {
        // req.user diambil dari middleware protect (user_id dan role)
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: `Forbidden: User role ${req.user.role} is not allowed to access this resource` 
            });
        }
        next();
    };
};

module.exports = { restrictTo };
const createAuthError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * Restricts route access to authenticated users with one of the allowed roles.
 */
export const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(createAuthError(401, 'Authentication required'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(createAuthError(403, 'Forbidden: insufficient permissions'));
  }

  return next();
};

export const requireAdmin = authorizeRoles('admin');

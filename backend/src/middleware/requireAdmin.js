const { HttpError } = require('../errors/HttpError');
const adminService = require('../modules/admin/service');

function requireAdmin(...allowedRoles) {
  return async function adminAuthorizationMiddleware(req, _res, next) {
    try {
      const admin = await adminService.findAdminRole(req.authUser.id);

      if (!admin || !allowedRoles.includes(admin.role)) {
        return next(new HttpError(403, 'FORBIDDEN', 'This operation requires an administrator role.'));
      }

      req.adminRole = admin.role;
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = { requireAdmin };

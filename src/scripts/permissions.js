import { auth } from './auth.js';

export function hasPermission(permission, user = auth.getUser()) {
  return Boolean(
    auth.permissionsLoaded()
    && user
    && Array.isArray(user.rolePermissions)
    && user.rolePermissions.includes(permission)
  );
}

export function hasAnyPermission(permissions, user = auth.getUser()) {
  return Array.isArray(permissions)
    && permissions.some((permission) => hasPermission(permission, user));
}

export function hasAllPermissions(permissions, user = auth.getUser()) {
  return Array.isArray(permissions)
    && permissions.length > 0
    && permissions.every((permission) => hasPermission(permission, user));
}

export function canAccessModule(permissionKeys, user = auth.getUser()) {
  return hasAnyPermission(permissionKeys, user);
}

export function canPerformAction(permission, user = auth.getUser()) {
  return hasPermission(permission, user);
}

export function isSuperAdmin(user = auth.getUser()) {
  return Boolean(user?.roleSlug === 'super_admin');
}

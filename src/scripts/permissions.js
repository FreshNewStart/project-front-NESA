import { auth } from './auth.js';

export function hasPermission(permission, user = auth.getUser()) {
  return Boolean(user && Array.isArray(user.rolePermissions) && user.rolePermissions.includes(permission));
}

export function hasAnyPermission(permissions, user = auth.getUser()) {
  return permissions.some((permission) => hasPermission(permission, user));
}

export function hasAllPermissions(permissions, user = auth.getUser()) {
  return permissions.every((permission) => hasPermission(permission, user));
}

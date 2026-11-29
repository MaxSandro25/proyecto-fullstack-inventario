import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

/** CanActivate: solo permite el acceso con JWT válido y rol `admin`. */
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = localStorage.getItem('admin_token');
  const role = localStorage.getItem('admin_role');

  if (token && role === 'admin') {
    return true;
  }
  return router.parseUrl('/login');
};

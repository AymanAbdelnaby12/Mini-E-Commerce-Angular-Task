import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../service/auth';

export const authGuard: CanActivateFn = (route, state) => {
  const authService: AuthService = inject(AuthService);
  const router: Router = inject(Router);

  // SSR Check
  if (typeof window === 'undefined') {
    return true;
  }

  if (authService.isLoggedIn()) {
    return true;
  }

  // حفظ الرابط اللي كان المستخدم عايز يروحله
  router.navigate(['/auth/login'], { 
    queryParams: { returnUrl: state.url } 
  });
  return false;
};
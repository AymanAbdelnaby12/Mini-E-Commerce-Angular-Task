import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router'; 
import { AuthService } from '../../service/auth';

export const checkTokenGuard: CanActivateFn = (route, state) => {
  const authService: AuthService = inject(AuthService);
  const router: Router = inject(Router);

  // SSR Check
  if (typeof window === 'undefined') {
    return true;
  }

  const token = authService.getToken(); // استخدام الدالة بدل LocalStorage مباشر

  if (token) {
    router.navigate(['/home']);
    return false; // يمنع الدخول لصفحة اللوجين لو بالفعل مسجل دخول
  }

  return true;
};

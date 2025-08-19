import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router'; 
import { AuthService } from '../../service/auth';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean {
    console.log('AdminGuard checking access...');
    
    if (!this.auth.isLoggedIn()) {
      console.warn('User not logged in. Redirecting to login.');
      this.router.navigate(['/login']);
      return false;
    }
    
    if (!this.auth.isAdmin()) {
      console.warn('User is not admin. Access denied.');
      this.router.navigate(['/access-denied']);
      return false;
    }
    
    console.log('User is admin. Access granted.');
    return true;
  }
}
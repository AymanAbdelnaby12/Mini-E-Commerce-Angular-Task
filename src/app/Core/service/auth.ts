import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthModel } from '../../Shared/interfaces/i-auth-model';
import { Ilogin } from '../../Shared/interfaces/ilogin';
import { Iregister } from '../../Shared/interfaces/iregister';
import { IResetPassword } from '../../Shared/interfaces/ireset-password';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl = 'https://localhost:7034/api/Auth';

  constructor(private http: HttpClient) {}

  Register(model: Iregister): Observable<any> {
    return this.http.post(`${this.baseUrl}/Register`, model);
  }

  confirmEmail(userId: string, code: string): Observable<any> {
    const model = {
      userId: userId,
      code: code
    };
    return this.http.post(`${this.baseUrl}/ConfirmEmail`, model);
  }

  ResendConfirmationEmail(email: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/ResendConfirmEmail`, { email });
  }

  ForgotPassword(model: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/ForgotPassword`, model);
  }

  ResetPassword(model: IResetPassword): Observable<any> {
    return this.http.post(`${this.baseUrl}/ResetPassword`, model);
  }

  Login(model: Ilogin): Observable<AuthModel> {
    return this.http.post<AuthModel>(`${this.baseUrl}/Login`, model).pipe(
      tap(response => {
        if (response.isAuthenticated && response.token) {
          localStorage.setItem('token', response.token); 
          localStorage.setItem('email', response.email!); 
          localStorage.setItem('username', response.username!);
          localStorage.setItem('roles', JSON.stringify(response.roles));
           
          console.log('Login successful. User data:', {
            email: response.email,
            username: response.username,
            roles: response.roles
          });
          
          if (response.roles && response.roles.includes('Admin')) {
            localStorage.setItem('userRole', 'Admin');
          } else {
            localStorage.setItem('userRole', 'User');
          } 
        }
      })
    );
  }

  Logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    localStorage.removeItem('username');
    localStorage.removeItem('roles');
    localStorage.removeItem('userRole');
     
    console.log('User logged out successfully');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUserId(): string | null {
    return localStorage.getItem('userId');
  }

  getUsername(): string | null {
    return localStorage.getItem('username');
  }

  getRoles(): string[] {
    const roles = localStorage.getItem('roles');
    return roles ? JSON.parse(roles) : [];
  }

  hasRole(role: string): boolean {
    return this.getRoles().includes(role);
  }

  isAdmin(): boolean {
    return this.getRoles().includes('Admin');
  }
 
  getTokenPayload(): any {
    const token = this.getToken();
    if (!token) return null;
    
    try {
      const payload = token.split('.')[1];
      const decoded = atob(payload);
      return JSON.parse(decoded);
    } catch (e) {
      console.error('Error decoding token:', e);
      return null;
    }
  }
}
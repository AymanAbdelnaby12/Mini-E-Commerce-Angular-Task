import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../service/auth'; // استيراد AuthService

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(
    private router: Router,
    private authService: AuthService 
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> { 
    const token = this.authService.getToken();
    
    console.log(`Intercepting request to: ${req.url}`, token ? 'With token' : 'No token');

    let authReq = req;
 
    if (token) {
      authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => { 
        console.error('HTTP error:', error.status, error.url);
        
        if (error.status === 401 || error.status === 403) {
          console.warn('Unauthorized access. Redirecting to login');
          
          this.authService.Logout();
          this.router.navigate(['/login']);
        }
        return throwError(() => error);
      })
    );
  }
}
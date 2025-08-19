import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../Core/service/auth';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  standalone: true
})
export class Login {

  errMessage: string = '';
  successMessage: string = '';
  showPassword: boolean = false;
  isLoading: boolean = false;

  constructor(
    private auth: AuthService, 
    private router: Router, 
    private cd: ChangeDetectorRef
  ) {}

  loginForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
  });

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  submitForm() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.cd.detectChanges();

    const { email, password } = this.loginForm.value;
    this.errMessage = '';
    this.successMessage = '';

    console.log('Attempting login with:', email);

    this.auth.Login({ email, password })
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cd.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          console.log('Login response:', response);
          
          if (response.isAuthenticated) {
            this.successMessage = 'Login successful!';
            
            console.log('Stored user data:', {
              token: localStorage.getItem('token'),
              email: localStorage.getItem('email'),
              roles: localStorage.getItem('roles')
            });
            
            setTimeout(() => {
              if (this.auth.isAdmin()) {
                console.log('User is admin, redirecting to admin dashboard');
                this.router.navigate(['/admin-dashboard']);
              } else {
                console.log('Regular user, redirecting to home');
                this.router.navigate(['/home']);
              }
            }, 1000);
          } else {
            this.errMessage = response.message || 'Login failed.';
            console.error('Login failed:', this.errMessage);
          }
        },
        error: (error) => {
          console.error('Login error:', error);
          
          if (error.status === 401) {
            this.errMessage = 'Invalid email or password.';
          } else if (error.status === 0) {
            this.errMessage = 'Server unreachable. Check your connection.';
          } else {
            this.errMessage = error.error?.message || 'Login failed. Try again.';
          }
        }
      });
  }
}
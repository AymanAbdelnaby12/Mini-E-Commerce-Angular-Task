import { HttpClient, HttpClientModule } from '@angular/common/http'; 
import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { strongPasswordValidator } from '../../../custom-validators';
import { AuthService } from '../../../Core/service/auth';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
  imports: [CommonModule, FormsModule, RouterModule, ReactiveFormsModule, HttpClientModule],
})
export class Register { 
  showPassword: boolean = false;
  isLoading: boolean = false;
  errMessage: string = ''; 
  successMessage: string = '';

  constructor(private auth: AuthService, private router: Router, private cd: ChangeDetectorRef) {}

  registerForm: FormGroup = new FormGroup({
    FirstName: new FormControl('', [Validators.required]),
    LastName: new FormControl('', [Validators.required]),
    UserName: new FormControl('', [Validators.required, Validators.pattern('^[a-zA-Z0-9]+$')]),
    Email: new FormControl('', [Validators.required, Validators.email]),
    Password: new FormControl('', [Validators.required, strongPasswordValidator])
  });

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  submitForm() {
    console.log("Form Submitted", this.registerForm.value);  
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errMessage = '';
    this.successMessage = '';
    this.cd.detectChanges();  

    this.auth.Register(this.registerForm.value)
      .pipe(
        finalize(() => {
          this.isLoading = false;     
          this.cd.detectChanges();   
        })
      )
      .subscribe({
        next: (response) => {
          console.log('Full response: ', response);
          
          if (response.message === 'User registered successfully. Please confirm your email.') {
            this.successMessage = "Registration successful! Please check your email to confirm.";
 
            if (response.token) {
              localStorage.setItem('token', response.token);  
            }

          } else {
            this.errMessage = response.message || 'Registration failed. Please try again.';
          }
        },
        error: (error) => {
          console.error("Register Error", error); 
          this.errMessage = error.error?.message || 'Registration failed. Please try again.';
        }
      });
  }
}

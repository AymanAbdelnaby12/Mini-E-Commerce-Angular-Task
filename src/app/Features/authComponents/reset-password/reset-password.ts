import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule, FormControl } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common'; 
import { strongPasswordValidator } from '../../../custom-validators';
import { AuthService } from '../../../Core/service/auth';
import { IResetPassword } from '../../../Shared/interfaces/ireset-password';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-reset-password', 
  imports: [CommonModule, FormsModule, RouterModule, ReactiveFormsModule],
  templateUrl: './reset-password.html',
  styleUrls: ['./reset-password.css'],
})
export class ResetPassword { 
  successMessage = '';
  errorMessage = '';
  isLoading = false;
  showPassword: boolean = false;

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  constructor(
    private auth: AuthService, 
    private route: ActivatedRoute,
    private router: Router,
    private cd: ChangeDetectorRef  
  ) {
    const queryParams = this.route.snapshot.queryParams;
    this.resetForm.patchValue({
      email: queryParams['email'],
      token: queryParams['token'] 
    });

    if (queryParams['email'] && queryParams['token']) {
      this.router.navigate([], {
        replaceUrl: true,
        queryParams: {}
      });
    }
  }

  resetForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    token: new FormControl('', [Validators.required]),
    newPassword: new FormControl('', [Validators.required, strongPasswordValidator])
  });   

  submitForm() {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    } 

    this.isLoading = true;
    this.cd.detectChanges();  

    const formData: IResetPassword = {
      email: this.resetForm.value.email,
      token: this.resetForm.value.token,
      newPassword: this.resetForm.get('newPassword')?.value
    };

    this.auth.ResetPassword(formData)
      .pipe(
        finalize(() => {
          this.isLoading = false;    
          this.cd.detectChanges();  
        })
      )
      .subscribe({
        next: res => {
          this.successMessage = res.message || 'Password reset successfully'; 
 
          if (res.token) {
            localStorage.setItem('token', res.token);
            if (res.user) {
              localStorage.setItem('user', JSON.stringify(res.user));
            }
          }

          setTimeout(() => {
            this.router.navigate(['/auth/login']);  
          }, 2000);
        },
        error: err => {
          this.errorMessage = err.error?.message || 'Reset password failed';
        }
      });
  }
}

import { routes } from './../../../app.routes';
import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router'; 
import { HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../../Core/service/auth';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-forget-password',
  imports: [CommonModule, FormsModule, RouterModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './forget-password.html',
  styleUrls: ['./forget-password.css']
})
export class ForgetPassword {
  errMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;

  constructor(private auth: AuthService, private router: Router, private cd: ChangeDetectorRef) {}

  forgetForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  }); 

  submitForm() {
    if(this.forgetForm.invalid){
      this.forgetForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errMessage = '';
    this.successMessage = '';
    this.cd.detectChanges();  

    this.auth.ForgotPassword(this.forgetForm.value)
      .pipe(
        finalize(() => {
          this.isLoading = false;        
          this.cd.detectChanges();      
        })
      )
      .subscribe({
        next: (response) => {
          console.log(response.message);
          if(response.message === "Password reset link has been sent to your email."){
            this.successMessage = "Reset link has been sent to your email. Please check your email to reset Password.";
          } else {
            this.errMessage = response.message || 'Please try again.';
          }
        },
        error: (error) => { 
          this.errMessage = error.error?.message || 'Reset failed. Please try again.';
          console.log('Error during password reset:', error);
        }
      });
  }
}

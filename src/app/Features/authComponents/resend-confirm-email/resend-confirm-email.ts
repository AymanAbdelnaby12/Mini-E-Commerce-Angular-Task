import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../Core/service/auth';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-resend-confirmation-email',
  imports: [CommonModule, FormsModule, RouterModule, ReactiveFormsModule],
  templateUrl: './resend-confirm-email.html',
  styleUrls: ['./resend-confirm-email.css'],
})
export class ResendConfirmationEmail {
  errMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;

  constructor(private auth: AuthService, private cd: ChangeDetectorRef) {}

  resendForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
  });

  submitForm() {
    if (this.resendForm.invalid) {
      this.resendForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.cd.detectChanges(); 

    const emailValue = this.resendForm.value.email;

    this.auth.ResendConfirmationEmail(emailValue)
      .pipe(
        finalize(() => {
          this.isLoading = false;     
          this.cd.detectChanges();    
        })
      )
      .subscribe({
        next: (response) => {
          console.log('Resend confirmation email response: ', response);
          this.successMessage = 'Confirmation email sent successfully!';
          this.errMessage = '';
        },
        error: (error) => {
          console.error("Resend Confirmation Email Error", error);
          this.errMessage = error.error?.message || 'Failed to resend confirmation email.';
          this.successMessage = '';
        }
      });
  }
}

import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http'; 
import { AuthService } from '../../../Core/service/auth';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-confirm-email',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, HttpClientModule],
  templateUrl: './confirm-email.html',
  styleUrls: ['./confirm-email.css'],
})
export class ConfirmEmail {
  confirmForm: FormGroup = new FormGroup({
    userId: new FormControl('', Validators.required),
    code: new FormControl('', Validators.required),
  });

  message: string = '';
  isError: boolean = false;
  isLoading: boolean = false;

  constructor(private auth: AuthService, private route: ActivatedRoute, private router: Router, private cd: ChangeDetectorRef) {
    const queryParams = this.route.snapshot.queryParams;
    this.confirmForm.patchValue({
      userId: queryParams['userId'],
      code: queryParams['code']
    });

    if (queryParams['userId'] && queryParams['code']) {
      this.router.navigate([], { replaceUrl: true, queryParams: {} });
      // Optionally automatically submit
      // this.submitConfirmation();
    }
  }

  submitConfirmation() {
    if (this.confirmForm.invalid) {
      this.confirmForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.cd.detectChanges();  

    const { userId, code } = this.confirmForm.value;

    this.auth.confirmEmail(userId, code)
      .pipe(
        finalize(() => {
          this.isLoading = false;     
          this.cd.detectChanges();   
        })
      )
      .subscribe({
        next: res => {
          this.message = 'Email confirmed successfully. You can now login.';
          this.isError = false;
          setTimeout(() => {
            this.router.navigate(['/auth/login']);
          }, 1000);
        },
        error: err => {
          this.isError = true;
          this.message = 'Email confirmation failed. Please try again.';
          console.error(err);
        }
      });
  }
}

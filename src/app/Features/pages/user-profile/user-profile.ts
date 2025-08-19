import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'; 
import { ToastrService } from 'ngx-toastr';
import { UserProfileService } from '../../../Core/service/user-profile-service';
import { DatePipe, NgIf } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-user-profile',
  imports: [ReactiveFormsModule, DatePipe, NgIf],
  templateUrl: '../user-profile/user-profile.html',
  styleUrls: ['../user-profile/user-profile.css']
})
export class UserProfileComponent implements OnInit, OnDestroy {
  profileForm!: FormGroup;
  userData: any = null;
  isEditMode: boolean = false;
  isLoading: boolean = true;
  isSaving: boolean = false;
  selectedFile: File | null = null;
  baseUrl: string = 'https://localhost:7034/';
  
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private userService: UserProfileService,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef // إضافة ChangeDetectorRef
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    const token = localStorage.getItem('token');
    if (token) {
      this.loadUserData();
    } else {
      this.isLoading = false;
      this.toastr.error("Please login first");
      this.cdr.detectChanges(); // Force change detection
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initForm() {
    this.profileForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phone: [''],
      address: [''],
      dateOfBirth: ['']
    });
  }

  loadUserData() {
    this.isLoading = true;
    this.cdr.detectChanges(); // Force change detection

    this.userService.getCurrentUser()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          console.log('User data loaded:', res);
          this.userData = res;
          this.updateForm(res);
          this.isLoading = false;
          this.cdr.detectChanges(); // Force change detection بعد تحميل البيانات
        },
        error: (error) => {
          console.error('Error loading user data:', error);
          this.isLoading = false;
          this.toastr.error("Failed to load user profile");
          this.cdr.detectChanges(); // Force change detection
        }
      });
  }

  private updateForm(userData: any) {
    if (userData) {
      this.profileForm.patchValue({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        phone: userData.phone || '',
        address: userData.address || '',
        dateOfBirth: userData.dateOfBirth ? userData.dateOfBirth.split('T')[0] : '' // تنسيق التاريخ
      });
      this.cdr.detectChanges(); // Force change detection بعد تحديث الفورم
    }
  }

  toggleEdit() {
    this.isEditMode = !this.isEditMode;
    
    if (this.isEditMode && this.userData) {
      this.updateForm(this.userData);
    }
    
    this.cdr.detectChanges(); // Force change detection عند التبديل
  }

  onFileSelected(event: any) {
    if (event.target.files && event.target.files[0]) {
      this.selectedFile = event.target.files[0];
      console.log('File selected:', this.selectedFile!.name);
    }
  }

  onSubmit() {
    if (this.profileForm.invalid) {
      this.toastr.warning("Please fill all required fields");
      this.markFormGroupTouched();
      return;
    }

    this.isSaving = true;
    this.cdr.detectChanges(); // Force change detection قبل البدء في الحفظ

    const formData = new FormData();
    
    // إضافة قيم الفورم
    Object.entries(this.profileForm.value).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        formData.append(key, value.toString());
      }
    });
    
    // إضافة الصورة إن وجدت
    if (this.selectedFile) {
      formData.append("profilePicture", this.selectedFile);
    }

    this.userService.updateUserProfile(formData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          console.log('Profile updated successfully:', response);
          
          // إخفاء حالة الحفظ وإنهاء وضع التعديل
          this.isSaving = false;
          this.isEditMode = false;
          this.selectedFile = null;
          
          // عرض رسالة النجاح
          this.toastr.success("Profile updated successfully");
          
          // إعادة تحميل البيانات المحدثة
          this.loadUserData();
        },
        error: (error) => {
          console.error('Update error:', error);
          this.isSaving = false;
          this.toastr.error("Failed to update profile");
          this.cdr.detectChanges(); // Force change detection عند الخطأ
        }
      });
  }

  private markFormGroupTouched() {
    Object.keys(this.profileForm.controls).forEach(key => {
      this.profileForm.get(key)?.markAsTouched();
    });
    this.cdr.detectChanges();
  }

  // دالة لإعادة المحاولة في حالة فشل تحميل البيانات
  retryLoadUserData() {
    this.loadUserData();
  }

  // دالة للتحقق من صحة الحقول
  isFieldInvalid(fieldName: string): boolean {
    const field = this.profileForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  // دالة للحصول على رسالة الخطأ للحقل
  getFieldError(fieldName: string): string {
    const field = this.profileForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) {
        return `${fieldName} is required`;
      }
    }
    return '';
  }
}
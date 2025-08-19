import { ChangeDetectorRef, Component, OnInit } from '@angular/core'; 
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../Core/service/admin-service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../Core/service/auth';
import { Router } from '@angular/router';
import { ICategory } from '../../../Shared/interfaces/category';
import { iproduct } from '../../../Shared/interfaces/iproducts';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboard implements OnInit {
  activeTab: 'products' | 'categories' = 'products';

  products: iproduct[] = [];
  productForm: FormGroup;
  selectedFile: File | null = null;
  editingProductId: number | null = null;

  categories: ICategory[] = [];
  categoryForm: FormGroup;
  editingCategoryId: number | null = null;

  isProductsLoading = false;
  isCategoriesLoading = false;

  constructor(
    private fb: FormBuilder, 
    private adminService: AdminService,
    private toastr: ToastrService,
    private authService: AuthService,
    private router: Router,
    private cd: ChangeDetectorRef
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      price: ['', [Validators.required, Validators.min(0.01)]],
      categoryId: ['', Validators.required],
      image: [null]
    });

    this.categoryForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]], 
    });
  }

  ngOnInit(): void {
    if (!this.authService.isAdmin()) {
      this.toastr.error('Access denied. Admin privileges required.');
      this.router.navigate(['/home']);
      return;
    }
    this.loadProducts();
    this.loadCategories();
  }

  switchTab(tab: 'products' | 'categories') {
    this.activeTab = tab;
    this.resetForms();
    if (tab === 'products') this.loadProducts();
    if (tab === 'categories') this.loadCategories();
  }

  // ================= Products - FIXED =================
  loadProducts() {
    this.isProductsLoading = true;
    this.adminService.getAllProducts().subscribe({
      next: (res) => {  
        this.products = res.body?.data ? [...res.body.data] : [];
        this.isProductsLoading = false;
        this.cd.detectChanges(); 
        console.log('Products loaded:', this.products); 
      },
      error: (err) => {
        this.handleError(err, 'Failed to load products');
        this.isProductsLoading = false;
      }
    });
  }
trackByProductId(index: number, product: iproduct): number {
  return product.id;
}
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      this.toastr.error('Please select a valid image file (JPEG, PNG, GIF)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.toastr.error('File size must be less than 5MB');
      return;
    }

    this.selectedFile = file;
    this.productForm.patchValue({ image: file });
  }

  logout() {
    this.authService.Logout();
    this.router.navigate(['/auth/login']);
  }

  getCategoryName(categoryId: number): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name : 'Unknown';
  }
 
  submitProductForm() {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.toastr.warning('Please fill all required fields correctly');
      return;
    }

    this.isProductsLoading = true;
    const formData = new FormData();
    formData.append('name', this.productForm.value.name);
    formData.append('description', this.productForm.value.description);
    formData.append('price', this.productForm.value.price.toString());
    formData.append('categoryId', this.productForm.value.categoryId.toString());
    if (this.selectedFile) formData.append('image', this.selectedFile, this.selectedFile.name);
    if (this.editingProductId) {
      formData.append('id', this.editingProductId.toString());
    }

    const request = this.editingProductId
      ? this.adminService.updateProduct(this.editingProductId, formData)
      : this.adminService.createProduct(formData);

    request.subscribe({
      next: (newProduct) => {
        this.toastr.success(`Product ${this.editingProductId ? 'updated' : 'created'} successfully!`);
        
        if (this.editingProductId) { 
          const index = this.products.findIndex(p => p.id === this.editingProductId);
          if (index !== -1) {
            this.products[index] = { ...newProduct }; 
            this.products = [...this.products];
          }
        } else { 
          this.products = [...this.products, newProduct];
        }
        
        this.cd.detectChanges();
        this.resetProductForm();
        this.isProductsLoading = false;
      },
      error: (err) => {
        this.handleError(err, 'Failed to save product');
        this.isProductsLoading = false;
      }
    });
  }

  editProduct(product: iproduct) {
    this.editingProductId = product.id;
    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      categoryId: product.categoryId
    });
    this.cd.detectChanges();
  }
 
  deleteProduct(id: number) {
    const product = this.products.find(p => p.id === id);
    if (!product) return;
    
    if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
      this.adminService.deleteProduct(id).subscribe({
        next: () => {
          this.toastr.success('Product deleted successfully!'); 
          this.products = this.products.filter(p => p.id !== id);
          this.cd.detectChanges();
        },
        error: (err) => this.handleError(err, 'Failed to delete product')
      });
    }
  }

  resetProductForm() {
    this.productForm.reset();
    this.editingProductId = null;
    this.selectedFile = null;
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  // ================= Categories =================
  loadCategories(): void {
    this.isCategoriesLoading = true;
    this.adminService.getCategories().subscribe({
      next: (response) => {
        this.categories = [...response.data];
        this.isCategoriesLoading = false;
        this.cd.detectChanges();
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        this.toastr.error('Failed to load categories');
        this.isCategoriesLoading = false;
      }
    });
  }

  submitCategoryForm() {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      this.toastr.warning('Please fill all required fields correctly');
      return;
    }

    this.isCategoriesLoading = true;
    const categoryData = this.categoryForm.value;

    const request = this.editingCategoryId
      ? this.adminService.updateCategory(this.editingCategoryId, categoryData)
      : this.adminService.createCategory(categoryData);

    request.subscribe({
      next: (newCategory) => {
        this.toastr.success(`Category ${this.editingCategoryId ? 'updated' : 'created'} successfully!`);
        
        if (this.editingCategoryId) { 
          const index = this.categories.findIndex(c => c.id === this.editingCategoryId);
          if (index !== -1) {
            this.categories[index] = { ...newCategory };
            this.categories = [...this.categories];
          }
        } else { 
          this.categories = [...this.categories, newCategory];
        }
        
        this.cd.detectChanges();
        this.resetCategoryForm();
        this.isCategoriesLoading = false;
      },
      error: (err) => {
        this.handleError(err, 'Failed to save category');
        this.isCategoriesLoading = false;
      }
    });
  }

  editCategory(category: ICategory) {
    this.editingCategoryId = category.id;
    this.categoryForm.patchValue({ name: category.name });
  }

  deleteCategory(id: number) {
    const category = this.categories.find(c => c.id === id);
    if (!category) return;
    
    if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
      this.adminService.deleteCategory(id).subscribe({
        next: () => {
          this.toastr.success('Category deleted successfully!');
          this.categories = this.categories.filter(c => c.id !== id);
          this.cd.detectChanges();
        },
        error: (err) => this.handleError(err, 'Failed to delete category')
      });
    }
  }

  resetCategoryForm() {
    this.categoryForm.reset();
    this.editingCategoryId = null;
  }

  resetForms() {
    this.resetProductForm();
    this.resetCategoryForm();
  }

  private handleError(err: any, defaultMessage: string) {
    if (err.status === 401) {
      this.toastr.error('Unauthorized access. Please login again.');
      this.authService.Logout();
      this.router.navigate(['/auth/login']);
    } else if (err.status === 403) {
      this.toastr.error('Access forbidden. Admin privileges required.');
    } else if (err.status === 0) {
      this.toastr.error('Cannot connect to server. Please check your connection.');
    } else {
      this.toastr.error(err.error?.message || defaultMessage);
    }
  }
}
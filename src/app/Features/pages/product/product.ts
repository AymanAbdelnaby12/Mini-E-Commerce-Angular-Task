import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ProductService } from '../../../Core/service/product-service'; 
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SearchingPipe } from '../../../Shared/pipe/searching-pipe';
import { ShortDescriptionPipe } from '../../../Shared/pipe/short-title-pipe'; 
import { ICategory } from '../../../Shared/interfaces/category';
import { iproduct } from '../../../Shared/interfaces/iproducts';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../Core/service/cart-service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../Core/service/auth';
import { CategoryService } from '../../../Core/service/category-service';

@Component({
  selector: 'app-product',
  imports: [CommonModule, SearchingPipe, ShortDescriptionPipe, FormsModule, RouterLink],
  templateUrl: '../product/product.html',
  styleUrls: ['../product/product.css']
})
export class ProductComponent implements OnInit {
  products: iproduct[] = [];
  categories: ICategory[] = [];
  baseUrl: string = 'https://localhost:7034/';
  isLoading = true; 
  
  // Pagination
  pageIndex = 1;
  pageSize = 9;
  totalItems = 0;
  totalPages = 0;
  pages: number[] = [];

  // Filters
  searchTerm: string = '';
  selectedCategory: number | null = null;   

  constructor(
    private productService: ProductService,
    private cdRef: ChangeDetectorRef,
    private toastr: ToastrService,
    private cartService: CartService,
    private authService: AuthService,
    private categoryService: CategoryService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe({
      next: (res) => {
        this.categories = res.data;
        this.cdRef.detectChanges();
        console.log('Categories loaded:', res.data);
      },
      error: (err) => {
        console.error('Failed to load categories', err);
      }
    });
  }

  filterByCategory(categoryId: number | null) {
    this.selectedCategory = categoryId;
    this.pageIndex = 1;  
    this.loadProducts();
  }

  loadProducts() {
    this.isLoading = true;

    this.productService
      .getProducts(
        this.pageIndex,
        this.pageSize,
        this.selectedCategory === null ? undefined : this.selectedCategory,
        this.searchTerm
      )
      .subscribe({
        next: (res) => {
          this.products = res.data;
          this.totalItems = res.count;
          this.totalPages = Math.ceil(this.totalItems / this.pageSize);
          this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);
          this.isLoading = false;
          this.cdRef.detectChanges();
        },
        error: (err) => {
          console.error('Error loading products', err);
          this.isLoading = false;
          this.cdRef.detectChanges();
        }
      });
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.pageIndex = page;
    this.loadProducts();
  }

addToCart(productId: number, quantity: number = 1): void {
  if (!this.authService.isLoggedIn()) {
    this.toastr.warning('Please log in to add products to your cart.', 'Login Required');
    this.router.navigate(['/auth/login'], {
      queryParams: { returnUrl: this.router.url }
    });
    return;
  }

  const loadingToast = this.toastr.info('Adding to cart...', 'Please wait', {
    disableTimeOut: true,
    positionClass: 'toast-top-right'
  });

  this.cartService.addToCart(productId, quantity).subscribe({
    next: (updatedCart) => {
      this.toastr.clear(loadingToast.toastId);
      
      const message = updatedCart.message || 'Product added successfully!';
      
      this.toastr.success(
        `${message} Total items: ${updatedCart.items?.length || 1}`,
        'Success',
        { timeOut: 3000, positionClass: 'toast-top-right' }
      );
 
    },
    error: (err) => {
      this.toastr.clear(loadingToast.toastId);
      const friendlyMessage = err.friendlyMessage || 'Failed to add product.';
      
      if (err.status === 401) {
        this.toastr.error('Session expired. Please login again.', 'Unauthorized');
        this.authService.Logout();
        this.router.navigate(['/auth/login']);
      } else {
        this.toastr.error(friendlyMessage, 'Error');
      }
    }
  });
}
}
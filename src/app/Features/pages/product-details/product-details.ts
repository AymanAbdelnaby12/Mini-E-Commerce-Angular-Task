// src/app/product-details/product-details.component.ts
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ProductService } from '../../../Core/service/product-service';
import { iproduct } from '../../../Shared/interfaces/iproducts';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-product-details',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-details.html',
  styleUrls: ['./product-details.css']
})
export class ProductDetails implements OnInit {
  productDetails: iproduct | null = null;
  isLoading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.loadProductById(id);
    } else {
      this.isLoading = false;
      this.productDetails = null;
      this.toastr.error('Invalid product ID');
    }
  }

  loadProductById(id: number): void {
    this.isLoading = true;
    this.productService.getProductById(id).subscribe({
      next: (res) => {
        this.productDetails = res;
        console.log(res);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading product', err);
        this.toastr.error('Failed to load product details');
        this.productDetails = null;
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  addToCart(): void {
    if (this.productDetails) { 
      this.toastr.success(`${this.productDetails.name} added to cart!`);
    }
  }
}
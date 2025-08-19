import { ChangeDetectorRef, Component, OnInit } from '@angular/core'; 
import { CartService } from '../../../Core/service/cart-service';
import { ICart } from '../../../Shared/interfaces/icart';
import { ICartItem } from '../../../Shared/interfaces/icart-item';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../Core/service/auth';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-cart',
  imports: [CommonModule],
  templateUrl: '../cart/cart.html',
  styleUrls: ['../cart/cart.css']
})
export class CartComponent implements OnInit {
  cart: ICart = {} as ICart;
  loading = true;
  message = '';
  error = '';
  baseUrl = 'https://localhost:7034/';

  constructor(
    private cartService: CartService,
    private toastr: ToastrService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void { 
    if (!this.authService.isLoggedIn()) {
      this.toastr.warning('Please log in to view your cart.', 'Login Required');
      this.router.navigate(['/auth/login']);
      return;
    }
    
    this.loadCart();
  }

  loadCart(): void {
    this.loading = true;
    this.error = '';

    
    this.cartService.getCart().subscribe({
      next: (data) => {
        console.log('Cart loaded successfully:', data);
        this.cart = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load cart:', err);
        this.error = err.friendlyMessage || 'Failed to load cart';
        this.loading = false;
        this.cdr.detectChanges();
        if (err.status === 401) {
          this.toastr.error('Session expired. Please login again.', 'Unauthorized');
          this.authService.Logout();
          this.router.navigate(['/auth/login']);
        } else {
          this.toastr.error(this.error, 'Error');
        }
      }
    });
  } 
  addToCart(productId: number, quantity: number = 1): void { 
     
    if (!this.authService.isLoggedIn()) { 
      this.toastr.warning(
        'Please log in to add products to your cart.',
        'Login Required',
        { timeOut: 6000, positionClass: 'toast-top-center' }
      );
       
      this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }
 
    const token = this.authService.getToken();
    if (!token) { 
      this.toastr.error('Authentication token not found. Please login again.', 'Authentication Error');
      this.authService.Logout();
      this.router.navigate(['/auth/login']);
      return;
    } 
 
    const loadingToast = this.toastr.info('Adding to cart...', 'Please wait', {
      disableTimeOut: true,
      positionClass: 'toast-top-right'
    });

    this.cartService.addToCart(productId, quantity).subscribe({
      next: (updatedCart) => { 

        console.log('✅ Successfully added to cart:', updatedCart);  
        this.toastr.clear(loadingToast.toastId);
        this.toastr.success(
          `Product added successfully! Total items: ${updatedCart.items?.length || 1}`,
          'Success',
          { 
            timeOut: 3000,
            positionClass: 'toast-top-right'
          }
        );
        this.cdr.detectChanges();
      },
      error: (err) => {  
        this.toastr.clear(loadingToast.toastId); 
        const friendlyMessage = err.friendlyMessage || err.error?.message || 'Failed to add product to cart.';
        
        if (err.status === 401) {
          this.toastr.error('Session expired. Please log in again.', 'Unauthorized');
          this.authService.Logout();
          this.router.navigate(['/auth/login']);
        } else if (err.status === 400) {
          this.toastr.error(friendlyMessage, 'Invalid Request');
        } else if (err.status === 404) {
          this.toastr.error('Product not found or unavailable.', 'Error');
        } else if (err.status === 0) {
          this.toastr.error('Cannot connect to server. Please check your connection.', 'Connection Error');
        } else {
          this.toastr.error(friendlyMessage, 'Error');
        }

        console.error('Cart Error Details:', {
          status: err.status,
          message: err.message,
          error: err.error,
          url: err.url
        });
      }
    });
  } 

  updateQuantity(item: ICartItem, delta: number): void {
  const newQty = item.quantity + delta;
  if (newQty <= 0) {
    this.removeItem(item.id);
    return;
  }

  this.cartService.updateCartItem(item.id, newQty).subscribe({
    next: (updatedCart) => {
      item.quantity = newQty;
      this.toastr.success('Quantity updated', 'Success');
      this.cdr.detectChanges();
    },
    error: (err) => {
      const friendlyMessage = err.friendlyMessage || 'Failed to update quantity';
      this.toastr.error(friendlyMessage, 'Error');
    }
  });
}

 removeItem(itemId: number): void {
  if (!confirm('Are you sure you want to remove this item from your cart?')) {
    return;
  }

  this.cartService.removeCartItem(itemId).subscribe({
    next: (updatedCart) => {
      this.cart = updatedCart; 
      this.toastr.success('Item removed from cart', 'Success');
      this.loadCart();  
    },
    error: (err) => {
      const friendlyMessage = err.friendlyMessage || 'Failed to remove item';
      this.toastr.error(friendlyMessage, 'Error');
    }
  });
}

clearCart(): void {
  if (!confirm('Are you sure you want to clear your entire cart?')) {
    return;
  }

  this.cartService.clearCart().subscribe({
    next: (updatedCart) => {
      this.cart = updatedCart; 
      this.toastr.success('Cart cleared', 'Success');
      this.cdr.detectChanges();
    },
    error: (err) => {
      const friendlyMessage = err.friendlyMessage || 'Failed to clear cart';
      this.toastr.error(friendlyMessage, 'Error');
    }
  });
}

  clearMessages(): void {
    setTimeout(() => {
      this.message = '';
      this.error = '';
    }, 3000);
  }

  get hasItems(): boolean {
    return this.cart.items && this.cart.items.length > 0;
  }


  get cartTotal(): number {
    if (!this.cart.items || this.cart.items.length === 0) {
      return 0;
    }
    return this.cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }
}
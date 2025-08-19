import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs'; 
import { AuthService } from './auth';
import { ICart } from '../../Shared/interfaces/icart';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = 'https://localhost:7034/api/Cart';

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getHeaders() {
    const token = this.authService.getToken();
    
    if (!token) {
      console.warn('No token found for cart operations');
    }
    
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      })
    };
  }
 
getCart(): Observable<ICart> {
  return this.http.get<ICart>(this.apiUrl).pipe(
    catchError(this.handleError)
  );
}

addToCart(productId: number, quantity: number = 1): Observable<ICart> {
  let params = new HttpParams()
    .set('productId', productId.toString())
    .set('quantity', quantity.toString());

  return this.http.post<ICart>(
    `${this.apiUrl}/add`,
    {}, 
    { params }
  ).pipe(catchError(this.handleError));
}

updateCartItem(cartItemId: number, quantity: number): Observable<ICart> {
  let params = new HttpParams()
    .set('cartItemId', cartItemId.toString())
    .set('quantity', quantity.toString());

  return this.http.put<ICart>(
    `${this.apiUrl}/update`,
    {},  
    { params }
  ).pipe(catchError(this.handleError));
}

removeCartItem(cartItemId: number): Observable<ICart> {
  return this.http.delete<ICart>(
    `${this.apiUrl}/remove/${cartItemId}`
  ).pipe(catchError(this.handleError));
}

clearCart(): Observable<ICart> {
  return this.http.delete<ICart>(
    `${this.apiUrl}/clear`
  ).pipe(catchError(this.handleError));
}


  // ✅ Error Handler
  private handleError = (error: any) => {
    console.error('Cart Service Error:', error);

    let errorMessage = 'An error occurred';

    if (error.status === 401) {
      errorMessage = 'You must be logged in to perform this action';
    } else if (error.status === 403) {
      errorMessage = 'You do not have permission to perform this action';
    } else if (error.status === 404) {
      errorMessage = 'Product or cart not found';
    } else if (error.status === 400) {
      errorMessage = error.error?.message || 'Invalid request';
    } else if (error.status === 0) {
      errorMessage = 'Cannot connect to server. Please check your connection.';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    }

    return throwError(() => ({
      ...error,
      friendlyMessage: errorMessage
    }));
  };
}
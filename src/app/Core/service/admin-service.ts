import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ICategory } from '../../Shared/interfaces/category';
import { iproduct } from '../../Shared/interfaces/iproducts';
  
export interface PaginatedResult<T> {
  data: T[];
  count: number;            
  pageIndex: number;        
  pageSize: number;         
  totalPages?: number;    
}
@Injectable({
  providedIn: 'root'
})
export class AdminService { 
  private baseUrl = 'https://localhost:7034';
  
  constructor(private http: HttpClient) {}

  // ===== Categories Management =====
  getCategories(): Observable<PaginatedResult<ICategory>> {
    return this.http.get<PaginatedResult<ICategory>>(`${this.baseUrl}/api/Category`);
  } 

  createCategory(category: ICategory): Observable<ICategory> {
    return this.http.post<ICategory>(`${this.baseUrl}/api/Category`, category);
  }

  updateCategory(id: number, category: ICategory): Observable<ICategory> {
    return this.http.put<ICategory>(`${this.baseUrl}/api/Category/${id}`, category);
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/Category/${id}`);
  }

  getCategoryById(id: number): Observable<ICategory> {
    return this.http.get<ICategory>(`${this.baseUrl}/api/Category/${id}`);
  }

  // ===== Products Management ===== 
  getAllProducts(page: number = 1, limit: number = 50, category?: number, search?: string): Observable<HttpResponse<PaginatedResult<iproduct>>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (category) {
      params = params.set('categoryId', category.toString());
    }
    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<PaginatedResult<iproduct>>(`${this.baseUrl}/api/Product`, { 
      params,
      observe: 'response'
    });
  }

  getProductById(id: number): Observable<iproduct> {
    return this.http.get<iproduct>(`${this.baseUrl}/api/Product/${id}`);
  }

  createProduct(formData: FormData): Observable<iproduct> {
    return this.http.post<iproduct>(`${this.baseUrl}/api/Product`, formData);
  }

  updateProduct(id: number, formData: FormData): Observable<iproduct> {
    return this.http.put<iproduct>(`${this.baseUrl}/api/Product/${id}`, formData);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/Product/${id}`);
  }

  

  getProductsByCategory(categoryId: number): Observable<iproduct[]> {
    return this.http.get<iproduct[]>(`${this.baseUrl}/api/Product/by-category/${categoryId}`);
  }

  // ===== Search and Filter =====
  searchProducts(query: string, page: number = 1, limit: number = 20): Observable<PaginatedResult<iproduct>> {
    const params = new HttpParams()
      .set('search', query)
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<PaginatedResult<iproduct>>(`${this.baseUrl}/api/Product/search`, { params });
  }
 
  // ===== Image Management =====
  uploadProductImage(productId: number, file: File): Observable<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('image', file);
    
    return this.http.post<{ imageUrl: string }>(`${this.baseUrl}/api/Product/${productId}/upload-image`, formData);
  }

  deleteProductImage(productId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/Product/${productId}/delete-image`);
  }

   

  importProducts(file: File): Observable<{ 
    successful: number; 
    failed: number; 
    errors: string[] 
  }> {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.http.post<any>(`${this.baseUrl}/api/Product/import`, formData);
  } 
}
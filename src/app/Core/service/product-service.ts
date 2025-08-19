// src/app/services/product.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs'; 
import { iproduct } from '../../Shared/interfaces/iproducts';
import { ICategory } from '../../Shared/interfaces/category';

export interface PaginatedResult<T> {
  pageIndex: number;
  pageSize: number;
  count: number;
  data: T[];
}
@Injectable({
  providedIn: 'root'
})

export class ProductService {
  private baseUrl = 'https://localhost:7034/api/Product';

  constructor(private http: HttpClient) {}

    getProducts(page: number, limit: number, category?: number, search?: string) {
      let params = new HttpParams()
        .set('pageIndex', page)
        .set('pageSize', limit);

      if (category) params = params.set('categoryId', category);
      if (search) params = params.set('search', search);

      return this.http.get<PaginatedResult<iproduct>>(this.baseUrl, { params });
    }

 
  getProductById(id: number): Observable<iproduct> {
    return this.http.get<iproduct>(`${this.baseUrl}/${id}`);
  }
}


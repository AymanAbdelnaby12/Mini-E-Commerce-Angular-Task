import { Injectable } from '@angular/core';
import { PaginatedResult } from './product-service';
import { HttpClient } from '@angular/common/http';
import { ICategory } from '../../Shared/interfaces/category';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  constructor(private http: HttpClient) {}

  private baseUrl = 'https://localhost:7034/api/Category';

  getCategories(): Observable<PaginatedResult<ICategory>> {
    return this.http.get<PaginatedResult<ICategory>>(this.baseUrl);
  }
  getCategoryById(id: number): Observable<ICategory> {
    return this.http.get<ICategory>(`${this.baseUrl}/${id}`);
  }
}

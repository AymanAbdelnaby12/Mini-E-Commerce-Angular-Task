import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserProfileService {
  private baseUrl = 'https://localhost:7034/api/UserProfile';

  constructor(private http: HttpClient) {}

  getCurrentUser(): Observable<any> {
    return this.http.get(`${this.baseUrl}/GetCurrentUser`);
  }

  updateUserProfile(formData: FormData): Observable<any> {
    return this.http.put(`${this.baseUrl}/UpdateUserProfile`, formData);
  }
}

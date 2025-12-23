import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl+ 'Auth/login';

  constructor(private http: HttpClient) {}

  login(data:any) {
    return this.http.post<{ token: string }>(this.apiUrl, data);
  }

  setToken(token: string) {
    localStorage.setItem('jwtToken', token);
  }

  logout() {
    localStorage.removeItem('jwtToken');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('jwtToken');
  }
}

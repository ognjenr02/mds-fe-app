import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string;
  country: { id: number; name: string };
  role: { id: number; name: string };
}

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3008/users';

  getUsers(page: number = 1, limit: number = 10): Observable<HttpResponse<User[]>> {
    return this.http.get<User[]>(this.apiUrl, {
      params: { _page: page.toString(), _limit: limit.toString() },
      observe: 'response'
    });
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

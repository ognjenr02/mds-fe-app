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

export interface Country {
  id: number;
  name: string;
}

export interface Role {
  id: number;
  name: string;
}

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3008/users';
  private readonly countriesUrl = 'http://localhost:3008/countries';
  private readonly rolesUrl = 'http://localhost:3008/roles';

  getUsers(
    page: number = 1,
    limit: number = 10,
    countryId?: number,
    roleId?: number,
    search?: string,
    sortField?: string,
    sortOrder?: 'asc' | 'desc' | ''
  ): Observable<HttpResponse<User[]>> {
    const params: Record<string, string> = {
      _page: page.toString(),
      _limit: limit.toString(),
    };
    if (countryId) {
      params['country.id'] = countryId.toString();
    }
    if (roleId) {
      params['role.id'] = roleId.toString();
    }
    if (search) {
      params['q'] = search;
    }
    if (sortField && sortOrder) {
      params['_sort'] = sortField;
      params['_order'] = sortOrder;
    }
    return this.http.get<User[]>(this.apiUrl, {
      params,
      observe: 'response',
    });
  }

  getCountries(): Observable<Country[]> {
    return this.http.get<Country[]>(this.countriesUrl);
  }

  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(this.rolesUrl);
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

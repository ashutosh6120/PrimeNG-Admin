import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class BaseService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  get<TResponse>(endpoint: string): Observable<TResponse> {
    return this.http.get<TResponse>(`${this.apiUrl}/${endpoint}`);
  }

  post<TResponse, TBody>(endpoint: string, body: TBody): Observable<TResponse> {
    return this.http.post<TResponse>(`${this.apiUrl}/${endpoint}`, body);
  }

  put<TResponse, TBody>(endpoint: string, body: TBody): Observable<TResponse> {
    return this.http.put<TResponse>(`${this.apiUrl}/${endpoint}`, body);
  }

  patch<TResponse, TBody>(endpoint: string, body: TBody): Observable<TResponse> {
    return this.http.patch<TResponse>(`${this.apiUrl}/${endpoint}`, body);
  }

  delete<TResponse>(endpoint: string): Observable<TResponse> {
    return this.http.delete<TResponse>(`${this.apiUrl}/${endpoint}`);
  }
}

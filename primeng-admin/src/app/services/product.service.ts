import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseService } from './base.service';
import { Product } from '../interfaces/product.interface';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly api = inject(BaseService);
  private readonly endpoint = 'products';

  getAll(): Observable<Product[]> {
    return this.api.get<Product[]>(this.endpoint);
  }

  getById(id: number): Observable<Product> {
    return this.api.get<Product>(`${this.endpoint}/${id}`);
  }

  create(product: Omit<Product, 'id'>): Observable<Product> {
    return this.api.post<Product, Omit<Product, 'id'>>(this.endpoint, product);
  }

  update(product: Product): Observable<Product> {
    return this.api.put<Product, Product>(`${this.endpoint}/${product.id}`, product);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`);
  }
}

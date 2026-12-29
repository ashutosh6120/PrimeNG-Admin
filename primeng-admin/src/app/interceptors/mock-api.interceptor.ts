import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { Product } from '../interfaces/product.interface';
import db from '../../../mock/db.json';

const STORAGE_KEY = 'mock-products';

function loadProducts(): Product[] {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : (db.products as Product[]);
}

function saveProducts(products: Product[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!environment.useMockApi || !req.url.startsWith(`${environment.apiUrl}/products`)) {
    return next(req);
  }

  const products = loadProducts();
  const id = Number(req.url.split('/').pop());
  let body: unknown = null;

  if (req.method === 'GET') {
    body = isNaN(id) ? products : products.find((p) => p.id === id);
  } else if (req.method === 'POST') {
    const newId = Math.max(0, ...products.map((p) => p.id)) + 1;
    const created = { ...(req.body as Omit<Product, 'id'>), id: newId };
    saveProducts([...products, created]);
    body = created;
  } else if (req.method === 'PUT' || req.method === 'PATCH') {
    const existing = products.find((p) => p.id === id);
    const updated = { ...existing, ...(req.body as Partial<Product>) } as Product;
    saveProducts(products.map((p) => (p.id === id ? updated : p)));
    body = updated;
  } else if (req.method === 'DELETE') {
    saveProducts(products.filter((p) => p.id !== id));
    body = {};
  }

  return of(new HttpResponse({ status: 200, body })).pipe(delay(300));
};
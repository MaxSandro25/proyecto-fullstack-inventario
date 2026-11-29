import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { LoginResponse, Order, Product, ProductPayload, Stats } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly apiUrl = 'https://proyecto-fullstack-inventario.onrender.com/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('admin_token') || '';
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  /** Acepta tanto `[...]` como `{ clave: [...] }` para tolerar ambos formatos de la API. */
  private toList<T>(res: unknown, key: string): T[] {
    if (Array.isArray(res)) return res as T[];
    const inner = (res as Record<string, unknown> | null)?.[key];
    return Array.isArray(inner) ? (inner as T[]) : [];
  }

  login(credentials: { email: string; password: string }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials);
  }

  getStats(): Observable<Stats> {
    return this.http.get<Stats>(`${this.apiUrl}/auth/stats`, { headers: this.getHeaders() });
  }

  getProducts(search = ''): Observable<Product[]> {
    let params = new HttpParams();
    if (search.trim()) params = params.set('search', search.trim());
    return this.http
      .get<unknown>(`${this.apiUrl}/products`, { params })
      .pipe(map((res) => this.toList<Product>(res, 'products')));
  }

  createProduct(data: ProductPayload): Observable<Product> {
    return this.http.post<Product>(`${this.apiUrl}/products`, data, { headers: this.getHeaders() });
  }

  updateProduct(id: string, data: ProductPayload): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/products/${id}`, data, { headers: this.getHeaders() });
  }

  deleteProduct(id: string): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/products/${id}`, { headers: this.getHeaders() });
  }

  getOrders(): Observable<Order[]> {
    return this.http
      .get<unknown>(`${this.apiUrl}/orders`, { headers: this.getHeaders() })
      .pipe(map((res) => this.toList<Order>(res, 'orders')));
  }

  updateOrderStatus(id: string, status: string): Observable<unknown> {
    return this.http.put(`${this.apiUrl}/orders/${id}/status`, { status }, { headers: this.getHeaders() });
  }
}

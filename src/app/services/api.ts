import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';
import { ChatMessage, Product, ProductDTO, User, Venta } from '../models/types';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private readonly API_URL = environment.apiUrl;

  getProducts(): Observable<{ products: Product[] }> {
    return this.http.get<{ products: Product[] }>(`${this.API_URL}/products`);
  }

  getMyProducts(): Observable<{ products: Product[] }> {
    return this.http.get<{ products: Product[] }>(`${this.API_URL}/products/mine`);
  }

  getProduct(id: string): Observable<{ product: Product }> {
    return this.http.get<{ product: Product }>(`${this.API_URL}/products/${id}`);
  }

  createProduct(product: ProductDTO): Observable<{ product: Product }> {
    return this.http.post<{ product: Product }>(`${this.API_URL}/products`, product);
  }

  updateProduct(id: string, product: Partial<ProductDTO>): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.API_URL}/products/${id}`, product);
  }

  deleteProduct(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/products/${id}`);
  }

  uploadImage(file: File): Observable<{ url: string }> {
    const formData = new FormData();
    formData.append('image', file);
    return this.http.post<{ url: string }>(`${this.API_URL}/products/upload`, formData);
  }

  uploadImages(files: File[]): Observable<{ urls: string[] }> {
    const uploads = files.map(file => {
      const formData = new FormData();
      formData.append('image', file);
      return this.http.post<{ url: string }>(`${this.API_URL}/products/upload`, formData);
    });
    return forkJoin(uploads).pipe(map(responses => ({ urls: responses.map(response => response.url) })));
  }

  getPerfil(): Observable<User> {
    return this.http.get<{ user: User }>(`${this.API_URL}/me`).pipe(map((response) => response.user));
  }

  uploadProfileImage(file: File): Observable<{ url: string; message: string }> {
    const formData = new FormData();
    formData.append('image', file);
    return this.http.post<{ url: string; message: string }>(`${this.API_URL}/me/upload`, formData);
  }

  createVenta(productoId: string, cantidad: number): Observable<{ message: string; venta: Venta }> {
    return this.http.post<{ message: string; venta: Venta }>(`${this.API_URL}/ventas`, {
      producto_id: productoId,
      cantidad
    });
  }

  getVentas(): Observable<{ ventas: Venta[] }> {
    return this.http.get<{ ventas: Venta[] }>(`${this.API_URL}/admin/ventas`);
  }

  getMyVentas(): Observable<{ ventas: Venta[] }> {
    return this.http.get<{ ventas: Venta[] }>(`${this.API_URL}/ventas`);
  }

  getUsers(): Observable<{ users: User[] }> {
    return this.http.get<{ users: User[] }>(`${this.API_URL}/admin/users`);
  }

  updateProfile(data: { name: string; picture_url: string }): Observable<{ user: User }> {
    return this.http.put<{ user: User }>(`${this.API_URL}/me`, data);
  }

  getChatMessages(): Observable<{ messages: ChatMessage[] }> {
    return this.http.get<{ messages: ChatMessage[] }>(`${this.API_URL}/chat`);
  }

  sendChatMessage(text: string): Observable<{ message: ChatMessage }> {
    return this.http.post<{ message: ChatMessage }>(`${this.API_URL}/chat`, { text });
  }

  replyChatMessage(id: string, text: string): Observable<{ message: ChatMessage }> {
    return this.http.put<{ message: ChatMessage }>(`${this.API_URL}/chat/${id}/reply`, { text });
  }
}
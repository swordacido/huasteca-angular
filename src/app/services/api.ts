import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';
import { ChatMessage, Conversation, Order, Paginated, Product, ProductDetailResponse, ProductDTO, ReturnRequest, ReviewsResponse, Review, User, Venta } from '../models/types';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private readonly API_URL = environment.apiUrl;

  normalizeAssetUrl(path: string | null | undefined): string {
    if (!path) return '';
    if (path.startsWith('data:') || path.startsWith('blob:')) return path;
    if (path.startsWith('http://') || path.startsWith('https://')) {
      const idx = path.indexOf('/uploads/');
      if (idx >= 0) return path.slice(idx);
      return path;
    }
    return path.startsWith('/') ? path : `/${path}`;
  }

  private normalizeProduct<T extends { imagen_url?: string; imagenes?: string[] }>(p: T): T {
    if (!p) return p;
    return {
      ...p,
      imagen_url: this.normalizeAssetUrl(p.imagen_url),
      imagenes: Array.isArray(p.imagenes) ? p.imagenes.map(i => this.normalizeAssetUrl(i)).filter(Boolean) : p.imagenes
    };
  }

  private params(obj: Record<string, string | number | boolean | undefined | null>): HttpParams {
    let p = new HttpParams();
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined && v !== null && v !== '') p = p.set(k, String(v));
    }
    return p;
  }

  getProducts(opts: { page?: number; limit?: number; search?: string; categoria?: string } = {}): Observable<{ products: Product[] } & Partial<Paginated<Product>>> {
    return this.http.get<{ products: Product[] } & Partial<Paginated<Product>>>(`${this.API_URL}/products`, { params: this.params(opts) }).pipe(map(r => ({ ...r, products: (r.products||[]).map(p => this.normalizeProduct(p)) })));
  }

  getMyProducts(opts: { page?: number; limit?: number } = {}): Observable<{ products: Product[] } & Partial<Paginated<Product>>> {
    return this.http.get<{ products: Product[] } & Partial<Paginated<Product>>>(`${this.API_URL}/products/mine`, { params: this.params(opts) }).pipe(map(r => ({ ...r, products: (r.products||[]).map(p => this.normalizeProduct(p)) })));
  }

  getProduct(id: string): Observable<ProductDetailResponse> {
    return this.http.get<ProductDetailResponse>(`${this.API_URL}/products/${id}`).pipe(map(r => ({ ...r, product: this.normalizeProduct(r.product), vendedor: r.vendedor ? { ...r.vendedor, picture_url: this.normalizeAssetUrl(r.vendedor.picture_url) } : r.vendedor })));
  }

  getProductReviews(id: string, opts: { page?: number; limit?: number } = {}): Observable<ReviewsResponse> {
    return this.http.get<ReviewsResponse>(`${this.API_URL}/products/${id}/reviews`, { params: this.params(opts) });
  }

  createReview(id: string, rating: number, comment: string): Observable<{ review: Review; message: string }> {
    return this.http.post<{ review: Review; message: string }>(`${this.API_URL}/products/${id}/reviews`, { rating, comment });
  }

  deleteReview(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/admin/reviews/${id}`);
  }

  createProduct(product: ProductDTO): Observable<{ product: Product }> {
    return this.http.post<{ product: Product }>(`${this.API_URL}/products`, product).pipe(map(r => ({ ...r, product: this.normalizeProduct(r.product) })));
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
    return this.http.post<{ url: string }>(`${this.API_URL}/products/upload`, formData).pipe(map(r => ({ ...r, url: this.normalizeAssetUrl(r.url) })));
  }

  uploadImages(files: File[]): Observable<{ urls: string[] }> {
    const uploads = files.map(file => {
      const formData = new FormData();
      formData.append('image', file);
      return this.http.post<{ url: string }>(`${this.API_URL}/products/upload`, formData).pipe(map(r => ({ ...r, url: this.normalizeAssetUrl(r.url) })));
    });
    return forkJoin(uploads).pipe(map(responses => ({ urls: responses.map(r => this.normalizeAssetUrl(r.url)) })));
  }

  getPerfil(): Observable<User> {
    return this.http.get<{ user: User }>(`${this.API_URL}/me`).pipe(map(r => ({ ...r.user, picture_url: this.normalizeAssetUrl(r.user.picture_url) })));
  }

  uploadProfileImage(file: File): Observable<{ url: string; message: string }> {
    const formData = new FormData();
    formData.append('image', file);
    return this.http.post<{ url: string; message: string }>(`${this.API_URL}/me/upload`, formData).pipe(map(r => ({ ...r, url: this.normalizeAssetUrl(r.url) })));
  }

  updateProfile(data: { name: string; picture_url: string; ubicacion: string }): Observable<{ user: User }> {
    return this.http.put<{ user: User }>(`${this.API_URL}/me`, data).pipe(map(r => ({ ...r, user: { ...r.user, picture_url: this.normalizeAssetUrl(r.user.picture_url) } })));
  }

  createVenta(productoId: string, cantidad: number): Observable<{ message: string; venta: Venta; order?: Order }> {
    return this.http.post<{ message: string; venta: Venta; order?: Order }>(`${this.API_URL}/ventas`, { producto_id: productoId, cantidad });
  }

  createOrder(payload: { items: { producto_id: string; cantidad: number }[]; payment_method?: string; shipping_address?: string; notes?: string }): Observable<{ order: Order }> {
    return this.http.post<{ order: Order }>(`${this.API_URL}/orders`, payload);
  }

  getOrders(opts: { page?: number; limit?: number; status?: string } = {}): Observable<{ orders: Order[] } & Partial<Paginated<Order>>> {
    return this.http.get<{ orders: Order[] } & Partial<Paginated<Order>>>(`${this.API_URL}/orders`, { params: this.params(opts) });
  }

  getOrder(id: string): Observable<{ order: Order }> {
    return this.http.get<{ order: Order }>(`${this.API_URL}/orders/${id}`);
  }

  getAdminOrders(opts: { page?: number; limit?: number; status?: string } = {}): Observable<{ orders: Order[] } & Partial<Paginated<Order>>> {
    return this.http.get<{ orders: Order[] } & Partial<Paginated<Order>>>(`${this.API_URL}/admin/orders`, { params: this.params(opts) });
  }

  updateOrderStatus(id: string, status: string): Observable<{ message: string; status: string }> {
    return this.http.patch<{ message: string; status: string }>(`${this.API_URL}/admin/orders/${id}/status`, { status });
  }

  getVentas(opts: { page?: number; limit?: number; status?: string } = {}): Observable<{ ventas: Venta[] } & Partial<Paginated<Venta>>> {
    return this.http.get<{ ventas: Venta[] } & Partial<Paginated<Venta>>>(`${this.API_URL}/admin/ventas`, { params: this.params(opts) });
  }

  getMyVentas(opts: { page?: number; limit?: number; status?: string } = {}): Observable<{ ventas: Venta[] } & Partial<Paginated<Venta>>> {
    return this.http.get<{ ventas: Venta[] } & Partial<Paginated<Venta>>>(`${this.API_URL}/ventas`, { params: this.params(opts) });
  }

  createReturnRequest(orderId: string, payload: { producto_id: string; cantidad: number; reason: string }): Observable<{ return_request: ReturnRequest }> {
    return this.http.post<{ return_request: ReturnRequest }>(`${this.API_URL}/orders/${orderId}/returns`, payload);
  }

  getReturnRequests(opts: { page?: number; limit?: number; status?: string } = {}): Observable<{ returns: ReturnRequest[] } & Partial<Paginated<ReturnRequest>>> {
    return this.http.get<{ returns: ReturnRequest[] } & Partial<Paginated<ReturnRequest>>>(`${this.API_URL}/returns`, { params: this.params(opts) });
  }

  reviewReturnRequest(id: string, approve: boolean, comment = ''): Observable<{ message: string; status: string }> {
    return this.http.patch<{ message: string; status: string }>(`${this.API_URL}/returns/${id}/review`, { approve, comment });
  }

  getUsers(opts: { page?: number; limit?: number } = {}): Observable<{ users: User[] } & Partial<Paginated<User>>> {
    return this.http.get<{ users: User[] } & Partial<Paginated<User>>>(`${this.API_URL}/admin/users`, { params: this.params(opts) }).pipe(map(r => ({ ...r, users: (r.users||[]).map(u => ({...u, picture_url: this.normalizeAssetUrl(u.picture_url)})) })));
  }

  updateUserRole(id: string, role: string): Observable<any> {
    return this.http.patch(`${this.API_URL}/admin/users/${id}/role`, { role });
  }
  banUser(id: string, payload: { type: 'TEMPORAL'|'PERMANENTE'; reason?: string; days?: number }): Observable<any> {
    return this.http.post(`${this.API_URL}/admin/users/${id}/ban`, payload);
  }
  unbanUser(id: string): Observable<any> {
    return this.http.post(`${this.API_URL}/admin/users/${id}/unban`, {});
  }
  deleteUser(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/admin/users/${id}`);
  }
  createSellerApplication(payload: any): Observable<any> {
    return this.http.post(`${this.API_URL}/seller-applications`, payload);
  }
  getMySellerApplications(): Observable<any> {
    return this.http.get(`${this.API_URL}/seller-applications/mine`);
  }
  getSellerApplications(status?: string): Observable<any> {
    return this.http.get(`${this.API_URL}/admin/seller-applications`, { params: this.params({ status }) });
  }
  reviewSellerApplication(id: string, approve: boolean, comment: string): Observable<any> {
    return this.http.patch(`${this.API_URL}/admin/seller-applications/${id}/review`, { approve, comment });
  }

  // Chat - conversations
  getConversations(opts: { page?: number; limit?: number } = {}): Observable<{ conversations: Conversation[] } & Partial<Paginated<Conversation>>> {
    return this.http.get<{ conversations: Conversation[] } & Partial<Paginated<Conversation>>>(`${this.API_URL}/chat/conversations`, { params: this.params(opts) });
  }

  createConversation(payload: { subject?: string; text?: string }): Observable<{ conversation: Conversation }> {
    return this.http.post<{ conversation: Conversation }>(`${this.API_URL}/chat/conversations`, payload);
  }

  getConversationMessages(id: string, opts: { page?: number; limit?: number } = {}): Observable<{ messages: ChatMessage[]; conversation?: Conversation } & Partial<Paginated<ChatMessage>>> {
    return this.http.get<{ messages: ChatMessage[]; conversation?: Conversation } & Partial<Paginated<ChatMessage>>>(`${this.API_URL}/chat/conversations/${id}/messages`, { params: this.params(opts) });
  }

  sendConversationMessage(id: string, text: string): Observable<{ message: ChatMessage }> {
    return this.http.post<{ message: ChatMessage }>(`${this.API_URL}/chat/conversations/${id}/messages`, { text });
  }

  markConversationRead(id: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.API_URL}/chat/conversations/${id}/read`, {});
  }

  getChatUnreadCount(): Observable<{ unread_conversations: number; unread_messages: number }> {
    return this.http.get<{ unread_conversations: number; unread_messages: number }>(`${this.API_URL}/chat/unread-count`);
  }

  // Legacy chat compatibility
  getChatMessages(): Observable<{ messages: ChatMessage[]; conversation?: Conversation }> {
    return this.http.get<{ messages: ChatMessage[]; conversation?: Conversation }>(`${this.API_URL}/chat`);
  }

  sendChatMessage(text: string): Observable<{ message: ChatMessage; conversation_id?: string }> {
    return this.http.post<{ message: ChatMessage; conversation_id?: string }>(`${this.API_URL}/chat`, { text });
  }

  replyChatMessage(id: string, text: string): Observable<{ message: ChatMessage }> {
    return this.http.put<{ message: ChatMessage }>(`${this.API_URL}/chat/${id}/reply`, { text });
  }
}

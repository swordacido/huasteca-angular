export const PRODUCT_CATEGORIES = ['Ofertas', 'Electrodomésticos', 'Artesanías', 'Ropa'] as const;

export type OrderStatus = 'PENDIENTE' | 'PAGADO' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO';
export type ReturnStatus = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';
export type ConversationStatus = 'ABIERTO' | 'PENDIENTE' | 'RESUELTO';

export interface Product {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  precio_original?: number;
  stock: number;
  categoria?: string;
  imagen_url: string;
  imagenes?: string[];
  vendedor_id: string;
  activo?: boolean;
  created_at?: string;
}

export interface SellerInfo {
  id: string;
  name: string;
  picture_url?: string;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
  updated_at?: string;
}

export interface ProductDetailResponse {
  product: Product;
  vendedor: SellerInfo | null;
}

export interface ReviewsResponse {
  reviews: Review[];
  total: number;
  average_rating: number;
  rating_count: number;
}

export function categoryOf(product: Product): string {
  const categoria = (product.categoria || '').toLowerCase();
  if (categoria.includes('oferta')) return 'Ofertas';
  if (categoria.includes('electro')) return 'Electrodomésticos';
  if (categoria.includes('ropa') || categoria.includes('textil')) return 'Ropa';
  if (categoria.includes('artesan')) return 'Artesanías';

  const texto = `${product.nombre} ${product.descripcion || ''}`.toLowerCase();
  if (/huipil|rebozo|blusa|sombrero|vestido|camisa|pantal[oó]n|falda/.test(texto)) return 'Ropa';
  if (/licuadora|refrigerador|estufa|microondas|lavadora|ventilador|cafetera|horno|freidora|aspiradora/.test(texto)) {
    return 'Electrodomésticos';
  }
  return 'Artesanías';
}

export function galleryImages(product: Product): string[] {
  if (product.imagenes?.length) return product.imagenes;
  return product.imagen_url ? [product.imagen_url] : [];
}

export interface User {
  id: string;
  email: string;
  name: string;
  picture_url?: string;
  ubicacion?: string;
  role: 'ADMIN' | 'VENDEDOR' | 'CLIENTE';
  disabled?: boolean;
  ban_type?: '' | 'TEMPORAL' | 'PERMANENTE';
  ban_reason?: string;
  banned_until?: string;
  created_at?: string;
}

export interface ProductDTO {
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  categoria?: string;
  imagen_url?: string;
  imagenes?: string[];
  activo?: boolean;
}

export interface Venta {
  id: string;
  order_id?: string;
  order_number?: string;
  producto_id: string;
  producto_nombre: string;
  cantidad: number;
  precio_unitario: number;
  total: number;
  comprador_id: string;
  vendedor_id: string;
  status?: OrderStatus;
  fecha: string;
}

export interface OrderItem {
  producto_id: string;
  producto_nombre: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  vendedor_id: string;
  imagen_url?: string;
}

export interface Order {
  id: string;
  order_number: string;
  comprador_id: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  payment_method?: string;
  shipping_address?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  customer_id: string;
  customer_name: string;
  customer_role: 'ADMIN' | 'VENDEDOR' | 'CLIENTE';
  subject?: string;
  status: ConversationStatus;
  last_message?: string;
  last_sender_role?: 'ADMIN' | 'VENDEDOR' | 'CLIENTE';
  last_message_at: string;
  unread_by_admin: number;
  unread_by_user: number;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  conversation_id?: string;
  sender_id: string;
  sender_name: string;
  sender_role: 'ADMIN' | 'VENDEDOR' | 'CLIENTE';
  text: string;
  reply?: string;
  replied_at?: string;
  created_at: string;
}

export interface ReturnRequest {
  id: string;
  order_id: string;
  order_number: string;
  comprador_id: string;
  comprador_name?: string;
  vendedor_id: string;
  producto_id: string;
  producto_nombre: string;
  cantidad: number;
  monto: number;
  reason: string;
  status: ReturnStatus;
  decision_comment?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface CarritoItem {
  product: Product;
  cantidad: number;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface SellerApplication {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  business_name: string;
  reason: string;
  products: string;
  business_proof: string;
  handling: string;
  status: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';
  admin_comment?: string;
  created_at: string;
  updated_at: string;
}

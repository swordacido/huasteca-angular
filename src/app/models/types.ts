export const PRODUCT_CATEGORIES = ['Artesanías', 'Electrodomésticos', 'Ropa'] as const;

export interface Product {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoria?: string;
  imagen_url: string;
  imagenes?: string[];
  vendedor_id: string;
}

export function categoryOf(product: Product): string {
  const categoria = (product.categoria || '').toLowerCase();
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
  role: 'ADMIN' | 'VENDEDOR' | 'CLIENTE';
}

export interface ProductDTO {
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  categoria?: string;
  imagen_url?: string;
  imagenes?: string[];
}

export interface Venta {
  id: string;
  producto_id: string;
  producto_nombre: string;
  cantidad: number;
  precio_unitario: number;
  total: number;
  comprador_id: string;
  vendedor_id: string;
  fecha: string;
}

export interface ChatMessage {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_role: 'ADMIN' | 'VENDEDOR' | 'CLIENTE';
  text: string;
  reply?: string;
  replied_at?: string;
  created_at: string;
}

export interface CarritoItem {
  product: Product;
  cantidad: number;
}

export interface LoginResponse {
  token: string;
  user: User;
}
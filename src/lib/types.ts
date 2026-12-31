export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  sale_price: number | null;
  image_url: string;
  category: 'adult' | 'child';
  category_id: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Promotion {
  id: string;
  title: string;
  description: string;
  discount_percent: number | null;
  image_url: string;
  start_date: string | null;
  end_date: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  image_url: string;
  published: boolean;
  category_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface PostCategory {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface AdminProfile {
  id: string;
  email: string;
  role: 'admin' | 'owner';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export const CONTACT = {
  phone: '0935148579',
  zalo: '0935148579',
  address: '338/40 Tế Hanh, Phường Trương Quang Trọng, Tỉnh Quảng Ngãi',
  facebook: 'https://www.facebook.com/ngan.thu.3',
};

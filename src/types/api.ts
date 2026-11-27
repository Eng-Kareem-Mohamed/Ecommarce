export interface PaginationMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
  prevPage?: number;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubCategory {
  _id: string;
  name: string;
  slug: string;
  category: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  _id: string;
  id?: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  sold: number | null;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images: string[];
  category: Category;
  subcategory: SubCategory[];
  brand: Brand;
  ratingsAverage: number;
  ratingsQuantity: number;
  createdAt?: string;
  updatedAt?: string;
  reviews?: ProductReview[];
}

export interface ProductReview {
  _id: string;
  review: string;
  rating: number;
  user: {
    _id: string;
    name: string;
  };
  product: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthUser {
  name: string;
  email: string;
  role: string;
  id?: string;
  phone?: string;
}

export interface AuthResponse {
  message: string;
  user: AuthUser;
  token: string;
}

export interface VerifyTokenResponse {
  message: string;
  decoded: {
    id: string;
    name: string;
    role: string;
    iat: number;
    exp: number;
  };
}

export interface UserAddress {
  _id: string;
  name: string;
  details: string;
  phone: string;
  city: string;
}

export interface CartItem {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface CartData {
  _id: string;
  cartOwner: string;
  products: CartItem[];
  totalCartPrice: number;
  totalAfterDiscount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId?: string;
  data: CartData;
}

export interface WishlistResponse {
  status: string;
  message?: string;
  count?: number;
  data: Product[] | string[];
}

export interface ShippingAddressInput {
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface OrderItem {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface Order {
  _id: string;
  id: number;
  user: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  };
  cartItems: OrderItem[];
  shippingAddress?: ShippingAddressInput;
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  paymentMethodType: "cash" | "card" | string;
  isPaid: boolean;
  isDelivered: boolean;
  paidAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CheckoutSessionResponse {
  status: string;
  session: {
    url: string;
    success_url?: string;
    cancel_url?: string;
  };
}

export interface PaginatedResponse<T> {
  results: number;
  metadata?: PaginationMetadata;
  data: T[];
}

export interface SingleResponse<T> {
  data: T;
}

export interface ProductQueryParams {
  limit?: number;
  page?: number;
  sort?: string;
  fields?: string;
  "price[gte]"?: number | string;
  "price[lte]"?: number | string;
  keyword?: string;
  brand?: string;
  "category[in]"?: string | string[];
  "subcategory[in]"?: string | string[];
}

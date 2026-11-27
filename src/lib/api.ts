import type {
  AuthResponse,
  Brand,
  CartResponse,
  Category,
  CheckoutSessionResponse,
  Order,
  PaginatedResponse,
  Product,
  ProductQueryParams,
  ProductReview,
  ShippingAddressInput,
  SingleResponse,
  SubCategory,
  UserAddress,
  VerifyTokenResponse,
} from "@/types/api";

export const API_BASE_URL = "https://ecommerce.routemisr.com";

export class ApiError extends Error {
  status: number;
  payload?: unknown;

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const reqHeaders = new Headers(headers);

  if (!reqHeaders.has("Content-Type") && rest.body && !(rest.body instanceof FormData)) {
    reqHeaders.set("Content-Type", "application/json");
  }

  if (token) {
    reqHeaders.set("token", token);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: reqHeaders,
  });

  let data: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!res.ok) {
    const obj = data as Record<string, unknown> | null;
    const msg =
      (obj?.errors as { msg?: string } | undefined)?.msg ||
      (typeof obj?.message === "string" ? obj.message : null) ||
      `Request failed with status ${res.status}`;
    throw new ApiError(msg, res.status, data);
  }

  return data as T;
}

function buildQuery(params?: Record<string, unknown>): string {
  if (!params) return "";
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined && item !== null && item !== "") {
          sp.append(key, String(item));
        }
      }
    } else {
      sp.append(key, String(value));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

// ==================== Categories ====================
export function getCategories(params?: { limit?: number; page?: number; keyword?: string }) {
  return apiRequest<PaginatedResponse<Category>>(`/api/v1/categories${buildQuery(params)}`);
}

export function getCategoryById(id: string) {
  return apiRequest<SingleResponse<Category>>(`/api/v1/categories/${id}`);
}

export function getSubCategoriesOnCategory(categoryId: string) {
  return apiRequest<PaginatedResponse<SubCategory>>(
    `/api/v1/categories/${categoryId}/subcategories`
  );
}

// ==================== SubCategories ====================
export function getSubCategories(params?: { limit?: number; page?: number }) {
  return apiRequest<PaginatedResponse<SubCategory>>(`/api/v1/subcategories${buildQuery(params)}`);
}

export function getSubCategoryById(id: string) {
  return apiRequest<SingleResponse<SubCategory>>(`/api/v1/subcategories/${id}`);
}

// ==================== Brands ====================
export function getBrands(params?: { limit?: number; page?: number; keyword?: string }) {
  return apiRequest<PaginatedResponse<Brand>>(`/api/v1/brands${buildQuery(params)}`);
}

export function getBrandById(id: string) {
  return apiRequest<SingleResponse<Brand>>(`/api/v1/brands/${id}`);
}

// ==================== Products ====================
export function getProducts(params?: ProductQueryParams) {
  return apiRequest<PaginatedResponse<Product>>(
    `/api/v1/products${buildQuery(params as Record<string, unknown>)}`
  );
}

export function getProductById(id: string) {
  return apiRequest<SingleResponse<Product>>(`/api/v1/products/${id}`);
}

// ==================== Authentication & Users ====================
export function signup(body: {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}) {
  return apiRequest<AuthResponse>("/api/v1/auth/signup", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function signin(body: { email: string; password: string }) {
  return apiRequest<AuthResponse>("/api/v1/auth/signin", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function forgotPassword(email: string) {
  return apiRequest<{ statusMsg: string; message: string }>("/api/v1/auth/forgotPasswords", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function verifyResetCode(resetCode: string) {
  return apiRequest<{ status: string }>("/api/v1/auth/verifyResetCode", {
    method: "POST",
    body: JSON.stringify({ resetCode }),
  });
}

export function resetPassword(body: { email: string; newPassword: string }) {
  return apiRequest<{ token: string }>("/api/v1/auth/resetPassword", {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function verifyToken(token: string) {
  return apiRequest<VerifyTokenResponse>("/api/v1/auth/verifyToken", {
    method: "GET",
    token,
  });
}

export function changeMyPassword(
  token: string,
  body: { currentPassword: string; password: string; rePassword: string }
) {
  return apiRequest<AuthResponse>("/api/v1/users/changeMyPassword", {
    method: "PUT",
    token,
    body: JSON.stringify(body),
  });
}

export function updateLoggedUserData(
  token: string,
  body: { name?: string; email?: string; phone?: string }
) {
  return apiRequest<{ message: string; user: { name: string; email: string; role: string } }>(
    "/api/v1/users/updateMe/",
    {
      method: "PUT",
      token,
      body: JSON.stringify(body),
    }
  );
}

export function getAllUsers(params?: { limit?: number; keyword?: string }) {
  return apiRequest<{ totalUsers?: number; users?: unknown[] }>(
    `/api/v1/users${buildQuery(params)}`
  );
}

// ==================== Wishlist ====================
export function getWishlist(token: string) {
  return apiRequest<{ status: string; count: number; data: Product[] }>("/api/v1/wishlist", {
    method: "GET",
    token,
  });
}

export function addToWishlist(token: string, productId: string) {
  return apiRequest<{ status: string; message: string; data: string[] }>("/api/v1/wishlist", {
    method: "POST",
    token,
    body: JSON.stringify({ productId }),
  });
}

export function removeFromWishlist(token: string, productId: string) {
  return apiRequest<{ status: string; message: string; data: string[] }>(
    `/api/v1/wishlist/${productId}`,
    {
      method: "DELETE",
      token,
    }
  );
}

// ==================== User Addresses ====================
export function getAddresses(token: string) {
  return apiRequest<{ results: number; status: string; data: UserAddress[] }>(
    "/api/v1/addresses",
    {
      method: "GET",
      token,
    }
  );
}

export function getAddressById(token: string, addressId: string) {
  return apiRequest<{ status: string; data: UserAddress }>(`/api/v1/addresses/${addressId}`, {
    method: "GET",
    token,
  });
}

export function addAddress(
  token: string,
  body: { name: string; details: string; phone: string; city: string }
) {
  return apiRequest<{ status: string; message: string; data: UserAddress[] }>(
    "/api/v1/addresses",
    {
      method: "POST",
      token,
      body: JSON.stringify(body),
    }
  );
}

export function removeAddress(token: string, addressId: string) {
  return apiRequest<{ status: string; message: string; data: UserAddress[] }>(
    `/api/v1/addresses/${addressId}`,
    {
      method: "DELETE",
      token,
    }
  );
}

// ==================== Cart (v2 primary with v1 compatibility) ====================
export async function getCart(token: string): Promise<CartResponse> {
  try {
    return await apiRequest<CartResponse>("/api/v2/cart", { method: "GET", token });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      throw err;
    }
    return apiRequest<CartResponse>("/api/v1/cart", { method: "GET", token });
  }
}

export async function addToCart(token: string, productId: string): Promise<CartResponse> {
  try {
    return await apiRequest<CartResponse>("/api/v2/cart", {
      method: "POST",
      token,
      body: JSON.stringify({ productId }),
    });
  } catch {
    return apiRequest<CartResponse>("/api/v1/cart", {
      method: "POST",
      token,
      body: JSON.stringify({ productId }),
    });
  }
}

export async function updateCartItemQuantity(
  token: string,
  productId: string,
  count: number
): Promise<CartResponse> {
  try {
    return await apiRequest<CartResponse>(`/api/v2/cart/${productId}`, {
      method: "PUT",
      token,
      body: JSON.stringify({ count }),
    });
  } catch {
    return apiRequest<CartResponse>(`/api/v1/cart/${productId}`, {
      method: "PUT",
      token,
      body: JSON.stringify({ count }),
    });
  }
}

export async function removeCartItem(token: string, productId: string): Promise<CartResponse> {
  try {
    return await apiRequest<CartResponse>(`/api/v2/cart/${productId}`, {
      method: "DELETE",
      token,
    });
  } catch {
    return apiRequest<CartResponse>(`/api/v1/cart/${productId}`, {
      method: "DELETE",
      token,
    });
  }
}

export async function clearCart(token: string): Promise<{ message: string }> {
  try {
    return await apiRequest<{ message: string }>("/api/v2/cart", {
      method: "DELETE",
      token,
    });
  } catch {
    return apiRequest<{ message: string }>("/api/v1/cart", {
      method: "DELETE",
      token,
    });
  }
}

export function applyCouponToCart(token: string, couponName: string) {
  return apiRequest<CartResponse>("/api/v2/cart/applyCoupon", {
    method: "PUT",
    token,
    body: JSON.stringify({ couponName }),
  });
}

// ==================== Reviews ====================
export function getProductReviews(productId: string) {
  return apiRequest<PaginatedResponse<ProductReview>>(`/api/v1/products/${productId}/reviews`);
}

export function createProductReview(
  token: string,
  productId: string,
  body: { review: string; rating: number }
) {
  return apiRequest<SingleResponse<ProductReview>>(`/api/v1/products/${productId}/reviews`, {
    method: "POST",
    token,
    body: JSON.stringify(body),
  });
}

export function getAllReviews(params?: { limit?: number; page?: number }) {
  return apiRequest<PaginatedResponse<ProductReview>>(`/api/v1/reviews${buildQuery(params)}`);
}

export function getReviewById(reviewId: string) {
  return apiRequest<SingleResponse<ProductReview>>(`/api/v1/reviews/${reviewId}`);
}

export function updateReview(
  token: string,
  reviewId: string,
  body: { review: string; rating: number }
) {
  return apiRequest<SingleResponse<ProductReview>>(`/api/v1/reviews/${reviewId}`, {
    method: "PUT",
    token,
    body: JSON.stringify(body),
  });
}

export function deleteReview(token: string, reviewId: string) {
  return apiRequest<{ message?: string }>(`/api/v1/reviews/${reviewId}`, {
    method: "DELETE",
    token,
  });
}

// ==================== Orders ====================
export async function createCashOrder(
  token: string,
  cartId: string,
  shippingAddress: ShippingAddressInput
) {
  try {
    return await apiRequest<{ status: string; data: Order }>(`/api/v2/orders/${cartId}`, {
      method: "POST",
      token,
      body: JSON.stringify({ shippingAddress }),
    });
  } catch {
    return apiRequest<{ status: string; data: Order }>(`/api/v1/orders/${cartId}`, {
      method: "POST",
      token,
      body: JSON.stringify({ shippingAddress }),
    });
  }
}

export function createCheckoutSession(
  token: string,
  cartId: string,
  shippingAddress: ShippingAddressInput,
  redirectOrigin: string
) {
  const qs = new URLSearchParams({ url: redirectOrigin }).toString();
  return apiRequest<CheckoutSessionResponse>(
    `/api/v1/orders/checkout-session/${cartId}?${qs}`,
    {
      method: "POST",
      token,
      body: JSON.stringify({ shippingAddress }),
    }
  );
}

export function getUserOrders(userId: string) {
  return apiRequest<Order[]>(`/api/v1/orders/user/${userId}`);
}

export function getAllOrders(params?: { limit?: number; page?: number }) {
  return apiRequest<{ results: number; metadata?: unknown; data: Order[] }>(
    `/api/v1/orders/${buildQuery(params)}`
  );
}

// Use a relative API base for local or proxied backend endpoints.
const API_BASE_URL = `/api`;

class ApiClient {
  private token: string | null = null;

  constructor() {
    // Load token from localStorage on initialization
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token");
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user");
    }
  }

  getToken() {
    return this.token;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    // Only set Authorization header when a token exists
    if (this.token) {
      (headers as any)["Authorization"] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "An error occurred");
    }

    return data;
  }

  // Auth
  async login(email: string, password: string) {
    const data = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.token);
    if (typeof window !== "undefined") {
      localStorage.setItem("user", JSON.stringify(data.user));
    }
    return data;
  }

  async register(
    name: string,
    email: string,
    password: string,
    role: string = "Employee"
  ) {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, role }),
    });
  }

  // Products
  async getProducts() {
    const data = await this.request("/products");
    // Ensure numeric fields are numbers (Postgres returns NUMERIC as string)
    return (data || []).map((p: any) => ({
      ...p,
      price: p.price !== undefined && p.price !== null ? Number(p.price) : 0,
      stock: p.stock !== undefined && p.stock !== null ? Number(p.stock) : 0,
    }));
  }

  async createProduct(product: any) {
    return this.request("/products", {
      method: "POST",
      body: JSON.stringify(product),
    });
  }

  async updateProduct(id: string, product: any) {
    return this.request(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(product),
    });
  }

  async deleteProduct(id: string) {
    return this.request(`/products/${id}`, {
      method: "DELETE",
    });
  }

  // Suppliers
  async getSuppliers() {
    return this.request("/suppliers");
  }

  async createSupplier(supplier: any) {
    return this.request("/suppliers", {
      method: "POST",
      body: JSON.stringify(supplier),
    });
  }

  async updateSupplier(id: string, supplier: any) {
    return this.request(`/suppliers/${id}`, {
      method: "PUT",
      body: JSON.stringify(supplier),
    });
  }

  async deleteSupplier(id: string) {
    return this.request(`/suppliers/${id}`, {
      method: "DELETE",
    });
  }

  // Customers
  async getCustomers() {
    return this.request("/customers");
  }

  async createCustomer(customer: any) {
    return this.request("/customers", {
      method: "POST",
      body: JSON.stringify(customer),
    });
  }

  async updateCustomer(id: string, customer: any) {
    return this.request(`/customers/${id}`, {
      method: "PUT",
      body: JSON.stringify(customer),
    });
  }

  async deleteCustomer(id: string) {
    return this.request(`/customers/${id}`, {
      method: "DELETE",
    });
  }

  // Orders
  async getOrders() {
    const data = await this.request("/orders");
    // Normalize numeric fields returned by Postgres (NUMERIC comes back as string)
    return (data || []).map((o: any) => ({
      ...o,
      total_amount:
        o.total_amount !== undefined && o.total_amount !== null
          ? Number(o.total_amount)
          : 0,
      items: (o.items || []).map((it: any) => ({
        ...it,
        quantity:
          it.quantity !== undefined && it.quantity !== null
            ? Number(it.quantity)
            : 0,
        product_price:
          it.product_price !== undefined && it.product_price !== null
            ? Number(it.product_price)
            : 0,
      })),
    }));
  }

  async createOrder(order: any) {
    return this.request("/orders", {
      method: "POST",
      body: JSON.stringify(order),
    });
  }

  async getOrder(id: string) {
    const data = await this.request(`/orders/${id}`);
    if (!data) return data;
    return {
      ...data,
      total_amount:
        data.total_amount !== undefined && data.total_amount !== null
          ? Number(data.total_amount)
          : 0,
      items: (data.items || []).map((it: any) => ({
        ...it,
        quantity:
          it.quantity !== undefined && it.quantity !== null
            ? Number(it.quantity)
            : 0,
        product_price:
          it.product_price !== undefined && it.product_price !== null
            ? Number(it.product_price)
            : 0,
      })),
    };
  }

  // Dashboard
  async getDashboardData() {
    return this.request("/dashboard");
  }

  // Seed data
  async seedDatabase() {
    const response = await fetch(`${API_BASE_URL}/seed`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.json();
  }
}

export const apiClient = new ApiClient();

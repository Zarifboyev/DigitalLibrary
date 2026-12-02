export type User = {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
};

export type Category = {
  id: string;
  name: string;
  description: string | null;
  _count?: { books: number };
};

export type Book = {
  id: string;
  title: string;
  author: string;
  isbn: string;
  description: string | null;
  coverUrl: string | null;
  fileUrl: string | null;
  availableCopies: number;
  categoryId: string;
  category: Category;
};

export type BorrowedBook = Omit<Book, "category">;

export type BorrowRecord = {
  id: string;
  userId: string;
  bookId: string;
  borrowedAt: string;
  dueDate: string;
  returnedAt: string | null;
  status: "BORROWED" | "RETURNED" | "OVERDUE";
  book: BorrowedBook;
  user?: Pick<User, "id" | "name" | "email">;
};

export type BookInput = {
  title: string;
  author: string;
  isbn: string;
  description: string | null;
  coverUrl: string | null;
  fileUrl: string | null;
  availableCopies: number;
  categoryId: string;
};

export type CategoryInput = {
  name: string;
  description: string | null;
};

export type AuthResponse = {
  user: User;
  token: string;
};

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options: { method?: string; token?: string | null; body?: unknown } = {},
): Promise<T> {
  const headers = new Headers();
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);

  const response = await fetch(`${API_URL}/api${path}`, {
    method: options.method ?? "GET",
    headers,
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = (await response.json()) as { error?: string; message?: string };
      message = payload.error ?? payload.message ?? message;
    } catch {
      // Keep the HTTP status message when the server does not return JSON.
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  register: (input: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", { method: "POST", body: input }),
  login: (input: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: input }),
  me: (token: string) => request<{ user: User }>("/auth/me", { token }),
  getBooks: () => request<Book[]>("/books"),
  getBook: (id: string) => request<Book>(`/books/${encodeURIComponent(id)}`),
  getCategories: () => request<Category[]>("/categories"),
  getBorrowRecords: (token: string) => request<BorrowRecord[]>("/borrow-records", { token }),
  borrowBook: (token: string, bookId: string, dueDate: string) =>
    request<BorrowRecord>("/borrow-records", {
      method: "POST",
      token,
      body: { bookId, dueDate },
    }),
  returnBook: (token: string, recordId: string) =>
    request<BorrowRecord>(`/borrow-records/${encodeURIComponent(recordId)}/return`, {
      method: "POST",
      token,
    }),
  saveBook: (token: string, input: BookInput, id?: string) =>
    request<Book>(id ? `/books/${encodeURIComponent(id)}` : "/books", {
      method: id ? "PUT" : "POST",
      token,
      body: input,
    }),
  deleteBook: (token: string, id: string) =>
    request<void>(`/books/${encodeURIComponent(id)}`, { method: "DELETE", token }),
  saveCategory: (token: string, input: CategoryInput, id?: string) =>
    request<Category>(id ? `/categories/${encodeURIComponent(id)}` : "/categories", {
      method: id ? "PUT" : "POST",
      token,
      body: input,
    }),
  deleteCategory: (token: string, id: string) =>
    request<void>(`/categories/${encodeURIComponent(id)}`, { method: "DELETE", token }),
};

const coverTones = ["blue", "rose", "gold", "green", "violet", "sand"] as const;
export type CoverTone = (typeof coverTones)[number];

export function coverToneFor(bookId: string): CoverTone {
  let hash = 0;
  for (const character of bookId) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return coverTones[Math.abs(hash) % coverTones.length];
}

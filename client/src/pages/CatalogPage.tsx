import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import BookCard from "../components/BookCard";
import { useAuth } from "../auth/AuthContext";
import { api, Book, BookInput, Category, CategoryInput } from "../data/books";

const emptyBook: BookInput = {
  title: "",
  author: "",
  isbn: "",
  description: "",
  coverUrl: "",
  fileUrl: "",
  availableCopies: 1,
  categoryId: "",
};

export default function CatalogPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const activeCategory = searchParams.get("category") ?? "Barchasi";
  const [search, setSearch] = useState(query);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState("popular");
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.getBooks(), api.getCategories()])
      .then(([bookList, categoryList]) => {
        if (!active) return;
        setBooks(bookList);
        setCategories(categoryList);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Katalogni yuklab bo‘lmadi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => setSearch(query), [query]);

  const filteredBooks = useMemo(() => {
    const normalizedQuery = query.toLocaleLowerCase();
    return books
      .filter((book) => {
        const matchesQuery =
          !normalizedQuery ||
          `${book.title} ${book.author} ${book.category.name} ${book.isbn}`.toLocaleLowerCase().includes(normalizedQuery);
        const matchesCategory = activeCategory === "Barchasi" || book.category.name === activeCategory;
        return matchesQuery && matchesCategory && (!availableOnly || book.availableCopies > 0);
      })
      .sort((a, b) => sort === "title"
        ? a.title.localeCompare(b.title)
        : b.availableCopies - a.availableCopies);
  }, [activeCategory, availableOnly, books, query, sort]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextParams = new URLSearchParams(searchParams);
    if (search.trim()) nextParams.set("q", search.trim());
    else nextParams.delete("q");
    setSearchParams(nextParams);
  }

  function chooseCategory(category: string) {
    const nextParams = new URLSearchParams(searchParams);
    if (category === "Barchasi") nextParams.delete("category");
    else nextParams.set("category", category);
    setSearchParams(nextParams);
  }

  return (
    <div className="page-wrap py-8 sm:py-10">
      <div className="mb-8">
        <p className="eyebrow"><Link to="/">Bosh sahifa</Link> <span className="px-2">/</span> Katalog</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="page-title">Kitoblar katalogi</h1>
            <p className="mt-2 text-sm text-muted">O‘qish uchun keyingi sevimli kitobingizni toping.</p>
          </div>
          <span className="text-sm text-muted">{filteredBooks.length} ta kitob</span>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="card p-5">
          <h2 className="font-semibold text-ink">Filtrlar</h2>
          <p className="mb-3 mt-5 text-xs font-semibold uppercase tracking-wide text-muted">Kategoriya</p>
          <div className="flex flex-wrap gap-2 lg:flex-col">
            {["Barchasi", ...categories.map((category) => category.name)].map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => chooseCategory(category)}
                aria-pressed={activeCategory === category}
                className={`rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                  activeCategory === category ? "bg-tint text-brand" : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
          <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(event) => setAvailableOnly(event.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            Faqat mavjud kitoblar
          </label>
        </aside>

        <section>
          {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <form onSubmit={submitSearch} role="search" className="flex min-h-11 flex-1 items-center gap-3 rounded-lg border border-line bg-white px-3.5">
              <img src="/assets/search.svg" alt="" width="20" height="20" />
              <input
                aria-label="Katalogdan qidirish"
                className="min-w-0 flex-1 text-sm outline-none placeholder:text-slate-400"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Kitob nomi, muallif yoki ISBN"
                value={search}
              />
              <button type="submit" className="text-xs font-semibold text-brand">Qidirish</button>
            </form>
            <label className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-xs text-muted">
              Saralash
              <select value={sort} onChange={(event) => setSort(event.target.value)} className="bg-transparent font-semibold text-ink outline-none">
                <option value="popular">Nusxalar soni</option>
                <option value="title">Nomi bo‘yicha</option>
              </select>
            </label>
          </div>

          {loading ? (
            <p className="text-sm text-muted">Katalog yuklanmoqda…</p>
          ) : filteredBooks.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredBooks.map((book) => <BookCard key={book.id} book={book} />)}
            </div>
          ) : (
            <div className="card px-6 py-14 text-center">
              <p className="text-lg font-semibold text-ink">Kitob topilmadi</p>
              <p className="mt-2 text-sm text-muted">Qidiruv so‘zini yoki tanlangan filtrlarni o‘zgartirib ko‘ring.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setAvailableOnly(false);
                  setSearchParams({});
                }}
                className="mt-4 text-sm font-semibold text-brand"
              >
                Filtrlarni tozalash
              </button>
            </div>
          )}
        </section>
      </div>

      {user?.role === "ADMIN" && (
        <AdminCatalogTools
          books={books}
          categories={categories}
          onChanged={() => setRefreshKey((key) => key + 1)}
        />
      )}
    </div>
  );
}

function AdminCatalogTools({
  books,
  categories,
  onChanged,
}: {
  books: Book[];
  categories: Category[];
  onChanged: () => void;
}) {
  const { token } = useAuth();
  const [bookInput, setBookInput] = useState<BookInput>(emptyBook);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [categoryInput, setCategoryInput] = useState<CategoryInput>({ name: "", description: "" });
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submitBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.saveBook(token, {
        ...bookInput,
        availableCopies: Number(bookInput.availableCopies),
        description: bookInput.description?.trim() || null,
        coverUrl: bookInput.coverUrl?.trim() || null,
        fileUrl: bookInput.fileUrl?.trim() || null,
      }, editingBookId ?? undefined);
      setBookInput(emptyBook);
      setEditingBookId(null);
      setNotice("Kitob saqlandi.");
      onChanged();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kitobni saqlab bo‘lmadi.");
    } finally {
      setSaving(false);
    }
  }

  async function removeBook(book: Book) {
    if (!token || !window.confirm(`"${book.title}" kitobini o‘chirmoqchimisiz?`)) return;
    setError(null);
    setNotice(null);
    try {
      await api.deleteBook(token, book.id);
      setNotice("Kitob o‘chirildi.");
      onChanged();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kitobni o‘chirib bo‘lmadi.");
    }
  }

  async function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.saveCategory(token, {
        name: categoryInput.name.trim(),
        description: categoryInput.description?.trim() || null,
      }, editingCategoryId ?? undefined);
      setCategoryInput({ name: "", description: "" });
      setEditingCategoryId(null);
      setNotice("Kategoriya saqlandi.");
      onChanged();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kategoriyani saqlab bo‘lmadi.");
    } finally {
      setSaving(false);
    }
  }

  async function removeCategory(category: Category) {
    if (!token || !window.confirm(`"${category.name}" kategoriyasini o‘chirmoqchimisiz?`)) return;
    setError(null);
    setNotice(null);
    try {
      await api.deleteCategory(token, category.id);
      setNotice("Kategoriya o‘chirildi.");
      onChanged();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kategoriyani o‘chirib bo‘lmadi.");
    }
  }

  function editBook(book: Book) {
    setEditingBookId(book.id);
    setBookInput({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      description: book.description ?? "",
      coverUrl: book.coverUrl ?? "",
      fileUrl: book.fileUrl ?? "",
      availableCopies: book.availableCopies,
      categoryId: book.categoryId,
    });
  }

  function editCategory(category: Category) {
    setEditingCategoryId(category.id);
    setCategoryInput({ name: category.name, description: category.description ?? "" });
  }

  return (
    <section className="mt-10 space-y-5 border-t border-line pt-8">
      <div>
        <p className="eyebrow">Administrator</p>
        <h2 className="section-title mt-2">Katalogni boshqarish</h2>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <form onSubmit={submitBook} className="card space-y-3 p-5">
          <h3 className="font-semibold text-ink">{editingBookId ? "Kitobni tahrirlash" : "Kitob qo‘shish"}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="form-field">Kitob nomi<input required maxLength={300} value={bookInput.title} onChange={(event) => setBookInput({ ...bookInput, title: event.target.value })} /></label>
            <label className="form-field">Muallif<input required maxLength={200} value={bookInput.author} onChange={(event) => setBookInput({ ...bookInput, author: event.target.value })} /></label>
            <label className="form-field">ISBN<input required maxLength={32} value={bookInput.isbn} onChange={(event) => setBookInput({ ...bookInput, isbn: event.target.value })} /></label>
            <label className="form-field">Kategoriya
              <select required value={bookInput.categoryId} onChange={(event) => setBookInput({ ...bookInput, categoryId: event.target.value })} className="min-h-[42px] rounded-lg border border-line bg-white px-3 text-sm">
                <option value="">Tanlang</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>
            <label className="form-field">Mavjud nusxalar<input type="number" required min={0} step={1} value={bookInput.availableCopies} onChange={(event) => setBookInput({ ...bookInput, availableCopies: Number(event.target.value) })} /></label>
            <label className="form-field">Muqova URL<input type="url" value={bookInput.coverUrl ?? ""} onChange={(event) => setBookInput({ ...bookInput, coverUrl: event.target.value })} /></label>
          </div>
          <label className="form-field">Tavsif<textarea rows={3} maxLength={5000} value={bookInput.description ?? ""} onChange={(event) => setBookInput({ ...bookInput, description: event.target.value })} className="rounded-lg border border-line px-3 py-2 text-sm" /></label>
          <label className="form-field">Elektron nusxa URL<input type="url" value={bookInput.fileUrl ?? ""} onChange={(event) => setBookInput({ ...bookInput, fileUrl: event.target.value })} /></label>
          <div className="flex gap-2">
            <button type="submit" disabled={saving || categories.length === 0} className="btn-primary disabled:opacity-50">{saving ? "Saqlanmoqda…" : editingBookId ? "O‘zgarishni saqlash" : "Kitob qo‘shish"}</button>
            {editingBookId && <button type="button" className="btn-secondary" onClick={() => { setEditingBookId(null); setBookInput(emptyBook); }}>Bekor qilish</button>}
          </div>
        </form>

        <div className="space-y-5">
          <form onSubmit={submitCategory} className="card space-y-3 p-5">
            <h3 className="font-semibold text-ink">{editingCategoryId ? "Kategoriyani tahrirlash" : "Kategoriya qo‘shish"}</h3>
            <label className="form-field">Nomi<input required maxLength={100} value={categoryInput.name} onChange={(event) => setCategoryInput({ ...categoryInput, name: event.target.value })} /></label>
            <label className="form-field">Tavsif<textarea rows={2} maxLength={2000} value={categoryInput.description ?? ""} onChange={(event) => setCategoryInput({ ...categoryInput, description: event.target.value })} className="rounded-lg border border-line px-3 py-2 text-sm" /></label>
            <div className="flex gap-2">
              <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">{saving ? "Saqlanmoqda…" : editingCategoryId ? "O‘zgarishni saqlash" : "Kategoriya qo‘shish"}</button>
              {editingCategoryId && <button type="button" className="btn-secondary" onClick={() => { setEditingCategoryId(null); setCategoryInput({ name: "", description: "" }); }}>Bekor qilish</button>}
            </div>
          </form>
          <div className="card divide-y divide-slate-100 p-5">
            <h3 className="mb-3 font-semibold text-ink">Mavjud kategoriyalar</h3>
            {categories.map((category) => (
              <div key={category.id} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-ink">{category.name}</span>
                  <span className="text-xs text-muted">{category._count?.books ?? 0} ta kitob</span>
                </span>
                <span className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => editCategory(category)} className="text-xs font-semibold text-brand">Tahrirlash</button>
                  <button type="button" onClick={() => void removeCategory(category)} className="text-xs font-semibold text-red-700">O‘chirish</button>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card divide-y divide-slate-100 p-5">
        <h3 className="mb-3 font-semibold text-ink">Kitoblar</h3>
        {books.map((book) => (
          <div key={book.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-ink">{book.title}</span>
              <span className="text-xs text-muted">{book.author} · {book.category.name} · {book.availableCopies} nusxa</span>
            </span>
            <span className="flex shrink-0 gap-3">
              <button type="button" onClick={() => editBook(book)} className="text-xs font-semibold text-brand">Tahrirlash</button>
              <button type="button" onClick={() => void removeBook(book)} className="text-xs font-semibold text-red-700">O‘chirish</button>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

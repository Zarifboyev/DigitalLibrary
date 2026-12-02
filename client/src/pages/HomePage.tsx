import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BookCard from "../components/BookCard";
import { api, Book, Category } from "../data/books";

export default function HomePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.getBooks(), api.getCategories()])
      .then(([bookList, categoryList]) => {
        setBooks(bookList);
        setCategories(categoryList);
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Ma’lumotlarni yuklab bo‘lmadi."));
  }, []);

  return (
    <div className="page-wrap space-y-12 py-8 sm:py-12">
      <section className="relative overflow-hidden rounded-2xl bg-brand px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14">
        <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full border-[1px] border-white/10" />
        <div className="absolute -right-2 -top-12 h-56 w-56 rounded-full border border-white/10" />
        <div className="relative max-w-2xl">
          <p className="mb-4 text-sm font-medium text-indigo-200">Raqamli kutubxonangiz</p>
          <h1 className="max-w-xl text-3xl font-semibold leading-tight sm:text-5xl">
            Yangi hikoyalar sari yo‘l shu yerdan boshlanadi.
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-6 text-indigo-100 sm:text-base">
            Sevimli kitoblaringizni kashf qiling, onlayn band qiling va o‘qish zavqini baham ko‘ring.
          </p>
          <Link to="/books" className="mt-7 inline-flex rounded-lg bg-white px-5 py-3 text-sm font-semibold text-brand transition hover:bg-indigo-50">
            Katalogni ko‘rish <span className="ml-3" aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="relative mt-9 grid max-w-xl grid-cols-3 gap-3 sm:absolute sm:bottom-10 sm:right-10 sm:mt-0 sm:w-[42%] sm:gap-4 lg:right-14">
          {[
            ["2 500+", "kitob"],
            ["1 200+", "kitobxon"],
            ["24/7", "onlayn xizmat"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm sm:p-4">
              <p className="text-lg font-semibold sm:text-2xl">{value}</p>
              <p className="mt-1 text-[11px] text-indigo-100 sm:text-xs">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">O‘zingizga mosini toping</p>
            <h2 className="section-title mt-2">Kategoriyalar</h2>
          </div>
          <Link to="/books" className="text-sm font-semibold text-brand">Barcha kitoblar →</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {categories.map((category, index) => {
            const details = [
              ["Aa", "bg-indigo-50 text-indigo-700"],
              ["文", "bg-amber-50 text-amber-700"],
              ["↗", "bg-emerald-50 text-emerald-700"],
            ][index % 3];
            return (
            <Link
              to={`/books?category=${encodeURIComponent(category.name)}`}
              key={category.id}
              className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className={`grid h-12 w-12 place-items-center rounded-xl text-lg font-semibold ${details[1]}`}>{details[0]}</span>
              <span>
                <span className="block font-semibold text-ink">{category.name}</span>
                <span className="mt-1 block text-xs text-muted">{category._count?.books ?? 0} ta kitob</span>
              </span>
              <span className="ml-auto text-muted" aria-hidden="true">→</span>
            </Link>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Kitobxonlar tanlovi</p>
            <h2 className="section-title mt-2">Ommabop kitoblar</h2>
          </div>
          <Link to="/books" className="text-sm font-semibold text-brand">Katalogga o‘tish →</Link>
        </div>
        {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
        {books.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {books.slice(0, 4).map((book) => <BookCard key={book.id} book={book} />)}
          </div>
        ) : !error ? <p className="text-sm text-muted">Kitoblar yuklanmoqda…</p> : null}
      </section>

      <section className="card flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="eyebrow">Kitoblaringiz doim yoningizda</p>
          <h2 className="mt-2 text-xl font-semibold text-ink">Shaxsiy kabinetingizni boshqaring</h2>
          <p className="mt-2 text-sm text-muted">Bronlar, qaytarish sanalari va saqlangan kitoblar bir joyda.</p>
        </div>
        <Link to="/dashboard" className="btn-primary shrink-0">Kabinetga o‘tish</Link>
      </section>
    </div>
  );
}

import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { books } from "../data/books";

export default function BookDetailsPage() {
  const { id } = useParams();
  const book = books.find((item) => item.id === id);
  const [reserved, setReserved] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!book) {
    return (
      <div className="page-wrap py-16">
        <div className="card px-6 py-12 text-center">
          <h1 className="page-title">Kitob topilmadi</h1>
          <p className="mt-2 text-sm text-muted">Ushbu kitob katalogda mavjud emas yoki manzil noto‘g‘ri.</p>
          <Link to="/books" className="btn-primary mt-6">Katalogga qaytish</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap py-8 sm:py-10">
      <p className="eyebrow"><Link to="/">Bosh sahifa</Link><span className="px-2">/</span><Link to="/books">Katalog</Link><span className="px-2">/</span>{book.title}</p>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(260px,360px)_1fr] lg:gap-12">
        <div className={`book-cover book-cover--${book.coverTone} min-h-[420px] rounded-xl`}>
          <span className="book-cover__ornament" aria-hidden="true" />
          <span className="book-cover__title text-3xl">{book.title}</span>
          <span className="book-cover__author text-sm">{book.author}</span>
        </div>
        <div className="card p-6 sm:p-9">
          <span className="inline-flex rounded-full bg-tint px-3 py-1.5 text-xs font-semibold text-brand">{book.category}</span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{book.title}</h1>
          <p className="mt-2 text-lg text-muted">{book.author}</p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-b border-line pb-5 text-sm text-muted">
            <span>Chop etilgan: <strong className="text-ink">{book.year}</strong></span>
            <span>Reyting: <strong className="text-ink">★ {book.rating}</strong></span>
            <span className={book.available ? "font-medium text-emerald-700" : "font-medium text-rose-700"}>
              {book.available ? "Mavjud" : "Hozircha band"}
            </span>
          </div>
          <h2 className="mt-6 font-semibold text-ink">Kitob haqida</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">{book.description}</p>
          {reserved && (
            <p role="status" className="mt-5 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              Kitob siz uchun band qilindi. Holatini shaxsiy kabinetingizda ko‘rishingiz mumkin.
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!book.available || reserved}
              onClick={() => setReserved(true)}
              className="btn-primary disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {reserved ? "Band qilindi" : "Kitobni band qilish"}
            </button>
            <button type="button" onClick={() => setSaved(!saved)} className="btn-secondary">
              {saved ? "Saqlangan ✓" : "Saqlanganlarga qo‘shish"}
            </button>
          </div>
        </div>
      </div>
      <section className="mt-12">
        <h2 className="section-title mb-5">Sizga yoqishi mumkin</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.filter((item) => item.id !== book.id).slice(0, 3).map((item) => (
            <Link to={`/books/${item.id}`} key={item.id} className="card flex items-center gap-4 p-4 hover:border-indigo-200">
              <span className={`book-cover book-cover--${item.coverTone} h-24 w-16 shrink-0 rounded-md`}>
                <span className="book-cover__title text-[10px]">{item.title}</span>
              </span>
              <span><strong className="block text-sm text-ink">{item.title}</strong><span className="mt-1 block text-xs text-muted">{item.author}</span></span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

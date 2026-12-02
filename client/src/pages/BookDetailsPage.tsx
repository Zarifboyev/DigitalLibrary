import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { api, Book, BorrowRecord, coverToneFor } from "../data/books";

export default function BookDetailsPage() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [relatedBooks, setRelatedBooks] = useState<Book[]>([]);
  const [activeRecord, setActiveRecord] = useState<BorrowRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!id) {
      setLoading(false);
      setError("Kitob manzili noto‘g‘ri.");
      return;
    }

    setLoading(true);
    Promise.all([
      api.getBook(id),
      api.getBooks(),
      token ? api.getBorrowRecords(token) : Promise.resolve([] as BorrowRecord[]),
    ])
      .then(([currentBook, books, records]) => {
        if (!active) return;
        setBook(currentBook);
        setRelatedBooks(books.filter((item) => item.id !== currentBook.id).slice(0, 3));
        setActiveRecord(records.find((record) => record.bookId === currentBook.id && record.status !== "RETURNED") ?? null);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Kitobni yuklab bo‘lmadi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, token]);

  async function borrowBook() {
    if (!token || !book) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14);
      const record = await api.borrowBook(token, book.id, dueDate.toISOString());
      setActiveRecord(record);
      setBook((current) => current ? { ...current, availableCopies: record.book.availableCopies } : current);
      setNotice("Kitob sizga berildi. Qaytarish sanasini kabinetingizda ko‘rishingiz mumkin.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kitobni olish amalga oshmadi.");
    } finally {
      setBusy(false);
    }
  }

  async function returnBook() {
    if (!token || !activeRecord) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const record = await api.returnBook(token, activeRecord.id);
      setActiveRecord(null);
      setBook((current) => current ? { ...current, availableCopies: record.book.availableCopies } : current);
      setNotice("Kitob qaytarildi.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kitobni qaytarib bo‘lmadi.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <div className="page-wrap py-16 text-sm text-muted">Kitob ma’lumotlari yuklanmoqda…</div>;
  }

  if (!book) {
    return (
      <div className="page-wrap py-16">
        <div className="card px-6 py-12 text-center">
          <h1 className="page-title">Kitob topilmadi</h1>
          <p role={error ? "alert" : undefined} className="mt-2 text-sm text-muted">{error ?? "Ushbu kitob katalogda mavjud emas yoki manzil noto‘g‘ri."}</p>
          <Link to="/books" className="btn-primary mt-6">Katalogga qaytish</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap py-8 sm:py-10">
      <p className="eyebrow"><Link to="/">Bosh sahifa</Link><span className="px-2">/</span><Link to="/books">Katalog</Link><span className="px-2">/</span>{book.title}</p>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(260px,360px)_1fr] lg:gap-12">
        <div
          className={`book-cover book-cover--${coverToneFor(book.id)} min-h-[420px] rounded-xl`}
          style={book.coverUrl ? { backgroundImage: `linear-gradient(0deg, rgb(15 23 42 / 72%), transparent 75%), url("${book.coverUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
        >
          <span className="book-cover__ornament" aria-hidden="true" />
          <span className="book-cover__title text-3xl">{book.title}</span>
          <span className="book-cover__author text-sm">{book.author}</span>
        </div>
        <div className="card p-6 sm:p-9">
          <span className="inline-flex rounded-full bg-tint px-3 py-1.5 text-xs font-semibold text-brand">{book.category.name}</span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{book.title}</h1>
          <p className="mt-2 text-lg text-muted">{book.author}</p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-b border-line pb-5 text-sm text-muted">
            <span>ISBN: <strong className="text-ink">{book.isbn}</strong></span>
            <span className={book.availableCopies > 0 ? "font-medium text-emerald-700" : "font-medium text-rose-700"}>
              {book.availableCopies > 0 ? `${book.availableCopies} ta nusxa mavjud` : "Hozircha band"}
            </span>
          </div>
          <h2 className="mt-6 font-semibold text-ink">Kitob haqida</h2>
          <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-7 text-slate-600">{book.description || "Tavsif mavjud emas."}</p>
          {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          {notice && <p role="status" className="mt-5 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
          {activeRecord && (
            <p className="mt-5 text-sm text-muted">Qaytarish muddati: {new Date(activeRecord.dueDate).toLocaleDateString()}</p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            {activeRecord ? (
              <button type="button" disabled={busy} onClick={() => void returnBook()} className="btn-primary disabled:opacity-50">
                {busy ? "Bajarilmoqda…" : "Kitobni qaytarish"}
              </button>
            ) : user ? (
              <button
                type="button"
                disabled={book.availableCopies < 1 || busy}
                onClick={() => void borrowBook()}
                className="btn-primary disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {busy ? "Bajarilmoqda…" : "Kitobni olish"}
              </button>
            ) : (
              <Link to="/login" className="btn-primary">Kitob olish uchun kiring</Link>
            )}
          </div>
        </div>
      </div>
      {relatedBooks.length > 0 && (
        <section className="mt-12">
          <h2 className="section-title mb-5">Sizga yoqishi mumkin</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedBooks.map((item) => (
              <Link to={`/books/${item.id}`} key={item.id} className="card flex items-center gap-4 p-4 hover:border-indigo-200">
                <span
                  className={`book-cover book-cover--${coverToneFor(item.id)} h-24 w-16 shrink-0 rounded-md`}
                  style={item.coverUrl ? { backgroundImage: `url("${item.coverUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
                >
                  <span className="book-cover__title text-[10px]">{item.title}</span>
                </span>
                <span><strong className="block text-sm text-ink">{item.title}</strong><span className="mt-1 block text-xs text-muted">{item.author}</span></span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

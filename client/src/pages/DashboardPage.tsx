import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { api, BorrowRecord } from "../data/books";

export default function DashboardPage() {
  const { user, token, logout } = useAuth();
  const [records, setRecords] = useState<BorrowRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [returningId, setReturningId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) {
      setRecords([]);
      return;
    }

    setLoading(true);
    api.getBorrowRecords(token)
      .then((borrowRecords) => {
        if (active) {
          setRecords(borrowRecords);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Olingan kitoblarni yuklab bo‘lmadi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function returnBook(record: BorrowRecord) {
    if (!token) return;
    setReturningId(record.id);
    setError(null);
    setNotice(null);
    try {
      const updated = await api.returnBook(token, record.id);
      setRecords((current) => current.map((item) => item.id === updated.id ? { ...item, ...updated } : item));
      setNotice(`"${record.book.title}" kitobi qaytarildi.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kitobni qaytarib bo‘lmadi.");
    } finally {
      setReturningId(null);
    }
  }

  const activeRecords = records.filter((record) => record.status !== "RETURNED");
  const pastRecords = records.filter((record) => record.status === "RETURNED");

  return (
    <div className="page-wrap py-8 sm:py-10">
      <p className="eyebrow"><Link to="/books">Katalog</Link><span className="px-2">/</span>Shaxsiy kabinet</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Shaxsiy kabinet</h1>
          <p className="mt-2 text-sm text-muted">Profilingiz va olingan kitoblaringizni boshqaring.</p>
        </div>
        {user && <button type="button" onClick={logout} className="btn-secondary">Hisobdan chiqish</button>}
      </div>

      {!user ? (
        <section className="card mt-7 p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-ink">Kabinetga kirish</h2>
          <p className="mt-2 text-sm text-muted">Olingan kitoblarni ko‘rish va qaytarish uchun hisobingizga kiring.</p>
          <div className="mt-5 flex gap-3">
            <Link to="/login" className="btn-primary">Kirish</Link>
            <Link to="/register" className="btn-secondary">Hisob yaratish</Link>
          </div>
        </section>
      ) : (
        <>
          <section className="card mt-7 flex flex-wrap items-center gap-4 p-5 sm:p-7">
            <img src="/assets/profile-portrait.jpg" alt="" width="64" height="64" className="h-16 w-16 rounded-full object-cover" />
            <div>
              <h2 className="text-lg font-semibold text-ink">{user.name}</h2>
              <p className="mt-1 text-sm text-muted">{user.email}</p>
              <p className="mt-1 text-xs font-medium text-brand">{user.role === "ADMIN" ? "Administrator" : "Kitobxon"}</p>
            </div>
            {user.role === "ADMIN" && <Link to="/books" className="btn-primary ml-auto">Katalogni boshqarish</Link>}
          </section>

          {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          {notice && <p role="status" className="mt-5 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
          {loading ? (
            <p className="mt-8 text-sm text-muted">Olingan kitoblar yuklanmoqda…</p>
          ) : (
            <div className="mt-7 grid items-start gap-5 lg:grid-cols-2">
              <BorrowSection
                title="Hozir o‘qiyotganlarim"
                description="Qaytarish muddati tugamagan yoki muddati o‘tgan kitoblar."
                records={activeRecords}
                emptyText="Hozircha olingan kitob yo‘q."
                returningId={returningId}
                onReturn={(record) => void returnBook(record)}
              />
              <BorrowSection
                title="O‘qib bo‘linganlar"
                description="Avval kutubxonadan olib qaytargan kitoblaringiz."
                records={pastRecords}
                emptyText="Qaytarilgan kitoblar hozircha yo‘q."
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

function BorrowSection({
  title,
  description,
  records,
  emptyText,
  returningId,
  onReturn,
}: {
  title: string;
  description: string;
  records: BorrowRecord[];
  emptyText: string;
  returningId?: string | null;
  onReturn?: (record: BorrowRecord) => void;
}) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <p className="mt-1 text-xs text-muted">{description}</p>
      {records.length === 0 ? (
        <p className="mt-5 rounded-lg bg-canvas p-4 text-sm text-muted">{emptyText}</p>
      ) : (
        <div className="mt-4 divide-y divide-slate-100">
          {records.map((record) => (
            <article key={record.id} className="flex flex-wrap items-center gap-4 py-4">
              <Link to={`/books/${record.book.id}`} className="book-cover book-cover--blue h-24 w-16 shrink-0 rounded-md">
                <span className="book-cover__title text-[10px]">{record.book.title}</span>
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/books/${record.book.id}`} className="block truncate text-sm font-semibold text-ink hover:text-brand">{record.book.title}</Link>
                <p className="mt-1 text-xs text-muted">{record.book.author}</p>
                <p className={`mt-2 text-xs font-medium ${record.status === "OVERDUE" ? "text-red-700" : "text-amber-700"}`}>
                  {record.status === "RETURNED"
                    ? `Qaytarilgan: ${record.returnedAt ? new Date(record.returnedAt).toLocaleDateString() : "—"}`
                    : `Qaytarish: ${new Date(record.dueDate).toLocaleDateString()}${record.status === "OVERDUE" ? " · muddati o‘tgan" : ""}`}
                </p>
              </div>
              {onReturn && record.status !== "RETURNED" && (
                <button
                  type="button"
                  disabled={returningId === record.id}
                  onClick={() => onReturn(record)}
                  className="btn-secondary text-xs disabled:opacity-50"
                >
                  {returningId === record.id ? "Qaytarilmoqda…" : "Qaytarish"}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

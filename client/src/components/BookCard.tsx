import { Link } from "react-router-dom";
import { Book, coverToneFor } from "../data/books";

type Props = {
  book: Book;
};

export default function BookCard({ book }: Props) {
  return (
    <article className="card group flex h-full flex-col p-4">
      <Link
        to={`/books/${book.id}`}
        className={`book-cover book-cover--${coverToneFor(book.id)}`}
        style={book.coverUrl ? { backgroundImage: `linear-gradient(0deg, rgb(15 23 42 / 72%), transparent 75%), url("${book.coverUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
        aria-label={`${book.title} haqida`}
      >
        <span className="book-cover__ornament" aria-hidden="true" />
        <span className="book-cover__title">{book.title}</span>
        <span className="book-cover__author">{book.author}</span>
      </Link>
      <div className="flex flex-1 flex-col pt-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-brand">{book.category.name}</span>
          <span className="text-xs text-slate-600">{book.availableCopies} ta nusxa</span>
        </div>
        <Link to={`/books/${book.id}`} className="font-semibold text-ink hover:text-brand">{book.title}</Link>
        <p className="mt-1 text-sm text-muted">{book.author}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className={`text-xs font-medium ${book.availableCopies > 0 ? "text-emerald-700" : "text-rose-700"}`}>
            {book.availableCopies > 0 ? "Mavjud" : "Band"}
          </span>
          <Link to={`/books/${book.id}`} className="text-xs font-semibold text-brand">Batafsil →</Link>
        </div>
      </div>
    </article>
  );
}

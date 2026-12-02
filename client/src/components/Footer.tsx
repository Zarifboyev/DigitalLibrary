import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <Link to="/" className="font-semibold text-brand">kitob. <span className="px-2 text-slate-300">•</span> Raqamli kutubxona</Link>
        <div className="flex gap-5">
          <a href="mailto:yordam@kitob.uz" className="hover:text-brand">Yordam markazi</a>
          <a href="#foydalanish" className="hover:text-brand">Foydalanish shartlari</a>
          <a href="#maxfiylik" className="hover:text-brand">Maxfiylik</a>
        </div>
      </div>
    </footer>
  );
}

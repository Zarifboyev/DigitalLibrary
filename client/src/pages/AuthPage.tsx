import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

type Props = {
  mode: "login" | "register";
};

export default function AuthPage({ mode }: Props) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isRegister) await register({ name: name.trim(), email, password });
      else await login({ email, password });
      navigate("/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "So‘rovni bajarib bo‘lmadi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-wrap flex flex-1 items-center justify-center py-10">
      <section className="card w-full max-w-[480px] p-6 sm:p-9">
        <div className="mb-7 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-tint text-xl font-semibold text-brand">kitob.</span>
          <h1 className="mt-5 text-2xl font-semibold text-ink">{isRegister ? "Hisob yaratish" : "Xush kelibsiz"}</h1>
          <p className="mt-2 text-sm text-muted">
            {isRegister ? "Kutubxonaga qo‘shilish uchun ma’lumotlaringizni kiriting." : "Kutubxonangizga kirish uchun hisobingizga kiring."}
          </p>
        </div>
        <form onSubmit={submit} className="space-y-4">
            {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
            {isRegister && (
              <label className="form-field">
                Ism va familiya
                <input autoComplete="name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="Ismingizni kiriting" />
              </label>
            )}
            <label className="form-field">
              Email manzili
              <input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="siz@example.com" />
            </label>
            <label className="form-field">
              Parol
              <input autoComplete={isRegister ? "new-password" : "current-password"} type="password" minLength={isRegister ? 8 : 1} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Kamida 8 ta belgi" />
            </label>
            {isRegister && (
              <label className="flex items-start gap-2 text-xs leading-5 text-muted">
                <input type="checkbox" required className="mt-1 accent-brand" />
                <span>Foydalanish shartlari va maxfiylik siyosatiga roziman.</span>
              </label>
            )}
            {!isRegister && (
              <div className="flex justify-end">
                <a href="mailto:yordam@kitob.uz" className="text-xs font-semibold text-brand">Parolni unutdingizmi?</a>
              </div>
            )}
            <button type="submit" disabled={submitting} className="btn-primary w-full justify-center disabled:opacity-50">
              {submitting ? "Bajarilmoqda…" : isRegister ? "Ro‘yxatdan o‘tish" : "Kirish"}
            </button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">
          {isRegister ? "Hisobingiz bormi?" : "Hali hisobingiz yo‘qmi?"}{" "}
          <Link to={isRegister ? "/login" : "/register"} className="font-semibold text-brand">
            {isRegister ? "Kirish" : "Ro‘yxatdan o‘tish"}
          </Link>
        </p>
      </section>
    </div>
  );
}

import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Database, Lock, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { signInStudio } from '../lib/storage';
import { isSupabaseConfigured } from '../lib/supabase';

interface LoginPageProps {
  onSuccess: () => void;
}

export function LoginPage({ onSuccess }: LoginPageProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState(isSupabaseConfigured ? '' : 'matias@parente.estudio');
  const [password, setPassword] = useState(isSupabaseConfigured ? '' : 'demo1234');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInStudio(email, password);
      onSuccess();
      navigate('/studio');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFBF5] bg-paper-dots flex flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/">
          <BrandMark />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-[#1F1A17]/15 bg-[#FFFBF5] px-4 py-2 text-sm font-semibold text-[#1F1A17] transition hover:bg-[#1F1A17] hover:text-[#FFFBF5]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver al inicio</span>
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-5 pb-14 pt-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="grid w-full overflow-hidden rounded-[32px] border border-[#1F1A17]/10 bg-[#FFFFFF] shadow-[0_24px_70px_rgba(31,26,23,0.1)] md:grid-cols-12"
        >
          {/* Panel visual colorido */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-[#1F1A17] p-8 text-[#FFFBF5] sm:p-10 md:col-span-5">
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#FF5A36]" />
            <div className="pointer-events-none absolute -bottom-16 -left-8 h-36 w-36 rounded-full bg-[#2558FF]/80" />
            <div className="pointer-events-none absolute -bottom-4 right-6 h-14 w-14 rounded-2xl rotate-12 bg-[#FFB800]/90" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFBF5]/15 px-3 py-1 font-mono text-[11px] uppercase tracking-wider">
                <Lock className="h-3 w-3" />
                Área privada
              </span>
              <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                Tu estudio de
                <br />
                creación y <span className="font-editorial font-medium text-[#FFB800]">reglas</span>
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[#FFFBF5]/78">
                Desde acá administrás tus clientes, subís fotos arrastrándolas, generás versiones
                automáticas y elegís qué piezas salen en el carrusel público.
              </p>
            </div>

            <div className="relative z-10 mt-10 rounded-2xl bg-[#FFFBF5]/10 p-4 backdrop-blur-sm text-xs leading-relaxed text-[#FFFBF5]/88">
              <div className="flex items-center gap-2 font-semibold text-[#FFB800]">
                {isSupabaseConfigured ? (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Conectado a Supabase Auth</span>
                  </>
                ) : (
                  <>
                    <Database className="h-4 w-4" />
                    <span>Modo local activo</span>
                  </>
                )}
              </div>
              <p className="mt-1.5 text-[#FFFBF5]/75">
                {isSupabaseConfigured
                  ? 'Iniciá sesión con tu usuario de Supabase para sincronizar diseños y clientes en la nube.'
                  : 'Podés entrar ahora mismo para probar el estudio completo. Cuando cargues tus claves de Supabase en .env se activa la base de datos y el login real.'}
              </p>
            </div>
          </div>

          {/* Formulario */}
          <div className="flex flex-col justify-center p-8 sm:p-12 md:col-span-7">
            <h2 className="font-display text-3xl font-extrabold text-[#1F1A17]">
              Iniciar sesión
            </h2>
            <p className="mt-2 text-sm text-[#6C6057]">
              Acceso exclusivo para edición, gestión de clientes y publicación.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="matias@tudominio.com"
                  className="w-full rounded-2xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-4 py-3 text-sm text-[#1F1A17] outline-none transition focus:border-[#2558FF] focus:ring-4 focus:ring-[#2558FF]/12"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tu contraseña"
                  className="w-full rounded-2xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-4 py-3 text-sm text-[#1F1A17] outline-none transition focus:border-[#2558FF] focus:ring-4 focus:ring-[#2558FF]/12"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-[#FF5A36]/30 bg-[#FFEBE6] px-4 py-3 text-sm font-medium text-[#B92E10]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF5A36] px-6 py-3.5 text-sm font-bold text-[#FFFBF5] shadow-[0_8px_24px_rgba(255,90,54,0.28)] transition hover:bg-[#e84b28] disabled:opacity-60"
              >
                <span>{loading ? 'Entrando...' : 'Entrar al Estudio'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

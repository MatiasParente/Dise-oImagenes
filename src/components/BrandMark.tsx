import { motion } from 'framer-motion';

interface BrandMarkProps {
  compact?: boolean;
  dark?: boolean;
}

export function BrandMark({ compact = false, dark = false }: BrandMarkProps) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <motion.div
        whileHover={{ rotate: -5, scale: 1.06 }}
        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
        className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl border border-[#1F1A17]/10 bg-[#FFFBF5] shadow-sm"
      >
        <img
          src="/logo.png"
          alt="Logo Matías Parente Estudio"
          className="h-full w-full object-cover"
        />
      </motion.div>
      {!compact && (
        <div className="leading-tight">
          <div
            className={`font-display text-[17px] font-extrabold tracking-tight ${
              dark ? 'text-[#FFFBF5]' : 'text-[#1F1A17]'
            }`}
          >
            Matías Parente
          </div>
          <div
            className={`text-[11px] font-medium tracking-wide uppercase ${
              dark ? 'text-[#FFFBF5]/70' : 'text-[#6C6057]'
            }`}
          >
            Estudio de Contenido
          </div>
        </div>
      )}
    </div>
  );
}

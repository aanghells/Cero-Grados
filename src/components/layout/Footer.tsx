import React from 'react';

export function Footer() {
  return (
    <footer className="relative z-30 bg-[#050507] border-t border-[#222227] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#86868B]">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#00D1FF]" />
          <span className="font-semibold text-[#F5F5F7] tracking-tight">
            CERO GRADOS
          </span>
          <span>· Medellín &amp; Valle de Aburrá, Colombia</span>
        </div>

        <p className="text-center sm:text-right">
          Consumo responsable · Prohibida la venta de bebidas embriagantes a
          menores de edad.
        </p>
      </div>
    </footer>
  );
}

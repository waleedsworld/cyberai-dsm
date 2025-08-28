import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Cpu, Menu, X } from "lucide-react";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Case Studies", href: "#case-studies" },
  { label: "Pricing", href: "#pricing" },
];

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Lock body scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <nav className="relative z-50 border-b border-white/[0.03] backdrop-blur-sm bg-[#020202]/80">
      <div className="md:px-12 lg:px-24 flex h-20 pr-6 pl-6 items-center justify-between max-w-[1440px] mx-auto">
        <Link to="/" className="flex items-center gap-3 animate-on-scroll">
          <Cpu className="w-6 h-6 text-white stroke-[1.5]" />
          <span className="flex flex-col leading-none">
            <span className="text-xs font-semibold tracking-[0.15em] uppercase text-white">
              Saudi Cyber AI
            </span>
            <span className="text-[10px] tracking-[0.18em] uppercase text-white/40 mt-1">
              Made by techrealm
            </span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-10 animate-on-scroll" style={{ animationDelay: '0.1s' }}>
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[13px] hover:text-white transition-colors text-white/60"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-6 animate-on-scroll" style={{ animationDelay: '0.2s' }}>
          <a href="/login" className="text-[13px] hover:text-white transition-colors hidden sm:block text-white/60">
            Client Login
          </a>
          <Link
            to="/compliance-check"
            className="group overflow-hidden transition-all duration-300 hover:-translate-y-0.5 rounded-sm pt-[1px] pr-[1px] pb-[1px] pl-[1px] relative hidden sm:inline-flex items-center justify-center"
          >
            <span className="absolute inset-[-100%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,transparent_75%,#ffffff_100%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"></span>
            <span className="absolute inset-0 rounded-sm bg-zinc-800 transition-opacity duration-300 group-hover:opacity-0"></span>
            <span className="flex items-center justify-center gap-2 transition-colors duration-300 group-hover:text-white text-[11px] font-medium text-zinc-300 bg-black w-full h-full rounded-sm pt-2 pr-4 pb-2 pl-4 relative z-10 uppercase tracking-widest">
              Audit Request
            </span>
          </Link>

          {/* Mobile menu toggle */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-sm border border-white/10 text-white/80 hover:text-white hover:border-white/25 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      <div
        className={`md:hidden overflow-hidden border-t border-white/[0.03] transition-[max-height,opacity] duration-300 ease-out ${
          mobileOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col px-6 py-4 gap-1 bg-[#020202]/95 backdrop-blur-sm">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="text-sm text-white/70 hover:text-white transition-colors py-3 border-b border-white/[0.04]"
            >
              {link.label}
            </a>
          ))}
          <a
            href="/login"
            onClick={() => setMobileOpen(false)}
            className="text-sm text-white/70 hover:text-white transition-colors py-3 border-b border-white/[0.04]"
          >
            Client Login
          </a>
          <Link
            to="/compliance-check"
            onClick={() => setMobileOpen(false)}
            className="mt-3 inline-flex items-center justify-center rounded-sm bg-white text-[11px] font-semibold uppercase tracking-widest text-black py-3"
          >
            Audit Request
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Header;

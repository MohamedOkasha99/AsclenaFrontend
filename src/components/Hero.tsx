import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import heroImg from "@/assets/hero-medical.jpg";

export default function Hero() {
  return (
    <section className="relative pt-16 bg-[#0a1f33] overflow-hidden">
      {/* Subtle radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_50%,rgba(34,211,238,0.18),transparent_60%)]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 min-h-[calc(100vh-4rem)] flex items-center">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center w-full py-16 lg:py-20">
          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="space-y-7 max-w-xl"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-bold text-white leading-[1.1] tracking-tight">
              AI-Assisted Diagnostic
              <br />
              Decision Support:
              <br />
              Patient-Centric,
              <br />
              Explainable & Risk-Aware
            </h1>
            <p className="text-base sm:text-lg text-white/75 leading-relaxed max-w-lg">
              Integrates medical imaging and labs to provide evidence-based
              suggestions, reduce inconsistencies, and enable risk-based triage.
              Tracks disease progression while keeping doctors in control.
            </p>

            <div className="pt-4">
              <Link
                to="/login"
                className="inline-flex items-center px-7 py-3.5 bg-teal-400 hover:bg-teal-500 text-navy-900 font-semibold rounded-lg shadow-[0_0_30px_rgba(34,211,238,0.35)] hover:shadow-[0_0_45px_rgba(34,211,238,0.55)] hover:scale-[1.03] active:scale-95 transition-all"
              >
                See Asclena in Action
              </Link>
            </div>
          </motion.div>

          {/* Right: medical illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15 }}
            className="relative hidden lg:flex items-center justify-center"
          >
            <div className="absolute inset-0 bg-teal-400/15 blur-3xl rounded-full" />
            <img
              src={heroImg}
              alt="Holographic anatomical visualization showing brain, heart, X-rays, lab report and risk gauge"
              width={1024}
              height={1024}
              className="relative w-full max-w-[640px] h-auto drop-shadow-[0_0_60px_rgba(34,211,238,0.25)] mix-blend-screen"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
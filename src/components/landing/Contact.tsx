import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";

export default function Contact() {
  return (
    <section id="contact" className="py-24 bg-[#0a1f33] text-white scroll-mt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl bg-white/[0.04] border border-white/10 p-10 sm:p-14 backdrop-blur-sm"
        >
          <p className="text-xs font-bold tracking-[0.2em] text-teal-300 mb-3">CONTACT US</p>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">
            See Asclena on your hospital's data
          </h2>
          <p className="text-white/70 max-w-xl mb-8 leading-relaxed">
            Pilot Asclena with your own imaging archive and lab panels. Our team
            will configure a private workspace within 48 hours.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="mailto:hello@asclena.health"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-teal-400 hover:bg-teal-500 text-navy-900 font-semibold transition"
            >
              <Mail className="w-4 h-4" />
              hello@asclena.health
            </a>
            <Link
              to="/login"
              className="inline-flex items-center px-6 py-3 rounded-lg border border-white/25 hover:border-white/60 text-white font-semibold transition"
            >
              Clinician login →
            </Link>
          </div>
        </motion.div>

        <p className="text-center text-xs text-white/40 mt-12">
          © {new Date().getFullYear()} Asclena Health · Decision support, not autonomous diagnosis.
        </p>
      </div>
    </section>
  );
}

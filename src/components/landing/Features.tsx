import { motion } from "framer-motion";
import { ShieldCheck, Sparkles, LineChart, Lock } from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "Explainable AI",
    body: "Every suggestion ships with the evidence that produced it — citations, model confidence, and overrides.",
  },
  {
    icon: ShieldCheck,
    title: "Risk-Aware Decisions",
    body: "High / Moderate / Low risk colour-coding follows the patient through every screen.",
  },
  {
    icon: LineChart,
    title: "Disease Progression",
    body: "Track each patient's trajectory across visits, imaging studies, and lab trends.",
  },
  {
    icon: Lock,
    title: "Clinician-in-Control",
    body: "Asclena recommends — your doctors decide. No autonomous actions, no black boxes.",
  },
];

export default function Features() {
  return (
    <section id="features" className="py-24 bg-secondary/40 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-bold tracking-[0.2em] text-teal-500 mb-3">FEATURES</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight">
            Designed for explainability, regulated by design
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: i * 0.06 }}
                className="rounded-2xl bg-white border border-border p-6"
              >
                <Icon className="w-5 h-5 text-navy-900 mb-3" />
                <h3 className="text-base font-bold text-navy-900 mb-1.5">{f.title}</h3>
                <p className="text-sm text-foreground/70 leading-relaxed">{f.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { motion } from "framer-motion";
import { Activity, Users, Stethoscope } from "lucide-react";

const items = [
  {
    icon: Stethoscope,
    title: "Triage & Risk Scoring",
    body: "Patients are scored against your panel in real-time so the highest-risk cases surface first.",
  },
  {
    icon: Activity,
    title: "Imaging + Lab Fusion",
    body: "Asclena reads X-rays, CTs, and lab panels together to flag inconsistencies humans miss under load.",
  },
  {
    icon: Users,
    title: "Patient-Centric Workflow",
    body: "Every recommendation links back to the patient record, with explanations a clinician can defend.",
  },
];

export default function Solutions() {
  return (
    <section id="solutions" className="py-24 bg-background scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-bold tracking-[0.2em] text-teal-500 mb-3">SOLUTIONS</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight">
            Built for the way clinicians actually work
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {items.map((it, i) => {
            const Icon = it.icon;
            return (
              <motion.article
                key={it.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-2xl border border-border bg-white p-7 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-teal-400/15 text-teal-500 flex items-center justify-center mb-5">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-navy-900 mb-2">{it.title}</h3>
                <p className="text-sm text-foreground/70 leading-relaxed">{it.body}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

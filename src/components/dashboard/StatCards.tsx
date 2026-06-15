import { motion } from "framer-motion";

type Props = {
  appointments: number;
  completed: number;
  waiting: number;
};

const cards = [
  { key: "appointments" as const, label: "Today's Appointments" },
  { key: "completed" as const, label: "Completed Visits" },
  { key: "waiting" as const, label: "Waiting Patients" },
];

export default function StatCards({ appointments, completed, waiting }: Props) {
  const values = { appointments, completed, waiting };
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
      {cards.map((c, i) => (
        <motion.div
          key={c.key}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, duration: 0.35 }}
          className="bg-white rounded-2xl border border-border px-6 py-7 text-center shadow-sm"
        >
          <p className="text-sm text-muted-foreground font-medium">{c.label}</p>
          <p className="mt-3 text-4xl font-bold text-navy-900 tabular-nums">
            {values[c.key]}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
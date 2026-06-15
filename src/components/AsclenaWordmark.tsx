type Props = { className?: string; tone?: "navy" | "white" };

/** Stylised "Asclena" wordmark — script-style "A" + serif lowercase, matching the brand. */
export default function AsclenaWordmark({ className = "", tone = "navy" }: Props) {
  const color = tone === "navy" ? "text-navy-900" : "text-white";
  return (
    <span className={`inline-flex items-baseline ${color} ${className}`}>
      <span
        className="font-serif italic font-bold text-[1.6em] leading-none mr-[0.05em]"
        style={{ fontFamily: "'Playfair Display', 'Times New Roman', serif" }}
      >
        A
      </span>
      <span className="font-semibold tracking-tight">sclena</span>
    </span>
  );
}
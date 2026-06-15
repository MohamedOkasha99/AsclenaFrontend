import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

type Props = { patientName: string };

/**
 * Top row of the patient detail page: back arrow + patient name.
 * Sits inside the existing dashboard <Header /> visual band.
 */
export default function PatientHeader({ patientName }: Props) {
  return (
    <div className="flex items-center gap-3 shrink-0">
      <Link
        to="/dashboard"
        aria-label="Back to patients"
        className="p-1 -ml-1 rounded-md hover:bg-secondary transition text-navy-900"
      >
        <ArrowLeft className="w-5 h-5" />
      </Link>
      <h1 className="text-xl font-bold text-navy-900 truncate max-w-[40vw]">{patientName}</h1>
    </div>
  );
}

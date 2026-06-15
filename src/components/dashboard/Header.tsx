import { Search, Bell } from "lucide-react";
import UserMenu from "./UserMenu";

type DoctorProfile = {
  full_name: string;
  role: string;
  specialty?: string;
  avatar_url?: string;
};

type Props = {
  doctor: DoctorProfile;
  searchQuery: string;
  onSearchChange: (value: string) => void;
};

export default function Header({ doctor, searchQuery, onSearchChange }: Props) {
  return (
    <header className="bg-white border-b border-border h-20 flex items-center px-6 lg:px-10 gap-6">
      {/* Page title */}
      <h1 className="text-xl font-bold text-navy-900 shrink-0">Your Patients</h1>

      {/* Centered search */}
      <div className="flex-1 flex justify-center max-w-2xl mx-auto">
        <div className="relative w-full max-w-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search …"
            aria-label="Search patients"
            className="w-full pl-11 pr-4 py-2.5 rounded-full bg-secondary/70 border border-transparent focus:bg-white focus:border-teal-400 focus:outline-none text-sm transition placeholder:text-muted-foreground/70"
          />
        </div>
      </div>

      {/* Right cluster */}
      <div className="flex items-center gap-4 shrink-0">
        <button
          aria-label="Notifications"
          className="relative p-2 rounded-lg hover:bg-secondary transition"
        >
          <Bell className="w-5 h-5 text-foreground/70" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-risk-high ring-2 ring-white" />
        </button>
        <UserMenu doctor={doctor} />
      </div>
    </header>
  );
}
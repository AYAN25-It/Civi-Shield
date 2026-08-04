import { Bell } from "lucide-react";

export default function Header() {
  const now = new Date().toLocaleString();

  return (
    <header className="w-full h-16 bg-[#020817] border-b border-slate-800 flex items-center justify-between px-6">

      {/* LEFT: Logo + Name */}
      <div className="flex items-center gap-3">

        <img
          src="/logo.png"
          alt="CIVI-SHIELD"
          className="w-8 h-8"
        />

        <span className="text-lg font-semibold tracking-wide text-white">
          CIVI-SHIELD
        </span>

      </div>


      {/* CENTER: Date Time */}
      <div className="text-sm text-slate-400 hidden md:block">
        {now}
      </div>


      {/* RIGHT: Notification */}
      <Bell className="text-slate-300 cursor-pointer hover:text-blue-400" />

    </header>
  );
}
import { Link, NavLink } from "react-router";
import { Check, Clock, Home, Plus, SlidersHorizontal } from "lucide-react";

const links = [
  { to: "/", label: "Home", icon: Home },
  { to: "/history", label: "History", icon: Clock },
  { to: "/settings", label: "Brand & rules", icon: SlidersHorizontal },
];

export function Sidebar() {
  return (
    <nav className="flex w-[232px] shrink-0 flex-col gap-1.5 border-r border-[#E8EAF0] bg-white px-4 py-5">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2.5 px-2 pb-4">
        <span className="flex size-8.5 items-center justify-center rounded-[10px] bg-[#4F46E5]">
          <Check className="size-4.5 text-white" strokeWidth={2.6} />
        </span>
        <span className="text-[17px] font-bold text-[#111827]">Checker</span>
      </Link>

      {/* New check button */}
      <NavLink
  to="/upload"
  className={({ isActive }) =>
    `mb-3 flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-[#4F46E5] text-sm font-semibold text-white hover:bg-[#4338CA] ${
      isActive ? "ring-3 ring-[#C7CBF5]" : ""
    }`
  }
>
  <Plus className="size-4.5" /> New check
</NavLink>

      {/* Menu links */}
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            `flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-sm ${
              isActive
                ? "bg-[#EEF0FF] font-semibold text-[#4338CA]"
                : "font-medium text-[#4B5563] hover:bg-[#F1F2F6]"
            }`
          }
        >
          <Icon className="size-4.5" /> {label}
        </NavLink>
      ))}

      {/* Brand card at the bottom */}
      <div className="mt-auto flex flex-col gap-0.5 rounded-xl bg-[#F5F6FA] p-3.5">
        <span className="text-xs text-[#6B7280]">Checking against</span>
        <span className="text-sm font-semibold text-[#111827]">Northwind Studio</span>
        <Link to="/settings" className="mt-1 text-[13px] font-semibold text-[#4338CA]">
          Edit brand
        </Link>
      </div>
    </nav>
  );
}
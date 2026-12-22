
import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserRound,
  BriefcaseBusiness,
  CreditCard,
  Settings,
  Package,
  Menu,
  X,
  CalendarCheck,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Leads", path: "/leads", icon: Users },
  { name: "Providers", path: "/providers", icon: UserRound },
  { name: "Services", path: "/services", icon: BriefcaseBusiness },
  { name: "Subscriptions", path: "/subscriptions", icon: CalendarCheck },
  { name: "Payments", path: "/payments", icon: CreditCard },
];

function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);

  const renderMenu = () => (
    <nav className="space-y-1">
      {menuItems.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.path === "/"}
            onClick={() => setIsOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`
            }
          >
            <Icon size={19} />
            {item.name}
          </NavLink>
        );
      })}
    </nav>
  );

  const renderBrand = () => (
    <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
        <Package size={23} />
      </div>

      <div>
        <h1 className="text-xl font-bold text-slate-900">Prowider</h1>
        <p className="text-xs text-slate-500">Management System</p>
      </div>
    </div>
  );

  const renderFooter = () => (
    <div className="mt-auto border-t border-slate-100 p-4">
      <button
        type="button"
        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 hover:bg-slate-50"
      >
        <Settings size={19} />
        Settings
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Package size={21} />
          </div>

          <span className="text-lg font-bold text-slate-900">
            Prowider
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
          aria-label={isOpen ? "Close menu" : "Open menu"}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-label="Close navigation menu"
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {renderBrand()}

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>

          {renderMenu()}
        </div>

        {renderFooter()}
      </aside>

      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        {renderBrand()}

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>

          {renderMenu()}
        </div>

        {renderFooter()}
      </aside>
    </>
  );
}

export default Sidebar;

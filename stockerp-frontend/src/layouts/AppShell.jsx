import { useMemo, useState } from "react";
import { Link, matchPath, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight, ArrowLeftRight, Banknote, Bell, Boxes, Building2,
  ChartColumn, ChartNoAxesCombined, ChevronDown, ChevronRight, Circle,
  CircleDollarSign, CircleHelp, ClipboardCheck, ClipboardList, Clock3,
  CreditCard, FileText, LayoutDashboard, LogOut, Menu, MoveRight,
  Package, PackageCheck, ReceiptText, Search, Settings2, ShieldCheck,
  ShoppingCart, Tags, TrendingUp, Truck, UsersRound, Wallet, Warehouse, X,
} from "lucide-react";
import { APP_NAME, NAV_GROUPS, ADMIN_NAV_GROUPS, MANAGER_NAV_GROUPS , WAREHOUSE_NAV_GROUPS } from "../config/appConfig.js";
import { ERP_PAGES, MANAGER_PAGE_KEYS } from "../routes/pageRegistry.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { IconButton } from "../components/ui.jsx";

function NavigationIcon({ name, size = 17 }) {
  const icons = {
    LayoutDashboard, Package, Tags, Warehouse, ArrowLeftRight, MoveRight,
    ClipboardCheck, Truck, ShoppingCart, PackageCheck, UsersRound, FileText,
    ClipboardList, ChartNoAxesCombined, ReceiptText, Wallet, CircleDollarSign,
    Banknote, TrendingUp, ChartColumn, Boxes, Clock3, Building2, ShieldCheck, Settings2,
    Bell, CreditCard,
  };
  const Icon = icons[name] || Circle;
  return <Icon size={size} strokeWidth={1.8} />;
}

function NavigationLink({ item, active, onNavigate }) {
  return (
    <Link
      to={item.path}
      className={`nav-link ${active ? "nav-link-active" : ""}`}
      onClick={onNavigate}
    >
      <NavigationIcon name={item.icon} />
      <span>{item.label}</span>
      {active && <span className="nav-active-mark" />}
    </Link>
  );
}

export default function AppShell({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { notify } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const isAdmin = user?.role === "Admin";
const isManager = user?.role === "Manager";
const isWarehouse = user?.role === "Warehouse";
const navGroups = isAdmin
  ? ADMIN_NAV_GROUPS
  : isManager ? MANAGER_NAV_GROUPS
    : isWarehouse ? WAREHOUSE_NAV_GROUPS
      : NAV_GROUPS;
  const pageList = useMemo(() => (isAdmin
    ? ADMIN_NAV_GROUPS.flatMap((group) => group.items).map((item) => ({ key: item.path, path: item.path, title: item.label, description: "" }))
    : isManager ? ERP_PAGES.filter((item) => MANAGER_PAGE_KEYS.has(item.key)) : ERP_PAGES), [isAdmin, isManager]);
  const initials = (user?.name || user?.email || "?").split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  const page = pageList.find((item) => matchPath({ path: item.path, end: true }, location.pathname));
  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    return pageList.filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(query)).slice(0, 6);
  }, [search, pageList]);

  const toggleGroup = (label) => {
    setCollapsedGroups((groups) => ({ ...groups, [label]: !groups[label] }));
  };
  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };
  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (searchResults[0]) {
      navigate(searchResults[0].path);
      setSearch("");
      setShowSearch(false);
    }
  };
  const navContent = (
    <>
      <div className="brand-lockup">
        <span className="brand-mark">S</span>
        <span className="brand-name">{APP_NAME}<small>CONNECTED OPERATIONS</small></span>
        <button className="sidebar-close icon-button" aria-label="Close navigation" onClick={() => setSidebarOpen(false)}><X size={18} /></button>
      </div>
      <div className="workspace-switcher">
        <span className="workspace-avatar">{isAdmin ? "SP" : "CD"}</span>
        <span><strong>{isAdmin ? "STOCKERP Platform" : "Carthage Distribution"}</strong><small>{isAdmin ? "Super Admin" : "Business workspace"}</small></span>
        {!isAdmin && <ChevronDown size={15} />}
      </div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navGroups.map((group) => {
          const expanded = !collapsedGroups[group.label];
          return (
            <section className="nav-group" key={group.label}>
              <button className="nav-group-toggle" onClick={() => toggleGroup(group.label)} aria-expanded={expanded}>
                <span>{group.label}</span><ChevronDown className={expanded ? "" : "chevron-collapsed"} size={14} />
              </button>
              {expanded && <div className="nav-group-links">{group.items.map((item) => (
                <NavigationLink
                  key={item.path}
                  item={item}
                  active={location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)}
                  onNavigate={() => setSidebarOpen(false)}
                />
              ))}</div>}
            </section>
          );
        })}
      </nav>
      <div className="sidebar-bottom">
        <Link className="help-link" to={isAdmin ? "/app/platform/support" : "/app/admin/company"}><CircleHelp size={17} />Help & support<ArrowUpRight size={14} /></Link>
        <div className="sidebar-user">
          <span className="user-avatar">{initials}</span>
          <span className="sidebar-user-copy"><strong>{user?.name}</strong><small>{isAdmin ? "Platform administrator" : user?.role}</small></span>
          <button className="icon-button" aria-label="Sign out" onClick={handleSignOut}><LogOut size={16} /></button>
        </div>
      </div>
    </>
  );

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`app-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>{navContent}</aside>
      <div className="app-main">
        <header className="topbar">
          <button className="mobile-menu icon-button" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
          <div className="breadcrumb"><span>{isAdmin ? "Platform" : "Workspace"}</span><ChevronRight size={15} /><strong>{page?.title || "Dashboard"}</strong></div>
          <div className="topbar-actions">
            <form className={`global-search ${showSearch ? "global-search-open" : ""}`} onSubmit={handleSearchSubmit} onClick={(event) => {
              if (!event.target.closest(".search-results,.search-dismiss")) setShowSearch(true);
            }}>
              <button type="button" className="search-trigger" aria-label="Open search" onClick={() => setShowSearch(true)}><Search size={16} /></button>
              <input aria-label="Search STOCKERP" placeholder="Search anything..." value={search} autoFocus={showSearch} onFocus={() => setShowSearch(true)} onChange={(event) => setSearch(event.target.value)} />
              <kbd>⌘ K</kbd>
              {searchResults.length > 0 && <div className="search-results">{searchResults.map((item) => <button type="button" key={item.key} onClick={() => { navigate(item.path); setSearch(""); setShowSearch(false); }}><span>{item.title}</span><ArrowUpRight size={14} /></button>)}</div>}
              {showSearch && <button type="button" className="search-dismiss" aria-label="Close search" onClick={() => { setShowSearch(false); setSearch(""); }}><X size={14} /></button>}
            </form>
            <span className="topbar-divider" />
            {!isAdmin && (
              <>
                {!isManager && <IconButton label="View notifications" onClick={() => navigate("/app/admin/notifications")}><Bell size={18} /><i className="notification-dot" /></IconButton>}
                <IconButton label="Company settings" onClick={() => navigate("/app/admin/company")}><Settings2 size={18} /></IconButton>
              </>
            )}
            <span className="topbar-avatar">{initials}</span>
          </div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="app-footer"><span>© 2026 STOCKERP</span><span>All amounts in Tunisian dinar (TND)</span><button onClick={() => notify(isManager ? "Manager pages use live company APIs." : "You are using the local STOCKERP demo workspace.", "info")}>System status <i /></button></footer>
      </div>
    </div>
  );
}
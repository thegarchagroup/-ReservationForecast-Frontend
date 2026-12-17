import { useState } from "react";
import Sidebar, { NAV } from "./components/layout/Sidebar.jsx";
import TopBar from "./components/layout/TopBar.jsx";
import OverviewPage from "./pages/OverviewPage.jsx";
import RoomsPage from "./pages/RoomsPage.jsx";
import FnbPage from "./pages/FnbPage.jsx";
import ActivityLogPage from "./pages/ActivityLogPage.jsx";
import { useHashRoute } from "./hooks/useHashRoute.js";
import { useTheme } from "./hooks/useTheme.js";
import { RefreshContext } from "./hooks/refreshContext.jsx";
import { ThemeContext } from "./hooks/useChartTheme.js";

const PAGES = { overview: OverviewPage, rooms: RoomsPage, fnb: FnbPage, activity: ActivityLogPage };

export default function App() {
  const [route, go] = useHashRoute();
  const [themeMode, resolved, setThemeMode] = useTheme();
  const [refreshKey, setRefreshKey] = useState(0);
  const Page = PAGES[route] || OverviewPage;
  const title = NAV.find((n) => n.id === route)?.label || "Overview";

  return (
    <ThemeContext.Provider value={resolved}>
      <RefreshContext.Provider value={refreshKey}>
        <div className="shell">
          <Sidebar route={route} go={go} />
          <main className="main">
            <TopBar title={title} onRefreshed={() => setRefreshKey((k) => k + 1)}
              themeMode={themeMode} setThemeMode={setThemeMode} />
            <div className="content">
              <Page go={go} />
            </div>
          </main>
        </div>
      </RefreshContext.Provider>
    </ThemeContext.Provider>
  );
}

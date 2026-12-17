import { createContext, useContext } from "react";

export const RefreshContext = createContext(0);
export const useRefreshKey = () => useContext(RefreshContext);

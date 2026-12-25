import { createContext, useContext } from "react";

export const SdrContext = createContext(null);

export const useSdr = () => useContext(SdrContext);

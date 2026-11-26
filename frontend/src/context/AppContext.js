import { createContext } from "react";

export const AppContext = createContext({
  isLoginOpen: false,
  setIsLoginOpen: () => {},
  nextAfterLogin: null,
  setNextAfterLogin: () => {},
});

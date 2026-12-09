import { createContext, useContext } from "react";

export const SiteContentContext = createContext({
  content: {},
  setContent: () => {},
});

export function useSiteContent() {
  return useContext(SiteContentContext).content;
}

export function useSetSiteContent() {
  return useContext(SiteContentContext).setContent;
}

import { useEffect, useState } from "react";
import api from "../services/api";
import { SiteContentContext } from "./siteContentState";

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState({});

  useEffect(() => {
    let active = true;

    api
      .get("/content")
      .then(({ data }) => {
        if (active) setContent(data.values || {});
      })
      .catch((error) => {
        console.error("Unable to load site content:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <SiteContentContext.Provider value={{ content, setContent }}>
      {children}
    </SiteContentContext.Provider>
  );
}

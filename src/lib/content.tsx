// What the app shows. Starts with the content built into the app, then the copy saved on the phone,
// then whatever the Yuwa CRM says now. A phone with no connection still works.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from "react";
import { AppState } from "react-native";
import { feeFor, fill, isReference, mergeContent, defaultContent, type Content, type Service } from "@/content/model";
import { findVariant } from "@/content/services";
import { API } from "./api";

const KEY = "yuwa.content.v1";
const builtIn = fill(defaultContent, defaultContent.settings);

/** Accept only an answer shaped like our content, so a stray page or old server can't blank the app. */
const usable = (c: Partial<Content> | null): c is Content =>
  !!c && Array.isArray(c.services?.collections) && Array.isArray(c.lookbook?.items) && Array.isArray(c.app?.welcome) && !!c.settings;

function helpers(content: Content) {
  const collections: Service[] = content.services.collections;
  return {
    ...content,
    site: { ...content.site, email: content.site.email ?? defaultContent.site.email },
    collections,
    work: content.lookbook.items,
    referencePhotos: content.lookbook.items.some((w) => isReference(w.image)),
    findVariant: (id: number) => findVariant(collections, id),
    bySlug: (slug: string) => collections.find((c) => c.slug === slug),
    feeFor: (price: number | null) => feeFor(price, content.settings.bookingFee),
  };
}

const Ctx = createContext(helpers(builtIn));

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content>(builtIn);

  useEffect(() => {
    let live = true, fresh = false;
    AsyncStorage.getItem(KEY).then((raw) => {
      const saved = raw ? JSON.parse(raw) : null;
      if (live && !fresh && usable(saved)) setContent(mergeContent(saved));
    }).catch(() => {});

    const load = async () => {
      const stop = new AbortController();
      const timer = setTimeout(() => stop.abort(), 15000);
      try {
        const r = await fetch(`${API}/api/content`, { signal: stop.signal });
        const next = r.ok ? await r.json() : null;
        if (live && usable(next)) {
          fresh = true;
          setContent(mergeContent(next));
          AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
        }
      } catch { /* offline: keep what we have */ }
      finally { clearTimeout(timer); }
    };
    load();
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") load(); });
    return () => { live = false; sub.remove(); };
  }, []);

  const value = useMemo(() => helpers(content), [content]);
  return <Ctx value={value}>{children}</Ctx>;
}

export const useContent = () => use(Ctx);

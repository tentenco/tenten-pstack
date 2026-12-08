"use client";

import {
  createContext,
  forwardRef,
  type AnchorHTMLAttributes,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import NextLink from "next/link";
import { LinkProvider } from "@astryxdesign/core/Link";
import { Theme } from "@astryxdesign/core/theme";
import { defaultThemeSlug, themes } from "@/astryx-themes";
import {
  type HarnessTarget,
  isHarnessTarget,
  type Locale,
  isLocale,
} from "@/domain/pstack";
import { COLOR_MODE_ATTRIBUTE, COLOR_MODE_STORAGE_KEY } from "@/lib/colorMode";

type ColorMode = "light" | "dark";

const STORAGE_LOCALE = "tenten_pstack_locale_v1";
const STORAGE_HARNESS = "tenten_pstack_harness_v1";
const STORAGE_MODE = COLOR_MODE_STORAGE_KEY;
const STORAGE_STACK = "tenten_pstack_stack_v1";

const DEFAULT_STACK = ["poteto-mode", "sharpen", "architect", "interrogate"];

interface AppContextValue {
  readonly locale: Locale;
  readonly setLocale: (locale: Locale) => void;
  readonly harness: HarnessTarget;
  readonly setHarness: (harness: HarnessTarget) => void;
  readonly colorMode: ColorMode;
  readonly toggleColorMode: () => void;
  readonly savedStack: readonly string[];
  readonly isSaved: (slug: string) => boolean;
  readonly toggleStackItem: (slug: string) => void;
  readonly replaceStack: (slugs: readonly string[]) => void;
  readonly clearStack: () => void;
  readonly isPaletteOpen: boolean;
  readonly setIsPaletteOpen: (open: boolean) => void;
  readonly isStackDrawerOpen: boolean;
  readonly setIsStackDrawerOpen: (open: boolean) => void;
  readonly toastMessage: string | null;
  readonly showToast: (message: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const NextLinkAdapter = forwardRef<
  HTMLAnchorElement,
  AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string }
>(function NextLinkAdapter({ href = "#", ...rest }, ref) {
  const trimmedHref = href.trim();
  const isUnsafe = /^javascript:/i.test(trimmedHref) || trimmedHref.startsWith("//");
  const safeHref = isUnsafe ? "#" : trimmedHref;
  const isExternal =
    safeHref.startsWith("http://") ||
    safeHref.startsWith("https://") ||
    safeHref.startsWith("mailto:") ||
    safeHref.startsWith("#");

  if (isExternal) {
    return <a ref={ref} href={safeHref} {...rest} />;
  }
  return <NextLink ref={ref} href={safeHref} prefetch={false} {...rest} />;
});

export function AppProvider({ children }: { readonly children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("zh");
  const [harness, setHarnessState] = useState<HarnessTarget>("cursor");
  const [colorMode, setColorModeState] = useState<ColorMode>("light");
  const [savedStack, setSavedStack] = useState<string[]>(DEFAULT_STACK);
  const [hasRestoredPreferences, setHasRestoredPreferences] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isStackDrawerOpen, setIsStackDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const storedLocale = window.localStorage.getItem(STORAGE_LOCALE);
      if (isLocale(storedLocale)) {
        setLocaleState(storedLocale);
      }

      const storedHarness = window.localStorage.getItem(STORAGE_HARNESS);
      if (isHarnessTarget(storedHarness)) {
        setHarnessState(storedHarness);
      }

      const storedMode = window.localStorage.getItem(STORAGE_MODE);
      if (storedMode === "light" || storedMode === "dark") {
        setColorModeState(storedMode);
      }

      const storedStack = window.localStorage.getItem(STORAGE_STACK);
      if (storedStack !== null) {
        const parsed: unknown = JSON.parse(storedStack);
        if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
          setSavedStack(parsed);
        }
      }
    } catch {
      return;
    } finally {
      setHasRestoredPreferences(true);
    }
  }, []);

  useEffect(() => {
    if (!hasRestoredPreferences) {
      return;
    }
    document.documentElement.setAttribute(COLOR_MODE_ATTRIBUTE, colorMode);
    document.documentElement.lang = locale === "zh" ? "zh-Hant" : "en";
  }, [colorMode, hasRestoredPreferences, locale]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_LOCALE, next);
    } catch {
      return;
    }
  }, []);

  const setHarness = useCallback((next: HarnessTarget) => {
    setHarnessState(next);
    try {
      window.localStorage.setItem(STORAGE_HARNESS, next);
    } catch {
      return;
    }
  }, []);

  const toggleColorMode = useCallback(() => {
    setColorModeState((prev) => {
      const next: ColorMode = prev === "light" ? "dark" : "light";
      try {
        window.localStorage.setItem(STORAGE_MODE, next);
      } catch {
        return next;
      }
      return next;
    });
  }, []);

  const persistStack = useCallback((next: string[]) => {
    try {
      window.localStorage.setItem(STORAGE_STACK, JSON.stringify(next));
    } catch {
      return;
    }
  }, []);

  const toggleStackItem = useCallback(
    (slug: string) => {
      const exists = savedStack.includes(slug);
      const next = exists
        ? savedStack.filter((item) => item !== slug)
        : [...savedStack, slug];
      setSavedStack(next);
      persistStack(next);
      showToast(
        exists
          ? locale === "zh"
            ? `已從我的 Stack 移除 ${slug}`
            : `Removed ${slug} from My Stack`
          : locale === "zh"
            ? `已加入我的 Stack：${slug}`
            : `Saved ${slug} to My Stack`,
      );
    },
    [locale, persistStack, savedStack, showToast],
  );

  const replaceStack = useCallback(
    (slugs: readonly string[]) => {
      const unique = Array.from(new Set(slugs));
      setSavedStack(unique);
      persistStack(unique);
    },
    [persistStack],
  );

  const clearStack = useCallback(() => {
    setSavedStack([]);
    persistStack([]);
  }, [persistStack]);

  const savedSet = useMemo(() => new Set(savedStack), [savedStack]);
  const isSaved = useCallback((slug: string) => savedSet.has(slug), [savedSet]);

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      setLocale,
      harness,
      setHarness,
      colorMode,
      toggleColorMode,
      savedStack,
      isSaved,
      toggleStackItem,
      replaceStack,
      clearStack,
      isPaletteOpen,
      setIsPaletteOpen,
      isStackDrawerOpen,
      setIsStackDrawerOpen,
      toastMessage,
      showToast,
    }),
    [
      clearStack,
      colorMode,
      harness,
      isPaletteOpen,
      isSaved,
      isStackDrawerOpen,
      locale,
      replaceStack,
      savedStack,
      setHarness,
      setLocale,
      showToast,
      toastMessage,
      toggleColorMode,
      toggleStackItem,
    ],
  );

  return (
    <AppContext.Provider value={value}>
      <Theme theme={themes[defaultThemeSlug]} mode={colorMode}>
        <LinkProvider component={NextLinkAdapter}>{children}</LinkProvider>
      </Theme>
    </AppContext.Provider>
  );
}

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppState must be used inside AppProvider");
  }
  return ctx;
}

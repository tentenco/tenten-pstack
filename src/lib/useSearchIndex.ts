"use client";

import { useEffect, useState } from "react";
import type { SearchIndexItem } from "@/domain/searchIndex";
import { BASE_PATH } from "@/lib/clipboard";

const SEARCH_INDEX_URL = `${BASE_PATH}/search-index.json`;
const NO_ITEMS: readonly SearchIndexItem[] = [];

let sharedRequest: Promise<readonly SearchIndexItem[]> | null = null;

function requestSearchIndex(): Promise<readonly SearchIndexItem[]> {
  sharedRequest ??= fetch(SEARCH_INDEX_URL)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Search index request failed with ${response.status}`);
      }
      return response.json() as Promise<readonly SearchIndexItem[]>;
    })
    .catch((error: unknown) => {
      sharedRequest = null;
      throw error;
    });
  return sharedRequest;
}

export function useSearchIndex(isNeeded: boolean): {
  readonly items: readonly SearchIndexItem[];
  readonly isLoaded: boolean;
} {
  const [items, setItems] = useState<readonly SearchIndexItem[] | null>(null);

  useEffect(() => {
    if (!isNeeded || items !== null) {
      return;
    }
    let isStale = false;
    requestSearchIndex().then(
      (loaded) => {
        if (!isStale) {
          setItems(loaded);
        }
      },
      () => undefined,
    );
    return () => {
      isStale = true;
    };
  }, [isNeeded, items]);

  return { items: items ?? NO_ITEMS, isLoaded: items !== null };
}

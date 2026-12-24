"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronRight, Clock, Search, Trash2, X } from "lucide-react";
import ErrorState from "@/components/ErrorState";
import SkeletonList from "@/components/SkeletonList";
import EmptyState from "@/components/EmptyState";
import ServiceIcon from "@/components/ServiceIcon";
import ROUTES, { RouteUtils } from "@/config/routes";
import { useDebounce } from "@/hooks/useDebounce";
import { useNavigation } from "@/hooks/useNavigate";
import { useSearch } from "@/hooks/useSearch";
import { AppService } from "@/lib/interfaces/services";
import { findServiceBySlug, isServiceAvailable } from "@/lib/appServices";
import { matchServices, resolveSearchItem, type SearchItem } from "@/lib/serviceSearch";
import styles from "@/styles/pages/search.module.css";

const RECENT_SEARCHES_KEY = "onepe_recent_searches";
const MAX_RECENT_SEARCHES = 5;

interface RecentSearch {
  id: number;
  query: string;
}

function readRecentSearches(): RecentSearch[] {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // unreadable storage: start with an empty list
  }
}

interface ServiceRowProps {
  service: AppService;
  onOpen: (service: AppService) => void;
}

function ServiceRow({ service, onOpen }: ServiceRowProps) {
  return (
    <li>
      <button type="button" className={styles.row} onClick={() => onOpen(service)}>
        <span className={styles.rowIcon} aria-hidden="true">
          <ServiceIcon slug={service.slug} size={20} />
        </span>
        <span className={styles.rowLabel}>{service.name}</span>
        {!isServiceAvailable(service.slug) && <span className="text-xs text-on-surface-variant">Soon</span>}
        <ChevronRight size={18} className={styles.rowChevron} aria-hidden="true" />
      </button>
    </li>
  );
}

export default function SearchClient({ suggestedSlugs }: { suggestedSlugs: string[] }) {
  const { navigate } = useNavigation();
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const query = searchQuery.trim();
  const debouncedQuery = useDebounce(query, 300);
  const { data: results, isLoading, isError, isFetching, refetch } =
    useSearch<SearchItem[]>(debouncedQuery);

  useEffect(() => {
    setRecentSearches(readRecentSearches());
    searchInputRef.current?.focus();
  }, []);

  const saveRecentSearches = (searches: RecentSearch[]) => {
    setRecentSearches(searches);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(searches));
  };

  const rememberSearch = (text: string) => {
    if (!text) return;
    const others = recentSearches.filter((s) => s.query.toLowerCase() !== text.toLowerCase());
    saveRecentSearches(
      [{ id: Date.now(), query: text }, ...others].slice(0, MAX_RECENT_SEARCHES),
    );
  };

  const openService = (service: AppService) => {
    rememberSearch(query);
    navigate(RouteUtils.build(ROUTES.SERVICE_ENTITY, { slug: service.slug }));
  };

  // The server's ranking comes first, then the app's own services it didn't return.
  const serverMatches = (query === debouncedQuery ? (results ?? []) : [])
    .map(resolveSearchItem)
    .filter((service): service is AppService => !!service);
  const matches = [...new Set([...serverMatches, ...matchServices(query)])];

  const suggestions = suggestedSlugs
    .map(findServiceBySlug)
    .filter((service): service is AppService => !!service);

  const renderResults = () => {
    if (matches.length > 0) {
      return (
        <ul className={styles.list}>
          {matches.map((service) => (
            <ServiceRow key={service.slug} service={service} onOpen={openService} />
          ))}
        </ul>
      );
    }
    if (isLoading || query !== debouncedQuery) return <SkeletonList count={3} />;
    if (isError) {
      return (
        <ErrorState message="Search isn't working right now." onRetry={() => refetch()} isRetrying={isFetching} />
      );
    }
    return (
      <EmptyState icon={Search} message={<>No services match &ldquo;{query}&rdquo;.</>} />
    );
  };

  return (
    <div className={styles.searchPage}>
      <form
        role="search"
        className={styles.searchHeader}
        onSubmit={(e) => {
          e.preventDefault();
          rememberSearch(query);
          searchInputRef.current?.blur(); // closes the on-screen keyboard
        }}
      >
        <div className={styles.searchInputContainer}>
          <Search className={styles.searchIcon} aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="text"
            enterKeyHint="search"
            aria-label="Search services"
            placeholder="Search services, bills, recharge..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearchQuery("");
                searchInputRef.current?.focus();
              }}
              className={styles.clearButton}
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      <div className={styles.content}>
        {query ? (
          <section aria-live="polite">
            <h2 className={styles.sectionTitle}>Results</h2>
            {renderResults()}
          </section>
        ) : (
          <>
            {recentSearches.length > 0 && (
              <section>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>Recent searches</h2>
                  <button
                    type="button"
                    onClick={() => saveRecentSearches([])}
                    className={styles.clearAllButton}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Clear all
                  </button>
                </div>
                <ul className={styles.list}>
                  {recentSearches.map((search) => (
                    <li key={search.id} className={styles.recentItem}>
                      <button
                        type="button"
                        className={styles.row}
                        onClick={() => setSearchQuery(search.query)}
                      >
                        <Clock size={18} className={styles.rowChevron} aria-hidden="true" />
                        <span className={styles.rowLabel}>{search.query}</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${search.query} from recent searches`}
                        onClick={() =>
                          saveRecentSearches(recentSearches.filter((s) => s.id !== search.id))
                        }
                        className={styles.removeButton}
                      >
                        <X size={18} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <h2 className={styles.sectionTitle}>Suggested services</h2>
              <ul className={styles.list}>
                {suggestions.map((service) => (
                  <ServiceRow key={service.slug} service={service} onOpen={openService} />
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

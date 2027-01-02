"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, BookOpen, GitCompareArrows, Search, Sparkles } from "lucide-react";

export interface InstantSearchItem {
  id: string;
  kind: "product" | "utility" | "compare" | "guide";
  title: string;
  subtitle: string;
  meta: string;
  href: string;
  aliases?: string;
}

interface Props {
  lang: "en" | "zh";
  items: InstantSearchItem[];
}

function scoreItem(item: InstantSearchItem, rawQuery: string, tokens: string[]): number {
  const titleLower = item.title.toLocaleLowerCase();
  const subLower = item.subtitle.toLocaleLowerCase();
  const aliasLower = (item.aliases ?? "").toLocaleLowerCase();
  const metaLower = item.meta.toLocaleLowerCase();
  const haystack = `${titleLower} ${aliasLower} ${metaLower} ${subLower}`;

  for (const token of tokens) {
    if (!haystack.includes(token)) return 0;
  }

  let score = 10;
  const isPrimaryEntity = item.kind === "product" || item.kind === "utility";
  if (titleLower === rawQuery) score += isPrimaryEntity ? 420 : 280;
  else if (titleLower.startsWith(rawQuery)) score += isPrimaryEntity ? 190 : 115;
  else if (titleLower.includes(rawQuery)) score += isPrimaryEntity ? 95 : 65;

  if (aliasLower) {
    const aliasWords = aliasLower.split(/\s+/);
    if (aliasWords.some(w => w === rawQuery)) score += isPrimaryEntity ? 140 : 75;
    else if (aliasWords.some(w => w.startsWith(rawQuery))) score += isPrimaryEntity ? 95 : 55;
    else if (aliasLower.includes(rawQuery)) score += 50;
  }

  for (const token of tokens) {
    if (titleLower.includes(token)) score += 20;
    if (aliasLower.includes(token)) score += 14;
  }

  if (item.kind === "utility") score += 8;
  else if (item.kind === "product") score += 6;

  return score;
}

export default function HomeInstantSearch({ lang, items }: Props) {
  const zh = lang === "zh";
  const router = useRouter();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const trimmed = query.trim().toLocaleLowerCase();

  const matches = useMemo(() => {
    if (!trimmed) return [];
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return [];

    const scored = items
      .map(item => ({ item, score: scoreItem(item, trimmed, tokens) }))
      .filter(entry => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    const productsAndTools = scored.filter(e => e.item.kind === "product" || e.item.kind === "utility");
    const docsAndCompares = scored.filter(e => e.item.kind === "compare" || e.item.kind === "guide");

    const topPrimary = productsAndTools.slice(0, docsAndCompares.length > 0 ? 5 : 6);
    const topSecondary = docsAndCompares.slice(0, Math.max(2, 6 - topPrimary.length));

    return [...topPrimary, ...topSecondary]
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(e => e.item);
  }, [items, trimmed]);

  const showDropdown = open && trimmed.length > 0;
  const totalOptions = matches.length + 1; // +1 for "Search all in directory"

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setOpen(true);
        return;
      }
      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !(event.target instanceof HTMLInputElement) &&
        !(event.target instanceof HTMLTextAreaElement) &&
        !(event.target instanceof HTMLSelectElement) &&
        !(event.target instanceof HTMLElement && event.target.isContentEditable)
      ) {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!showDropdown) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [showDropdown]);

  const directorySearchHref = `/${lang}/tools?q=${encodeURIComponent(query.trim())}`;

  return (
    <div
      ref={containerRef}
      className="discover-search-wrap"
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <form
        className="discover-search"
        action={`/${lang}/tools`}
        role="search"
        onSubmit={event => {
          if (showDropdown && activeIndex >= 0 && activeIndex < matches.length) {
            event.preventDefault();
            setOpen(false);
            router.push(matches[activeIndex].href);
          } else if (showDropdown && activeIndex === matches.length) {
            event.preventDefault();
            setOpen(false);
            router.push(directorySearchHref);
          }
        }}
      >
        <Search size={18} aria-hidden="true" />
        <label className="sr-only" htmlFor="home-search">
          {zh ? "搜索产品或用途" : "Search products or tasks"}
        </label>
        <input
          ref={inputRef}
          id="home-search"
          name="q"
          type="search"
          autoComplete="off"
          value={query}
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls={showDropdown ? listboxId : undefined}
          aria-activedescendant={
            showDropdown && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
          }
          aria-autocomplete="list"
          placeholder={zh ? "搜索产品、在线工具或场景…" : "Search products, instant tools, or tasks…"}
          onFocus={() => setOpen(true)}
          onChange={event => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={event => {
            if (!trimmed) return;
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setOpen(true);
              setActiveIndex(prev => (prev + 1) % totalOptions);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);
              setActiveIndex(prev => (prev <= 0 ? totalOptions - 1 : prev - 1));
            } else if (event.key === "Escape") {
              setOpen(false);
              setActiveIndex(-1);
            }
          }}
        />
        {!query && (
          <kbd className="discover-search__kbd" aria-hidden="true" title={zh ? "按 / 快速搜索" : "Press / to search"}>
            /
          </kbd>
        )}
        <button type="submit" aria-label={zh ? "搜索产品" : "Search products"}>
          <ArrowRight size={18} />
        </button>
      </form>

      {showDropdown && (
        <div id={listboxId} role="listbox" className="discover-search-dropdown" aria-label={zh ? "即时搜索建议" : "Instant search matches"}>
          {matches.length > 0 ? (
            <div className="discover-search-dropdown__list">
              {matches.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <Link
                    key={item.id}
                    id={`${listboxId}-opt-${index}`}
                    role="option"
                    aria-selected={isActive}
                    href={item.href}
                    prefetch={false}
                    className={`discover-search-option${isActive ? " is-active" : ""}`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => setOpen(false)}
                  >
                    <span className={`discover-search-option__icon discover-search-option__icon--${item.kind}`} aria-hidden="true">
                      {item.kind === "utility" ? (
                        <Sparkles size={15} />
                      ) : item.kind === "compare" ? (
                        <GitCompareArrows size={15} />
                      ) : item.kind === "guide" ? (
                        <BookOpen size={15} />
                      ) : (
                        <ArrowUpRight size={15} />
                      )}
                    </span>
                    <span className="discover-search-option__body">
                      <span className="discover-search-option__top">
                        <strong>{item.title}</strong>
                        <span className={`discover-search-badge${item.kind === "utility" ? " is-instant" : ""}`}>
                          {item.meta}
                        </span>
                      </span>
                      <span className="discover-search-option__sub">{item.subtitle}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="discover-search-empty">
              {zh ? "未找到直接匹配项，按回车在产品库全文检索" : "No direct title match — press Enter to search the full directory"}
            </div>
          )}

          <Link
            id={`${listboxId}-opt-${matches.length}`}
            role="option"
            aria-selected={activeIndex === matches.length}
            href={directorySearchHref}
            prefetch={false}
            className={`discover-search-footer${activeIndex === matches.length ? " is-active" : ""}`}
            onMouseEnter={() => setActiveIndex(matches.length)}
            onClick={() => setOpen(false)}
          >
            <span>
              {zh ? `在产品库中查看 “${query.trim()}” 的全部结果` : `Search full directory for “${query.trim()}”`}
            </span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}

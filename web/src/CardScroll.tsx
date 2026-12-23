import { useEffect, useRef, type ReactNode } from "react";

export function CardScroll(props: {
  watch: string;
  resetKey: string;
  hasMore: boolean;
  loading: boolean;
  onNeedMore: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  function sync() {
    const node = ref.current;
    if (!node) return;
    const atBottom = node.scrollHeight - node.scrollTop - node.clientHeight <= 2;
    node.classList.toggle("is-at-bottom", atBottom);
  }

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
  }, [props.resetKey]);

  useEffect(() => {
    sync();
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(() => sync());
    observer.observe(node);
    return () => observer.disconnect();
  }, [props.watch]);

  useEffect(() => {
    const root = ref.current;
    const mark = sentinel.current;
    if (!root || !mark) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && props.hasMore && !props.loading) {
          props.onNeedMore();
        }
      },
      { root, rootMargin: "240px 0px", threshold: 0 },
    );
    observer.observe(mark);
    return () => observer.disconnect();
  }, [props.hasMore, props.loading, props.onNeedMore, props.watch]);

  return (
    <div ref={ref} className="card-scroll" onScroll={sync}>
      {props.children}
      <div ref={sentinel} className="card-scroll__sentinel" aria-hidden="true" />
    </div>
  );
}

import { useEffect, useRef, type ReactNode } from "react";

export function CardScroll(props: { watch: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  function sync() {
    const node = ref.current;
    if (!node) return;
    const atBottom = node.scrollHeight - node.scrollTop - node.clientHeight <= 2;
    node.classList.toggle("is-at-bottom", atBottom);
  }

  useEffect(() => {
    sync();
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(() => sync());
    observer.observe(node);
    return () => observer.disconnect();
  }, [props.watch]);

  return (
    <div ref={ref} className="card-scroll" onScroll={sync}>
      {props.children}
    </div>
  );
}

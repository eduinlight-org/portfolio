import { useEffect } from "react";

const STAGGER_MS = 70;
const MAX_STAGGER_STEPS = 6;

export function useReveal(key: string) {
	useEffect(() => {
		if (!key || !("IntersectionObserver" in window)) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const nodes = Array.from(
			document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])"),
		);
		const fold = window.innerHeight;
		const pending = nodes.filter((node) => {
			if (node.getBoundingClientRect().top < fold) {
				node.dataset.in = "";
				return false;
			}
			return true;
		});

		document.documentElement.dataset.motion = "on";

		const observer = new IntersectionObserver(
			(entries) => {
				let step = 0;
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					const node = entry.target as HTMLElement;
					node.style.setProperty(
						"--reveal-delay",
						`${Math.min(step, MAX_STAGGER_STEPS) * STAGGER_MS}ms`,
					);
					node.dataset.in = "";
					observer.unobserve(node);
					step += 1;
				}
			},
			{ rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
		);

		for (const node of pending) observer.observe(node);

		return () => observer.disconnect();
	}, [key]);
}

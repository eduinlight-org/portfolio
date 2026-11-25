import { useEffect, useState } from "react";

export function useActiveSection(ids: readonly string[]) {
	const [active, setActive] = useState<string>();

	useEffect(() => {
		if (!("IntersectionObserver" in window)) return;

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) setActive(entry.target.id);
				}
			},
			{ rootMargin: "-45% 0px -50% 0px" },
		);

		for (const id of ids) {
			const node = document.getElementById(id);
			if (node) observer.observe(node);
		}

		return () => observer.disconnect();
	}, [ids]);

	return active;
}

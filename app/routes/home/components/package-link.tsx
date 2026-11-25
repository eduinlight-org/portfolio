import type { NpmPackage } from "~/content/types";

type PackageLinkProps = {
	pkg: NpmPackage;
};

export function PackageLink({ pkg }: PackageLinkProps) {
	return (
		<a
			href={pkg.url}
			target="_blank"
			data-reveal
			rel="noopener"
			className="group grid grid-cols-[minmax(0,1fr)_max-content] gap-x-4 border-rule border-b py-[18px] text-ink"
		>
			<span className="wrap-anywhere font-display font-semibold text-[20px] leading-6 tracking-[0.02em] transition duration-300 group-hover:translate-x-2 group-hover:text-steel-700">
				{pkg.name}
			</span>
			<span className="whitespace-nowrap pt-1 font-display font-semibold text-[11px] text-steel-700 uppercase tracking-[0.16em]">
				v{pkg.version}
			</span>
			<span className="col-span-full mt-1 text-[15px] text-ash-700 leading-[22px]">
				{pkg.desc}
			</span>
		</a>
	);
}

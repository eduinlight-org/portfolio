import { PageSection } from "~/components/common/page-section";
import { SectionHeader } from "~/components/common/section-header";
import type { ProfileContent } from "~/content/types";
import { PackageLink } from "./package-link";
import { RepoLink } from "./repo-link";

type OpenSourceProps = {
	openSource: ProfileContent["openSource"];
};

const blockLabelClass =
	"m-0 mb-4 font-display font-semibold text-[12px] text-ash-600 uppercase tracking-[0.14em]";

const moreLinkClass =
	"mt-6 mb-0 font-display font-semibold text-[13px] uppercase tracking-[0.12em]";

export function OpenSource({ openSource }: OpenSourceProps) {
	return (
		<PageSection id="code">
			<SectionHeader heading={openSource.heading} />

			<h3 className={blockLabelClass}>{openSource.reposLabel}</h3>
			<div className="grid grid-cols-1 gap-x-[clamp(32px,5vw,72px)] md:grid-cols-2">
				{openSource.repos.map((repo) => (
					<RepoLink key={repo.name} repo={repo} />
				))}
			</div>
			<p className={moreLinkClass}>
				<a href={openSource.allReposUrl} target="_blank" rel="noopener">
					{openSource.allReposLabel}
				</a>
			</p>

			<h3 className={`${blockLabelClass} mt-12`}>{openSource.packagesLabel}</h3>
			<div className="grid grid-cols-1 gap-x-[clamp(32px,5vw,72px)] md:grid-cols-2">
				{openSource.packages.map((pkg) => (
					<PackageLink key={pkg.name} pkg={pkg} />
				))}
			</div>
			<p className={moreLinkClass}>
				<a href={openSource.allPackagesUrl} target="_blank" rel="noopener">
					{openSource.allPackagesLabel}
				</a>
			</p>
		</PageSection>
	);
}

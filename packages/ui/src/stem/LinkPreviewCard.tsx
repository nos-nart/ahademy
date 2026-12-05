import { type LinkPreviewMetadata, validatePublicLinkPreviewUrl } from "@ahademy/domain"
import { ExternalLink, Globe } from "lucide-react"
import { useState } from "react"
import { cn } from "../lib/utils"

function formatLinkPreviewDisplayUrl(validatedUrl: string, hostname: string): string {
	if (!URL.canParse(validatedUrl)) {
		return hostname
	}
	const parsed = new URL(validatedUrl)
	const cleanPath = parsed.pathname.replace(/\/+$/, "")
	return cleanPath.length > 0 ? `${hostname}${cleanPath}` : hostname
}

export function LinkPreviewCard({
	metadata,
	className
}: {
	readonly metadata: LinkPreviewMetadata
	readonly className?: string | undefined
}) {
	const [failedFaviconUrl, setFailedFaviconUrl] = useState<string | null>(null)
	const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null)

	const validated = validatePublicLinkPreviewUrl(metadata.url)
	if (!validated.ok) {
		return null
	}

	const imageCheck =
		metadata.imageUrl !== undefined ? validatePublicLinkPreviewUrl(metadata.imageUrl) : null
	const safeImageUrl = imageCheck?.ok === true ? imageCheck.url : undefined

	const faviconCheck =
		metadata.faviconUrl !== undefined ? validatePublicLinkPreviewUrl(metadata.faviconUrl) : null
	const safeFaviconUrl = faviconCheck?.ok === true ? faviconCheck.url : undefined
	const showFavicon = safeFaviconUrl !== undefined && failedFaviconUrl !== safeFaviconUrl
	const showImage = safeImageUrl !== undefined && failedImageUrl !== safeImageUrl

	const trimmedTitle = metadata.title.trim()
	const displayTitle = trimmedTitle.length > 0 ? trimmedTitle : validated.hostname

	const trimmedDescription = metadata.description?.trim()
	const displayDescription =
		trimmedDescription !== undefined && trimmedDescription.length > 0
			? trimmedDescription
			: undefined

	const trimmedSiteName = metadata.siteName?.trim()
	const normalizedHost = validated.hostname.toLowerCase().replace(/^www\./, "")
	const normalizedSite = trimmedSiteName?.toLowerCase().replace(/^www\./, "")
	const hasDistinctSiteName =
		trimmedSiteName !== undefined &&
		trimmedSiteName.length > 0 &&
		normalizedSite !== normalizedHost &&
		trimmedSiteName.toLowerCase() !== validated.hostname.toLowerCase()

	const displayUrl = formatLinkPreviewDisplayUrl(validated.url, validated.hostname)

	return (
		<a
			href={validated.url}
			target="_blank"
			rel="noopener noreferrer"
			data-slot="link-preview-card"
			className={cn(
				"my-3 flex min-w-0 items-stretch overflow-hidden rounded border border-border bg-card text-left no-underline transition-colors hover:border-primary-border/65 hover:bg-muted/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				className
			)}
		>
			<div className="flex min-w-0 flex-1 flex-col justify-between gap-2 px-3.5 py-3">
				<div className="space-y-1">
					<div className="line-clamp-1 text-sm font-semibold leading-snug text-foreground">
						{displayTitle}
					</div>
					{displayDescription !== undefined && (
						<p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
							{displayDescription}
						</p>
					)}
				</div>
				<div className="flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground">
					{showFavicon ? (
						<img
							src={safeFaviconUrl}
							alt=""
							width={14}
							height={14}
							loading="lazy"
							referrerPolicy="no-referrer"
							className="size-3.5 shrink-0 rounded-sm object-contain"
							onError={() => {
								setFailedFaviconUrl(safeFaviconUrl)
							}}
						/>
					) : (
						<Globe className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
					)}
					{hasDistinctSiteName && (
						<>
							<span className="shrink-0 truncate font-medium text-foreground/80">
								{trimmedSiteName}
							</span>
							<span aria-hidden="true">·</span>
						</>
					)}
					<span className="truncate font-mono text-[11px] text-muted-foreground">{displayUrl}</span>
					<ExternalLink
						className="ml-auto size-3 shrink-0 text-muted-foreground/70"
						aria-hidden="true"
					/>
				</div>
			</div>
			{showImage && (
				<div className="hidden w-36 shrink-0 border-l border-border/60 bg-muted/25 sm:block md:w-44">
					<img
						src={safeImageUrl}
						alt=""
						loading="lazy"
						decoding="async"
						referrerPolicy="no-referrer"
						className="h-full w-full object-cover"
						onError={() => {
							setFailedImageUrl(safeImageUrl)
						}}
					/>
				</div>
			)}
		</a>
	)
}

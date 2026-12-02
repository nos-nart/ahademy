import { Select } from "@ahademy/ui"
import type { ComponentProps } from "react"

interface SelectOptionItem {
	readonly value: string
	readonly label: string
}

interface SelectOptionsPortalProps {
	readonly options: ReadonlyArray<SelectOptionItem>
	readonly container?: ComponentProps<typeof Select.Portal>["container"] | undefined
}

/** Shared Select portal/positioner/popup/list wrapper for standard labeled options. */
export function SelectOptionsPortal({
	options,
	container
}: SelectOptionsPortalProps) {
	return (
		<Select.Portal container={container}>
			<Select.Positioner>
				<Select.Popup>
					<Select.List>
						{options.map((option) => (
							<Select.Item key={option.value} value={option.value}>
								<Select.ItemText>{option.label}</Select.ItemText>
								<Select.ItemIndicator>✓</Select.ItemIndicator>
							</Select.Item>
						))}
					</Select.List>
				</Select.Popup>
			</Select.Positioner>
		</Select.Portal>
	)
}

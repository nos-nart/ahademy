import * as React from "react";
import { X } from "lucide-react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../lib/utils";

export const tagsInputVariants = tv({
	base: "flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded border-2 border-border bg-background px-3 py-2 text-sm text-foreground elevate transition-[color,background-color,border-color,box-shadow] duration-150 ease-out focus-within:border-primary-border focus-within:elevate-primary disabled:cursor-not-allowed disabled:opacity-50",
	variants: {
		size: {
			sm: "min-h-8 text-xs py-1 px-2 gap-1",
			md: "min-h-10 text-sm py-2 px-3 gap-1.5",
			lg: "min-h-12 text-base py-2.5 px-4 gap-2",
		},
	},
	defaultVariants: {
		size: "md",
	},
});

export const tagVariants = tv({
	base: "inline-flex items-center gap-1 rounded border border-border bg-muted/60 px-2 py-0.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted",
	variants: {
		variant: {
			default: "border-border bg-muted/60 text-foreground",
			primary: "border-primary-border bg-primary/10 text-foreground",
			muted: "border-border/60 bg-muted text-muted-foreground",
		},
	},
	defaultVariants: {
		variant: "default",
	},
});

export interface TagProps
	extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof tagVariants> {
	onRemove?: (() => void) | undefined;
	disabled?: boolean | undefined;
}

export const Tag = React.forwardRef<HTMLSpanElement, TagProps>(
	({ className, variant, children, onRemove, disabled, ...props }, ref) => {
		return (
			<span ref={ref} className={cn(tagVariants({ variant }), className)} {...props}>
				<span>{children}</span>
				{onRemove && (
					<button
						type="button"
						tabIndex={-1}
						disabled={disabled}
						onClick={(e) => {
							e.stopPropagation();
							onRemove();
						}}
						aria-label="Remove tag"
						className="inline-flex size-3.5 items-center justify-center rounded-xs text-muted-foreground hover:bg-destructive/20 hover:text-destructive focus:outline-none disabled:pointer-events-none"
					>
						<X className="size-3" />
					</button>
				)}
			</span>
		);
	},
);

Tag.displayName = "Tag";

export interface TagsInputProps
	extends
		Omit<React.HTMLAttributes<HTMLDivElement>, "onChange">,
		VariantProps<typeof tagsInputVariants> {
	value?: string[];
	defaultValue?: string[];
	onChange?: (tags: string[]) => void;
	placeholder?: string;
	maxTags?: number;
	allowDuplicates?: boolean;
	delimiters?: string[];
	disabled?: boolean;
	readOnly?: boolean;
	inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
}

export const TagsInput = React.forwardRef<HTMLDivElement, TagsInputProps>(
	(
		{
			className,
			size,
			value: controlledValue,
			defaultValue = [],
			onChange,
			placeholder = "Add tag...",
			maxTags,
			allowDuplicates = false,
			delimiters = ["Enter", ","],
			disabled = false,
			readOnly = false,
			inputProps,
			...props
		},
		ref,
	) => {
		const [uncontrolledValue, setUncontrolledValue] = React.useState<string[]>(defaultValue);
		const [inputValue, setInputValue] = React.useState("");
		const inputRef = React.useRef<HTMLInputElement>(null);

		const isControlled = controlledValue !== undefined;
		const tags = isControlled ? controlledValue : uncontrolledValue;

		const updateTags = (nextTags: string[]) => {
			if (disabled || readOnly) return;
			if (!isControlled) {
				setUncontrolledValue(nextTags);
			}
			onChange?.(nextTags);
		};

		const addTag = (tagToAdd: string) => {
			const trimmed = tagToAdd.trim();
			if (!trimmed) return;
			if (maxTags && tags.length >= maxTags) return;
			if (!allowDuplicates && tags.includes(trimmed)) return;

			updateTags([...tags, trimmed]);
			setInputValue("");
		};

		const removeTag = (index: number) => {
			if (disabled || readOnly) return;
			updateTags(tags.filter((_, i) => i !== index));
		};

		const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
			if (disabled || readOnly) return;

			if (delimiters.includes(e.key)) {
				e.preventDefault();
				addTag(inputValue);
			} else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
				e.preventDefault();
				removeTag(tags.length - 1);
			}
		};

		const handleContainerClick = () => {
			inputRef.current?.focus();
		};

		const tagCounts = new Map<string, number>();
		const tagElements = tags.map((tag, index) => {
			const seenCount = tagCounts.get(tag) ?? 0;
			tagCounts.set(tag, seenCount + 1);
			const tagKey = seenCount === 0 ? tag : `${tag}#${seenCount}`;
			return (
				<Tag
					key={tagKey}
					disabled={disabled || readOnly}
					onRemove={readOnly || disabled ? undefined : () => removeTag(index)}
				>
					{tag}
				</Tag>
			);
		});

		return (
			<div
				ref={ref}
				onClick={handleContainerClick}
				className={cn(tagsInputVariants({ size }), className)}
				{...props}
			>
				{tagElements}
				{(!maxTags || tags.length < maxTags) && !readOnly && (
					<input
						ref={inputRef}
						type="text"
						value={inputValue}
						disabled={disabled}
						onChange={(e) => setInputValue(e.target.value)}
						onKeyDown={handleKeyDown}
						onBlur={() => {
							if (inputValue.trim()) {
								addTag(inputValue);
							}
						}}
						placeholder={tags.length === 0 ? placeholder : ""}
						className="flex-1 min-w-[80px] bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed text-inherit"
						{...inputProps}
					/>
				)}
			</div>
		);
	},
);

TagsInput.displayName = "TagsInput";

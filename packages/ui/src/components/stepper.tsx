"use client";

import * as React from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "../lib/utils";

export type StepperOrientation = "horizontal" | "vertical";
export type StepState = "active" | "completed" | "inactive" | "loading";

export interface StepIndicators {
	active?: React.ReactNode | undefined;
	completed?: React.ReactNode | undefined;
	inactive?: React.ReactNode | undefined;
	loading?: React.ReactNode | undefined;
}

export interface StepperContextValue {
	activeStep: number;
	setActiveStep: (step: number) => void;
	orientation: StepperOrientation;
	registerTrigger: (node: HTMLButtonElement | null) => void;
	unregisterTrigger: (node: HTMLButtonElement | null) => void;
	triggerNodes: HTMLButtonElement[];
	focusNext: (currentIdx: number) => void;
	focusPrev: (currentIdx: number) => void;
	focusFirst: () => void;
	focusLast: () => void;
	indicators?: StepIndicators | undefined;
}

export interface StepItemContextValue {
	step: number;
	state: StepState;
	isDisabled: boolean;
	isLoading: boolean;
}

const StepperContext = React.createContext<StepperContextValue | undefined>(undefined);
const StepItemContext = React.createContext<StepItemContextValue | undefined>(undefined);

export function useStepper() {
	const ctx = React.useContext(StepperContext);
	if (!ctx) throw new Error("useStepper must be used within a Stepper");
	return ctx;
}

export function useStepItem() {
	const ctx = React.useContext(StepItemContext);
	if (!ctx) throw new Error("useStepItem must be used within a StepperItem");
	return ctx;
}

export interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
	defaultValue?: number;
	value?: number;
	onValueChange?: (value: number) => void;
	orientation?: StepperOrientation;
	indicators?: StepIndicators;
}

const StepperRoot = React.forwardRef<HTMLDivElement, StepperProps>(
	(
		{
			defaultValue = 1,
			value,
			onValueChange,
			orientation = "horizontal",
			className,
			children,
			indicators,
			...props
		},
		ref,
	) => {
		const [activeStep, setActiveStepState] = React.useState(defaultValue);
		const [triggerNodes, setTriggerNodes] = React.useState<HTMLButtonElement[]>([]);

		const registerTrigger = React.useCallback((node: HTMLButtonElement | null) => {
			setTriggerNodes((prev) => {
				if (node === null) {
					const connected = prev.filter((n) => n.isConnected);
					return connected.length === prev.length ? prev : connected;
				}
				const connected = prev.filter((n) => n.isConnected);
				if (!connected.includes(node)) {
					return [...connected, node];
				}
				return connected.length === prev.length ? prev : connected;
			});
		}, []);

		const unregisterTrigger = React.useCallback((node: HTMLButtonElement | null) => {
			setTriggerNodes((prev) => {
				const next = prev.filter((n) => n !== node && n.isConnected);
				return next.length === prev.length ? prev : next;
			});
		}, []);

		const handleSetActiveStep = React.useCallback(
			(step: number) => {
				if (value === undefined) {
					setActiveStepState(step);
				}
				onValueChange?.(step);
			},
			[value, onValueChange],
		);

		const currentStep = value ?? activeStep;

		const contextValue = React.useMemo<StepperContextValue>(() => {
			const focusTrigger = (idx: number) => {
				if (triggerNodes[idx]) triggerNodes[idx].focus();
			};

			return {
				activeStep: currentStep,
				setActiveStep: handleSetActiveStep,
				orientation,
				registerTrigger,
				unregisterTrigger,
				triggerNodes,
				focusNext: (currentIdx: number) => {
					if (triggerNodes.length > 0) focusTrigger((currentIdx + 1) % triggerNodes.length);
				},
				focusPrev: (currentIdx: number) => {
					if (triggerNodes.length > 0)
						focusTrigger((currentIdx - 1 + triggerNodes.length) % triggerNodes.length);
				},
				focusFirst: () => {
					if (triggerNodes.length > 0) focusTrigger(0);
				},
				focusLast: () => {
					if (triggerNodes.length > 0) focusTrigger(triggerNodes.length - 1);
				},
				indicators,
			};
		}, [
			currentStep,
			handleSetActiveStep,
			orientation,
			registerTrigger,
			unregisterTrigger,
			triggerNodes,
			indicators,
		]);

		return (
			<StepperContext.Provider value={contextValue}>
				<div
					ref={ref}
					role="tablist"
					aria-orientation={orientation}
					data-slot="stepper"
					data-orientation={orientation}
					className={cn("w-full space-y-4", className)}
					{...props}
				>
					{children}
				</div>
			</StepperContext.Provider>
		);
	},
);

StepperRoot.displayName = "Stepper";

export interface StepperNavProps extends React.HTMLAttributes<HTMLElement> {}

const StepperNav = React.forwardRef<HTMLElement, StepperNavProps>(
	({ children, className, ...props }, ref) => {
		const { activeStep, orientation } = useStepper();

		return (
			<nav
				ref={ref}
				data-slot="stepper-nav"
				data-state={activeStep}
				data-orientation={orientation}
				className={cn(
					"group/stepper-nav flex gap-2",
					orientation === "horizontal" ? "w-full flex-row items-center" : "flex-col",
					className,
				)}
				{...props}
			>
				{children}
			</nav>
		);
	},
);
StepperNav.displayName = "StepperNav";

export interface StepperItemProps extends React.HTMLAttributes<HTMLDivElement> {
	step: number;
	completed?: boolean;
	disabled?: boolean;
	loading?: boolean;
}

const StepperItem = React.forwardRef<HTMLDivElement, StepperItemProps>(
	(
		{ step, completed = false, disabled = false, loading = false, className, children, ...props },
		ref,
	) => {
		const { activeStep, orientation } = useStepper();

		const state: StepState =
			completed || step < activeStep
				? "completed"
				: activeStep === step
					? loading
						? "loading"
						: "active"
					: "inactive";

		const isLoading = loading && step === activeStep;

		const itemContextValue = React.useMemo<StepItemContextValue>(
			() => ({ step, state, isDisabled: disabled, isLoading }),
			[step, state, disabled, isLoading],
		);

		return (
			<StepItemContext.Provider value={itemContextValue}>
				<div
					ref={ref}
					data-slot="stepper-item"
					data-state={state}
					data-orientation={orientation}
					className={cn(
						"group/step flex items-center gap-2",
						orientation === "horizontal"
							? "not-last:flex-1 flex-row"
							: "flex-col items-start not-last:pb-6",
						className,
					)}
					{...(isLoading ? { "data-loading": "true" } : {})}
					{...props}
				>
					{children}
				</div>
			</StepItemContext.Provider>
		);
	},
);
StepperItem.displayName = "StepperItem";

export interface StepperTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	asChild?: boolean;
}

const StepperTrigger = React.forwardRef<HTMLButtonElement, StepperTriggerProps>(
	({ className, children, tabIndex, onClick, onKeyDown, ...props }, ref) => {
		const { state, isLoading, step, isDisabled } = useStepItem();
		const {
			setActiveStep,
			activeStep,
			registerTrigger,
			unregisterTrigger,
			triggerNodes,
			focusNext,
			focusPrev,
			focusFirst,
			focusLast,
		} = useStepper();

		const isSelected = activeStep === step;
		const id = `stepper-tab-${step}`;
		const panelId = `stepper-panel-${step}`;

		const btnRef = React.useRef<HTMLButtonElement | null>(null);

		const handleButtonRef = React.useCallback(
			(node: HTMLButtonElement | null) => {
				btnRef.current = node;
				if (ref === null) {
					return;
				}
				if ("current" in ref) {
					ref.current = node;
				} else {
					ref(node);
				}
			},
			[ref],
		);

		React.useEffect(() => {
			const node = btnRef.current;
			if (node) {
				registerTrigger(node);
			}
			return () => {
				unregisterTrigger(node);
			};
		}, [registerTrigger, unregisterTrigger]);

		const myIdx = React.useMemo(
			() => triggerNodes.findIndex((n) => n === btnRef.current),
			[triggerNodes],
		);

		const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
			onKeyDown?.(e);
			if (e.defaultPrevented) return;

			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					e.preventDefault();
					if (myIdx !== -1 && focusNext) focusNext(myIdx);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					e.preventDefault();
					if (myIdx !== -1 && focusPrev) focusPrev(myIdx);
					break;
				case "Home":
					e.preventDefault();
					focusFirst?.();
					break;
				case "End":
					e.preventDefault();
					focusLast?.();
					break;
				case "Enter":
				case " ":
					e.preventDefault();
					if (!isDisabled) setActiveStep(step);
					break;
			}
		};

		return (
			<button
				ref={handleButtonRef}
				type="button"
				role="tab"
				id={id}
				aria-selected={isSelected}
				aria-controls={panelId}
				tabIndex={tabIndex !== undefined ? tabIndex : isSelected ? 0 : -1}
				data-slot="stepper-trigger"
				data-state={state}
				data-loading={isLoading ? "true" : undefined}
				disabled={isDisabled}
				onClick={(e) => {
					onClick?.(e);
					if (!e.defaultPrevented && !isDisabled) {
						setActiveStep(step);
					}
				}}
				onKeyDown={handleKeyDown}
				className={cn(
					"inline-flex cursor-pointer items-center gap-3 rounded text-left transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-out outline-none",
					"focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
					"disabled:cursor-not-allowed disabled:opacity-50",
					className,
				)}
				{...props}
			>
				{children}
			</button>
		);
	},
);
StepperTrigger.displayName = "StepperTrigger";

export interface StepperIndicatorProps extends React.HTMLAttributes<HTMLDivElement> {}

const StepperIndicator = React.forwardRef<HTMLDivElement, StepperIndicatorProps>(
	({ children, className, ...props }, ref) => {
		const { state, isLoading, step } = useStepItem();
		const { indicators } = useStepper();

		let renderedContent = children ?? step;

		if (isLoading) {
			renderedContent = indicators?.loading ?? (
				<Loader2 className="size-3.5 animate-spin text-primary" />
			);
		} else if (state === "completed") {
			renderedContent = indicators?.completed ?? <Check className="size-4 stroke-[3]" />;
		} else if (state === "active") {
			renderedContent = indicators?.active ?? step;
		} else if (state === "inactive") {
			renderedContent = indicators?.inactive ?? step;
		}

		return (
			<div
				ref={ref}
				data-slot="stepper-indicator"
				data-state={state}
				className={cn(
					"relative flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-out",
					"border-border bg-card text-muted-foreground elevate",
					"data-[state=active]:border-primary-border data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:elevate-primary",
					"data-[state=completed]:border-primary-border data-[state=completed]:bg-primary data-[state=completed]:text-primary-foreground data-[state=completed]:elevate-primary",
					"data-[state=loading]:border-primary-border data-[state=loading]:bg-card data-[state=loading]:text-primary",
					className,
				)}
				{...props}
			>
				{renderedContent}
			</div>
		);
	},
);
StepperIndicator.displayName = "StepperIndicator";

export interface StepperSeparatorProps extends React.HTMLAttributes<HTMLDivElement> {}

const StepperSeparator = React.forwardRef<HTMLDivElement, StepperSeparatorProps>(
	({ className, ...props }, ref) => {
		const { state } = useStepItem();
		const { orientation } = useStepper();

		return (
			<div
				ref={ref}
				data-slot="stepper-separator"
				data-state={state}
				className={cn(
					"bg-border transition-colors duration-200",
					orientation === "horizontal"
						? "h-0.5 flex-1 min-w-8 group-data-[state=completed]/step:bg-primary-border"
						: "w-0.5 h-8 ml-3.5 group-data-[state=completed]/step:bg-primary-border",
					className,
				)}
				{...props}
			/>
		);
	},
);
StepperSeparator.displayName = "StepperSeparator";

export interface StepperTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

const StepperTitle = React.forwardRef<HTMLHeadingElement, StepperTitleProps>(
	({ children, className, ...props }, ref) => {
		const { state } = useStepItem();

		return (
			<h4
				ref={ref}
				data-slot="stepper-title"
				data-state={state}
				className={cn(
					"text-sm font-semibold tracking-tight text-foreground transition-colors",
					"group-data-[state=active]/step:text-foreground group-data-[state=completed]/step:text-foreground",
					"group-data-[state=inactive]/step:text-muted-foreground",
					className,
				)}
				{...props}
			>
				{children}
			</h4>
		);
	},
);
StepperTitle.displayName = "StepperTitle";

export interface StepperDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

const StepperDescription = React.forwardRef<HTMLParagraphElement, StepperDescriptionProps>(
	({ children, className, ...props }, ref) => {
		const { state } = useStepItem();

		return (
			<p
				ref={ref}
				data-slot="stepper-description"
				data-state={state}
				className={cn("text-xs text-muted-foreground", className)}
				{...props}
			>
				{children}
			</p>
		);
	},
);
StepperDescription.displayName = "StepperDescription";

export interface StepperPanelProps extends React.HTMLAttributes<HTMLDivElement> {}

const StepperPanel = React.forwardRef<HTMLDivElement, StepperPanelProps>(
	({ children, className, ...props }, ref) => {
		const { activeStep } = useStepper();

		return (
			<div
				ref={ref}
				data-slot="stepper-panel"
				data-state={activeStep}
				className={cn("w-full pt-2", className)}
				{...props}
			>
				{children}
			</div>
		);
	},
);
StepperPanel.displayName = "StepperPanel";

export interface StepperContentProps extends React.HTMLAttributes<HTMLDivElement> {
	value: number;
	forceMount?: boolean;
}

const StepperContent = React.forwardRef<HTMLDivElement, StepperContentProps>(
	({ value, forceMount, children, className, ...props }, ref) => {
		const { activeStep } = useStepper();
		const isActive = value === activeStep;

		if (!forceMount && !isActive) {
			return null;
		}

		return (
			<div
				ref={ref}
				role="tabpanel"
				id={`stepper-panel-${value}`}
				aria-labelledby={`stepper-tab-${value}`}
				data-slot="stepper-content"
				data-state={isActive ? "active" : "inactive"}
				hidden={!isActive && forceMount}
				className={cn("w-full", !isActive && forceMount && "hidden", className)}
				{...props}
			>
				{children}
			</div>
		);
	},
);
StepperContent.displayName = "StepperContent";

export const Stepper = Object.assign(StepperRoot, {
	Nav: StepperNav,
	Item: StepperItem,
	Trigger: StepperTrigger,
	Indicator: StepperIndicator,
	Separator: StepperSeparator,
	Title: StepperTitle,
	Description: StepperDescription,
	Panel: StepperPanel,
	Content: StepperContent,
});

export {
	StepperNav,
	StepperItem,
	StepperTrigger,
	StepperIndicator,
	StepperSeparator,
	StepperTitle,
	StepperDescription,
	StepperPanel,
	StepperContent,
};

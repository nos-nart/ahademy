import {
	createContext,
	forwardRef,
	type AnchorHTMLAttributes,
	type ForwardRefExoticComponent,
	type ReactNode,
	type RefAttributes,
	useContext,
} from "react";

type LinkComponentProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
	/**
	 * Navigation target URL.
	 */
	href?: string | undefined;
	/**
	 * @deprecated Use `href` instead. The `to` prop is supported for backward compatibility
	 * with router links (e.g. React Router).
	 */
	to?: string | undefined;
};

const DefaultLinkComponent = forwardRef<HTMLAnchorElement, LinkComponentProps>(
	function DefaultAnchor({ to, href, ...rest }, ref) {
		return <a ref={ref} href={href ?? to ?? undefined} {...rest} />;
	},
);

type ForwardLinkComponent = ForwardRefExoticComponent<
	LinkComponentProps & RefAttributes<HTMLAnchorElement>
>;

const LinkComponentContext = createContext<ForwardLinkComponent>(DefaultLinkComponent);

export function useLinkComponent() {
	return useContext(LinkComponentContext);
}

/**
 * Provides a custom link component for all nos-ui Link/LinkButton instances in the tree.
 *
 * Use this to integrate framework-specific routing (Next.js, React Router, Remix, Astro, etc.)
 * while keeping nos-ui components framework-agnostic.
 *
 * @example Next.js integration
 * ```tsx
 * import NextLink from "next/link";
 * import { LinkProvider } from "@nosnart/react";
 *
 * const AppLink = forwardRef<HTMLAnchorElement, LinkComponentProps>(
 *   (props, ref) => <NextLink ref={ref} {...props} />,
 * );
 *
 * export function App() {
 *   return (
 *     <LinkProvider component={AppLink}>
 *       <RootLayout />
 *     </LinkProvider>
 *   );
 * }
 * ```
 *
 * @example React Router integration
 * ```tsx
 * import { Link as ReactRouterLink } from "react-router-dom";
 * import { LinkProvider } from "@nosnart/react";
 *
 * const AppLink = forwardRef<HTMLAnchorElement, LinkComponentProps>(
 *   ({ href, ...rest }, ref) => <ReactRouterLink ref={ref} to={href ?? ""} {...rest} />,
 * );
 *
 * export function App() {
 *   return (
 *     <LinkProvider component={AppLink}>
 *       <RouterProvider router={router} />
 *     </LinkProvider>
 *   );
 * }
 * ```
 */
export function LinkProvider({
	component,
	children,
}: {
	component?: ForwardLinkComponent;
	children: ReactNode;
}) {
	return (
		<LinkComponentContext.Provider value={component ?? DefaultLinkComponent}>
			{children}
		</LinkComponentContext.Provider>
	);
}

export type { LinkComponentProps, ForwardLinkComponent };

import { isRedactRuntimeActive } from "@ahademy/config/redact"
import { createChange, css, definePrimitive } from "@ui-sdk/core"
import { checkServer } from "@ui-sdk/core/testing"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vite-plus/test"
import {
	useUiSdkPart,
	useUiSdkPrimitive
} from "../src/components/ui-sdk-primitive"

const serverTogglePrimitive = definePrimitive({
	name: "server-toggle",
	options: {
		defaultOpen: "boolean"
	},
	state: (options: { defaultOpen?: boolean }) => ({
		open: options.defaultOpen ?? false
	}),
	api: (context) => {
		const change = createChange(context)
		return {
			toggle: () =>
				change("open", !context.store.get().open, { reason: "trigger-press" })
		}
	},
	slots: (slot) => ({
		root: slot({
			attrs: (state) => ({
				class: "srv-root",
				style: css({
					"--srv-open": state.open ? "1" : "0",
					paddingLeft: "8px"
				})
			})
		}),
		trigger: slot({
			role: "button",
			focus: "native",
			attrs: (state) => ({
				type: "button",
				"aria-expanded": String(state.open),
				tabindex: "0"
			}),
			press: ({ api }) => api.toggle()
		})
	})
})

function ServerTogglePreview(props: { defaultOpen?: boolean }) {
	const handle = useUiSdkPrimitive(serverTogglePrimitive, props)
	const rootPart = useUiSdkPart(handle, "root", {})
	const triggerPart = useUiSdkPart(handle, "trigger", {})
	return (
		<div {...rootPart.props}>
			<button {...triggerPart.props}>Toggle</button>
		</div>
	)
}

describe("ui-sdk-primitive SSR in node environment", () => {
	it("runs in node environment with strict mode and @tanstack/redact active", () => {
		expect(typeof window).toBe("undefined")
		expect(globalThis.__UI_SDK_STRICT__).toBe(true)
		expect(isRedactRuntimeActive(React)).toBe(true)
	})

	it("passes @ui-sdk/core/testing checkServer and renders static markup cleanly", () => {
		checkServer(
			serverTogglePrimitive,
			{ defaultOpen: true },
			`<root><trigger>Toggle</trigger></root>`
		)

		const html = renderToStaticMarkup(<ServerTogglePreview defaultOpen />)
		expect(html).toContain('data-slot="server-toggle"')
		expect(html).toContain('class="srv-root"')
		expect(html).toContain("--srv-open:1")
		expect(html).toContain("padding-left:8px")
		expect(html).toContain('aria-expanded="true"')
		expect(html).toContain('tabindex="0"')
	})
})

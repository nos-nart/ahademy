import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle
} from "../src/index.js"

describe("@ahademy/ui primitives", () => {
	it("renders Card, Badge, and Button slots cleanly", () => {
		const html = renderToStaticMarkup(
			<Card>
				<CardHeader>
					<Badge variant="secondary">Vat ly 10</Badge>
					<CardTitle>Suy luan nguoc</CardTitle>
					<CardDescription>Phuong phap di tu ket qua ve gia thiet</CardDescription>
				</CardHeader>
				<CardContent>
					<Button variant="outline">Bat dau</Button>
				</CardContent>
			</Card>
		)

		expect(html).toContain('data-slot="card"')
		expect(html).toContain('data-slot="badge"')
		expect(html).toContain('data-slot="button"')
		expect(html).toContain("Suy luan nguoc")
	})
})

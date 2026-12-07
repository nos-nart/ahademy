import {
	app,
	Menu,
	type MenuItemConstructorOptions,
	shell
} from "electron"

export const installDesktopApplicationMenu = (input: {
	readonly onCheckForUpdates: () => void
}): void => {
	const isMac = process.platform === "darwin"
	const checkUpdatesItem: MenuItemConstructorOptions = {
		label: "Check for Updates…",
		click: () => {
			input.onCheckForUpdates()
		}
	}

	const template: Array<MenuItemConstructorOptions> = [
		...(isMac
			? [
					{
						label: app.name || "Ahademy",
						submenu: [
							{ role: "about" },
							checkUpdatesItem,
							{ type: "separator" },
							{ role: "services" },
							{ type: "separator" },
							{ role: "hide" },
							{ role: "hideOthers" },
							{ role: "unhide" },
							{ type: "separator" },
							{ role: "quit" }
						] satisfies Array<MenuItemConstructorOptions>
					}
				]
			: []),
		{ role: "fileMenu" },
		{ role: "editMenu" },
		{ role: "viewMenu" },
		{ role: "windowMenu" },
		{
			role: "help",
			submenu: [
				{
					label: "Ahademy Website",
					click: () => {
						void shell.openExternal("https://ahademy.edu.vn")
					}
				},
				...(isMac ? [] : [{ type: "separator" } as const, checkUpdatesItem])
			]
		}
	]

	Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

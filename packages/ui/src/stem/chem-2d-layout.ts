import { isChemfigCode, layoutChemfig } from "./chemfig-parser"

export interface ResolvedChemStructure {
	readonly inputRaw: string
	readonly resolvedSmiles: string
	readonly displayFormula: string
	readonly inputKind: "smiles" | "formula" | "chemfig"
	readonly inferredName?: string | undefined
}

export interface Chem2DAtomPoint {
	readonly symbol: string
	readonly displayLabel: string
	readonly showLabel: boolean
	readonly implicitH: number
	readonly charge: number
	readonly x: number
	readonly y: number
}

export interface Chem2DBondSegment {
	readonly x1: number
	readonly y1: number
	readonly x2: number
	readonly y2: number
	readonly nx: number
	readonly ny: number
	readonly order: 1 | 2 | 3
	readonly inRing: boolean
	readonly bondKind?:
		| "single"
		| "double"
		| "triple"
		| "wedge_in"
		| "wedge_out"
		| "dash_in"
		| "dash_out"
		| undefined
	readonly doubleSide?: "center" | "left" | "right" | undefined
}

export interface Chem2DLayout {
	readonly resolved: ResolvedChemStructure
	readonly atoms: ReadonlyArray<Chem2DAtomPoint>
	readonly bonds: ReadonlyArray<Chem2DBondSegment>
	readonly viewBox: string
	readonly ringCircles?:
		| ReadonlyArray<{ readonly cx: number; readonly cy: number; readonly r: number }>
		| undefined
	readonly annotations?:
		| ReadonlyArray<{ readonly x: number; readonly y: number; readonly text: string }>
		| undefined
	readonly schemeArrows?:
		| ReadonlyArray<{
				readonly x1: number
				readonly x2: number
				readonly y: number
				readonly kind: "forward" | "backward" | "equilibrium" | "double"
				readonly above?: string | undefined
				readonly below?: string | undefined
		  }>
		| undefined
	readonly schemePlusSigns?: ReadonlyArray<{ readonly x: number; readonly y: number }> | undefined
	readonly isSkeletal?: boolean | undefined
}

interface KnownChemEntry {
	readonly smiles: string
	readonly displayFormula: string
	readonly name?: string | undefined
}

const SUBSCRIPT_DIGITS = new Map<string, string>([
	["0", "₀"],
	["1", "₁"],
	["2", "₂"],
	["3", "₃"],
	["4", "₄"],
	["5", "₅"],
	["6", "₆"],
	["7", "₇"],
	["8", "₈"],
	["9", "₉"]
])

const REVERSE_SUBSCRIPT_DIGITS = new Map<string, string>([
	["₀", "0"],
	["₁", "1"],
	["₂", "2"],
	["₃", "3"],
	["₄", "4"],
	["₅", "5"],
	["₆", "6"],
	["₇", "7"],
	["₈", "8"],
	["₉", "9"]
])

const KNOWN_CHEM_FORMULAS = new Map<string, KnownChemEntry>(
	Object.entries({
		H2O: { smiles: "O", displayFormula: "H₂O", name: "Nước (Water)" },
		H2O2: {
			smiles: "OO",
			displayFormula: "H₂O₂",
			name: "Hydrogen peroxide"
		},
		CO2: {
			smiles: "O=C=O",
			displayFormula: "CO₂",
			name: "Carbon dioxide"
		},
		CO: {
			smiles: "[C-]#[O+]",
			displayFormula: "CO",
			name: "Carbon monoxide"
		},
		NH3: { smiles: "N", displayFormula: "NH₃", name: "Ammonia" },
		CH4: { smiles: "C", displayFormula: "CH₄", name: "Methane" },
		C2H6: { smiles: "CC", displayFormula: "C₂H₆", name: "Ethane" },
		CH3CH3: { smiles: "CC", displayFormula: "CH₃-CH₃", name: "Ethane" },
		C3H8: { smiles: "CCC", displayFormula: "C₃H₈", name: "Propane" },
		C4H10: { smiles: "CCCC", displayFormula: "C₄H₁₀", name: "Butane" },
		C5H12: { smiles: "CCCCC", displayFormula: "C₅H₁₂", name: "Pentane" },
		C6H14: { smiles: "CCCCCC", displayFormula: "C₆H₁₄", name: "Hexane" },
		C2H4: { smiles: "C=C", displayFormula: "C₂H₄", name: "Ethylene (Ethene)" },
		CH2CH2: {
			smiles: "C=C",
			displayFormula: "CH₂=CH₂",
			name: "Ethylene (Ethene)"
		},
		C3H6: { smiles: "CC=C", displayFormula: "C₃H₆", name: "Propene" },
		C2H2: {
			smiles: "C#C",
			displayFormula: "C₂H₂",
			name: "Acetylene (Ethyne)"
		},
		CHCH: {
			smiles: "C#C",
			displayFormula: "CH≡CH",
			name: "Acetylene (Ethyne)"
		},
		C6H6: { smiles: "c1ccccc1", displayFormula: "C₆H₆", name: "Benzene" },
		C7H8: { smiles: "Cc1ccccc1", displayFormula: "C₆H₅CH₃", name: "Toluene" },
		C6H5CH3: {
			smiles: "Cc1ccccc1",
			displayFormula: "C₆H₅CH₃",
			name: "Toluene"
		},
		C6H5CHCH2: {
			smiles: "C=Cc1ccccc1",
			displayFormula: "C₆H₅CH=CH₂",
			name: "Styrene"
		},
		C8H8: { smiles: "C=Cc1ccccc1", displayFormula: "C₈H₈", name: "Styrene" },
		CH3OH: { smiles: "CO", displayFormula: "CH₃OH", name: "Methanol" },
		CH4O: { smiles: "CO", displayFormula: "CH₃OH", name: "Methanol" },
		C2H5OH: { smiles: "CCO", displayFormula: "C₂H₅OH", name: "Ethanol" },
		CH3CH2OH: { smiles: "CCO", displayFormula: "CH₃CH₂OH", name: "Ethanol" },
		C2H6O: { smiles: "CCO", displayFormula: "C₂H₅OH", name: "Ethanol" },
		C3H7OH: { smiles: "CCCO", displayFormula: "C₃H₇OH", name: "Propan-1-ol" },
		CH3CH2CH2OH: {
			smiles: "CCCO",
			displayFormula: "CH₃CH₂CH₂OH",
			name: "Propan-1-ol"
		},
		C4H9OH: { smiles: "CCCCO", displayFormula: "C₄H₉OH", name: "Butan-1-ol" },
		C2H4OH2: {
			smiles: "OCCO",
			displayFormula: "C₂H₄(OH)₂",
			name: "Ethane-1,2-diol (Ethylene glycol)"
		},
		C3H5OH3: {
			smiles: "OCC(O)CO",
			displayFormula: "C₃H₅(OH)₃",
			name: "Propane-1,2,3-triol (Glycerol)"
		},
		C6H5OH: { smiles: "Oc1ccccc1", displayFormula: "C₆H₅OH", name: "Phenol" },
		HCHO: {
			smiles: "C=O",
			displayFormula: "HCHO",
			name: "Methanal (Formaldehyde)"
		},
		CH2O: {
			smiles: "C=O",
			displayFormula: "HCHO",
			name: "Methanal (Formaldehyde)"
		},
		CH3CHO: {
			smiles: "CC=O",
			displayFormula: "CH₃CHO",
			name: "Ethanal (Acetaldehyde)"
		},
		CH3COCH3: {
			smiles: "CC(=O)C",
			displayFormula: "CH₃COCH₃",
			name: "Propanone (Acetone)"
		},
		HCOOH: {
			smiles: "O=CO",
			displayFormula: "HCOOH",
			name: "Methanoic acid (Formic acid)"
		},
		CH3COOH: {
			smiles: "CC(=O)O",
			displayFormula: "CH₃COOH",
			name: "Ethanoic acid (Acetic acid)"
		},
		C2H4O2: {
			smiles: "CC(=O)O",
			displayFormula: "CH₃COOH",
			name: "Ethanoic acid (Acetic acid)"
		},
		C2H5COOH: {
			smiles: "CCC(=O)O",
			displayFormula: "C₂H₅COOH",
			name: "Propanoic acid"
		},
		HOOCCOOH: {
			smiles: "O=C(O)C(=O)O",
			displayFormula: "HOOC-COOH",
			name: "Ethanedioic acid (Oxalic acid)"
		},
		HCOOCH3: {
			smiles: "O=COC",
			displayFormula: "HCOOCH₃",
			name: "Methyl methanoate (Methyl formate)"
		},
		CH3COOCH3: {
			smiles: "CC(=O)OC",
			displayFormula: "CH₃COOCH₃",
			name: "Methyl ethanoate (Methyl acetate)"
		},
		CH3COOC2H5: {
			smiles: "CC(=O)OCC",
			displayFormula: "CH₃COOC₂H₅",
			name: "Ethyl ethanoate (Ethyl acetate)"
		},
		CH3NH2: { smiles: "CN", displayFormula: "CH₃NH₂", name: "Methanamine" },
		C2H5NH2: { smiles: "CCN", displayFormula: "C₂H₅NH₂", name: "Ethanamine" },
		C6H5NH2: {
			smiles: "Nc1ccccc1",
			displayFormula: "C₆H₅NH₂",
			name: "Aniline (Phenylamine)"
		},
		H2NCH2COOH: {
			smiles: "NCC(=O)O",
			displayFormula: "H₂N-CH₂-COOH",
			name: "Glycine"
		},
		HCL: {
			smiles: "Cl",
			displayFormula: "HCl",
			name: "Hydrogen chloride / Hydrochloric acid"
		},
		HBR: {
			smiles: "Br",
			displayFormula: "HBr",
			name: "Hydrogen bromide / Hydrobromic acid"
		},
		HF: {
			smiles: "F",
			displayFormula: "HF",
			name: "Hydrogen fluoride / Hydrofluoric acid"
		},
		HI: {
			smiles: "I",
			displayFormula: "HI",
			name: "Hydrogen iodide / Hydroiodic acid"
		},
		H2S: { smiles: "S", displayFormula: "H₂S", name: "Hydrogen sulfide" },
		SO2: { smiles: "O=S=O", displayFormula: "SO₂", name: "Sulfur dioxide" },
		SO3: {
			smiles: "O=S(=O)=O",
			displayFormula: "SO₃",
			name: "Sulfur trioxide"
		},
		H2SO4: {
			smiles: "OS(=O)(=O)O",
			displayFormula: "H₂SO₄",
			name: "Sulfuric acid"
		},
		HNO3: {
			smiles: "O=[N+]([O-])O",
			displayFormula: "HNO₃",
			name: "Nitric acid"
		},
		H3PO4: {
			smiles: "OP(=O)(O)O",
			displayFormula: "H₃PO₄",
			name: "Phosphoric acid"
		},
		H2CO3: {
			smiles: "OC(=O)O",
			displayFormula: "H₂CO₃",
			name: "Carbonic acid"
		},
		NAOH: {
			smiles: "[Na+].[OH-]",
			displayFormula: "NaOH",
			name: "Sodium hydroxide"
		},
		KOH: {
			smiles: "[K+].[OH-]",
			displayFormula: "KOH",
			name: "Potassium hydroxide"
		},
		NACL: {
			smiles: "[Na+].[Cl-]",
			displayFormula: "NaCl",
			name: "Sodium chloride"
		},
		O2: { smiles: "O=O", displayFormula: "O₂", name: "Oxygen" },
		N2: { smiles: "N#N", displayFormula: "N₂", name: "Nitrogen" },
		H2: { smiles: "[H][H]", displayFormula: "H₂", name: "Hydrogen" },
		CL2: { smiles: "ClCl", displayFormula: "Cl₂", name: "Chlorine" },
		CH3CL: {
			smiles: "CCl",
			displayFormula: "CH₃Cl",
			name: "Chloromethane"
		},
		CHCL3: {
			smiles: "ClC(Cl)Cl",
			displayFormula: "CHCl₃",
			name: "Trichloromethane (Chloroform)"
		},
		CCL4: {
			smiles: "ClC(Cl)(Cl)Cl",
			displayFormula: "CCl₄",
			name: "Tetrachloromethane"
		}
	})
)

const KNOWN_SMILES_DISPLAY_FORMULAS = new Map<string, string>([
	["O", "H₂O"],
	["OO", "H₂O₂"],
	["O=C=O", "CO₂"],
	["N", "NH₃"],
	["C", "CH₄"],
	["CC", "C₂H₆"],
	["CCC", "C₃H₈"],
	["C=C", "C₂H₄"],
	["C#C", "C₂H₂"],
	["CO", "CH₃OH"],
	["CCO", "C₂H₅OH"],
	["CCCO", "C₃H₇OH"],
	["C=O", "HCHO"],
	["CC=O", "CH₃CHO"],
	["CC(=O)C", "CH₃COCH₃"],
	["O=CO", "HCOOH"],
	["CC(=O)O", "CH₃COOH"],
	["c1ccccc1", "C₆H₆"],
	["Cc1ccccc1", "C₆H₅CH₃"],
	["Oc1ccccc1", "C₆H₅OH"],
	["Nc1ccccc1", "C₆H₅NH₂"],
	["OS(=O)(=O)O", "H₂SO₄"],
	["CC(=O)OC1=CC=CC=C1C(=O)O", "C₉H₈O₄"]
])

const STANDARD_VALENCE = new Map<string, number>([
	["H", 1],
	["B", 3],
	["C", 4],
	["N", 3],
	["O", 2],
	["F", 1],
	["P", 3],
	["S", 2],
	["Cl", 1],
	["Br", 1],
	["I", 1]
])

const TWO_LETTER_ELEMENTS = new Set<string>([
	"Cl",
	"Br",
	"Na",
	"Mg",
	"Al",
	"Si",
	"Ca",
	"Sc",
	"Ti",
	"Cr",
	"Mn",
	"Fe",
	"Co",
	"Ni",
	"Cu",
	"Zn",
	"Ag",
	"Ba",
	"Pt",
	"Au",
	"Hg",
	"Pb",
	"Sn",
	"Li",
	"He",
	"Ne",
	"Ar",
	"Kr"
])

function formatFormulaSubscripts(formula: string): string {
	return formula.replace(/([A-Za-z)])(\d+)/g, (_match, prefix: string, digits: string) => {
		let sub = ""
		for (const d of digits) {
			sub += SUBSCRIPT_DIGITS.get(d) ?? d
		}
		return `${prefix}${sub}`
	})
}

function stripLatexChemicalMarkup(raw: string): string {
	let text = raw.trim()
	if (text.startsWith("$") && text.endsWith("$") && text.length >= 2) {
		text = text.slice(1, -1).trim()
	}
	text = text.replace(/\\(?:mathrm|text|ce|mathbf)\s*\{([^{}]*)\}/g, "$1")
	text = text.replace(/_\{(\d+)\}/g, "$1")
	text = text.replace(/_(\d+)/g, "$1")
	let normalized = ""
	for (const ch of text) {
		normalized += REVERSE_SUBSCRIPT_DIGITS.get(ch) ?? ch
	}
	return normalized.replace(/\s+/g, "")
}

function tryResolveHomologousFormula(clean: string): ResolvedChemStructure | null {
	const alcoholMatch = clean.match(/^C(\d+)H(\d+)OH$/)
	if (alcoholMatch !== null) {
		const n = Number.parseInt(alcoholMatch[1] ?? "0", 10)
		const h = Number.parseInt(alcoholMatch[2] ?? "0", 10)
		if (n >= 1 && n <= 12 && h === 2 * n + 1) {
			return {
				inputRaw: clean,
				resolvedSmiles: `${"C".repeat(n)}O`,
				displayFormula: formatFormulaSubscripts(clean),
				inputKind: "formula"
			}
		}
	}

	const acidMatch = clean.match(/^C(\d+)H(\d+)COOH$/)
	if (acidMatch !== null) {
		const n = Number.parseInt(acidMatch[1] ?? "0", 10)
		const h = Number.parseInt(acidMatch[2] ?? "0", 10)
		if (n >= 1 && n <= 10 && h === 2 * n + 1) {
			return {
				inputRaw: clean,
				resolvedSmiles: `${"C".repeat(n)}C(=O)O`,
				displayFormula: formatFormulaSubscripts(clean),
				inputKind: "formula"
			}
		}
	}

	const aldehydeMatch = clean.match(/^C(\d+)H(\d+)CHO$/)
	if (aldehydeMatch !== null) {
		const n = Number.parseInt(aldehydeMatch[1] ?? "0", 10)
		const h = Number.parseInt(aldehydeMatch[2] ?? "0", 10)
		if (n >= 1 && n <= 10 && h === 2 * n + 1) {
			return {
				inputRaw: clean,
				resolvedSmiles: `${"C".repeat(n)}C=O`,
				displayFormula: formatFormulaSubscripts(clean),
				inputKind: "formula"
			}
		}
	}

	const hydrocarbonMatch = clean.match(/^C(\d+)H(\d+)$/)
	if (hydrocarbonMatch !== null) {
		const n = Number.parseInt(hydrocarbonMatch[1] ?? "0", 10)
		const h = Number.parseInt(hydrocarbonMatch[2] ?? "0", 10)
		if (n >= 1 && n <= 12) {
			if (h === 2 * n + 2) {
				return {
					inputRaw: clean,
					resolvedSmiles: "C".repeat(n),
					displayFormula: formatFormulaSubscripts(clean),
					inputKind: "formula"
				}
			}
			if (n >= 2 && h === 2 * n) {
				return {
					inputRaw: clean,
					resolvedSmiles: `C=C${"C".repeat(n - 2)}`,
					displayFormula: formatFormulaSubscripts(clean),
					inputKind: "formula"
				}
			}
			if (n >= 2 && h === 2 * n - 2) {
				return {
					inputRaw: clean,
					resolvedSmiles: `C#C${"C".repeat(n - 2)}`,
					displayFormula: formatFormulaSubscripts(clean),
					inputKind: "formula"
				}
			}
		}
	}

	return null
}

function tryConvertCondensedStructuralFormula(
	clean: string
): ResolvedChemStructure | null {
	const hasCondensedMarker =
		/CH[23]|NH2|OH$|COOH|CHO|C\d+H\d+/.test(clean) && !/[a-z]/.test(clean.replace(/Cl|Br|Na|Mg|Al|Si|Ca|Fe|Cu|Zn|Ag|Ba|Li|Mn|Cr/g, ""))
	if (!hasCondensedMarker) {
		return null
	}
	const condensed = clean
		.replace(/≡/g, "#")
		.replace(/–|—/g, "-")
	let smiles = ""
	let i = 0
	while (i < condensed.length) {
		const rem = condensed.slice(i)
		if (i === 0 && rem.startsWith("HCOO") && !rem.startsWith("HCOOH")) {
			smiles += "O=CO"
			i += 4
			continue
		}
		if (rem.startsWith("COOH")) {
			smiles += "C(=O)O"
			i += 4
			continue
		}
		if (rem.startsWith("COO")) {
			smiles += "C(=O)O"
			i += 3
			continue
		}
		if (rem.startsWith("CHO")) {
			smiles += "C=O"
			i += 3
			continue
		}
		if (i > 0 && /^CO-?C/.test(rem)) {
			smiles += "C(=O)"
			i += 2
			continue
		}
		if (rem.startsWith("CH3")) {
			smiles += "C"
			i += 3
			continue
		}
		if (rem.startsWith("CH2")) {
			smiles += "C"
			i += 3
			continue
		}
		if (rem.startsWith("CH")) {
			smiles += "C"
			i += 2
			continue
		}
		if (rem.startsWith("NH2") || rem.startsWith("NH")) {
			smiles += "N"
			i += rem.startsWith("NH2") ? 3 : 2
			continue
		}
		if (rem.startsWith("OH") || rem.startsWith("HO")) {
			smiles += "O"
			i += 2
			continue
		}
		if (rem.startsWith("Cl") || rem.startsWith("Br")) {
			smiles += rem.slice(0, 2)
			i += 2
			continue
		}
		const ch = condensed[i]
		if (ch === "-" || ch === "=" || ch === "#" || ch === "(" || ch === ")") {
			if (ch !== "-") {
				smiles += ch
			}
			i += 1
			continue
		}
		if (ch === "C" || ch === "O" || ch === "N" || ch === "S" || ch === "P" || ch === "F" || ch === "I") {
			smiles += ch
			i += 1
			continue
		}
		return null
	}
	if (smiles.length === 0) {
		return null
	}
	return {
		inputRaw: clean,
		resolvedSmiles: smiles,
		displayFormula: formatFormulaSubscripts(clean),
		inputKind: "formula"
	}
}

function isNonSmilesMolecularFormula(
	normalized: string,
	rawTrimmed: string
): boolean {
	if (normalized.length === 0) {
		return false
	}
	const outsideBrackets = normalized.replace(/\[[^\]]*\]/g, "")
	for (const elem of TWO_LETTER_ELEMENTS) {
		if (elem !== "Cl" && elem !== "Br" && outsideBrackets.includes(elem)) {
			return true
		}
	}
	if (
		/^([A-Z][a-z]?\d*){2,}$/.test(normalized) &&
		/[HO](?:[2-9]|\d{2,})/.test(normalized)
	) {
		return true
	}
	if (
		(rawTrimmed.includes("_") ||
			rawTrimmed.includes("\\") ||
			/[₀-₉]/.test(rawTrimmed)) &&
		!/[=#[\]]/.test(normalized)
	) {
		return true
	}
	return false
}

export function resolveChemInput(rawInput: string): ResolvedChemStructure {
	const trimmed = rawInput.trim()
	const normalized = stripLatexChemicalMarkup(trimmed)
	const compactKey = normalized.replace(/[-=()]/g, "").toUpperCase()
	const exactEntry =
		KNOWN_CHEM_FORMULAS.get(normalized.replace(/-/g, "")) ??
		KNOWN_CHEM_FORMULAS.get(compactKey)

	const hasLatexMarkup =
		trimmed.includes("\\") ||
		(trimmed.startsWith("$") && trimmed.endsWith("$") && trimmed.length >= 2)
	const isAmbiguousCo =
		compactKey === "CO" && !(normalized === "CO" && hasLatexMarkup)

	if (exactEntry !== undefined && !isAmbiguousCo) {
		if (exactEntry.name !== undefined) {
			return {
				inputRaw: trimmed,
				resolvedSmiles: exactEntry.smiles,
				displayFormula: exactEntry.displayFormula,
				inputKind: "formula",
				inferredName: exactEntry.name
			}
		}
		return {
			inputRaw: trimmed,
			resolvedSmiles: exactEntry.smiles,
			displayFormula: exactEntry.displayFormula,
			inputKind: "formula"
		}
	}

	const homologous = tryResolveHomologousFormula(normalized)
	if (homologous !== null) {
		return {
			...homologous,
			inputRaw: trimmed
		}
	}

	const condensed = tryConvertCondensedStructuralFormula(normalized)
	if (condensed !== null) {
		return {
			...condensed,
			inputRaw: trimmed
		}
	}

	if (isNonSmilesMolecularFormula(normalized, trimmed)) {
		return {
			inputRaw: trimmed,
			resolvedSmiles: "",
			displayFormula: formatFormulaSubscripts(normalized),
			inputKind: "formula"
		}
	}

	const knownSmilesFormula = KNOWN_SMILES_DISPLAY_FORMULAS.get(trimmed)
	return {
		inputRaw: trimmed,
		resolvedSmiles: trimmed,
		displayFormula: knownSmilesFormula ?? trimmed,
		inputKind: "smiles"
	}
}

interface ParsedAtom {
	readonly idx: number
	readonly symbol: string
	readonly aromatic: boolean
	readonly charge: number
	readonly explicitH: number | null
}

interface ParsedBond {
	readonly from: number
	readonly to: number
	order: 1 | 2 | 3
	readonly aromatic: boolean
}

interface ParsedBracketAtom {
	readonly symbol: string
	readonly aromatic: boolean
	readonly charge: number
	readonly explicitH: number | null
}

interface ParsedSmilesGraph {
	readonly atoms: Array<ParsedAtom>
	readonly bonds: Array<ParsedBond>
}

function parseBracketAtomToken(inner: string): ParsedBracketAtom {
	const trimmed = inner.trim()
	let pos = 0
	while (pos < trimmed.length && /[0-9]/.test(trimmed[pos] ?? "")) {
		pos += 1
	}
	let symbol = "C"
	let aromatic = false
	const twoChar = trimmed.slice(pos, pos + 2)
	if (TWO_LETTER_ELEMENTS.has(twoChar) || /^[A-Z][a-z]$/.test(twoChar)) {
		symbol = twoChar
		pos += 2
	} else if (pos < trimmed.length) {
		const rawCh = trimmed[pos] ?? "C"
		aromatic = /[bcnops]/.test(rawCh)
		symbol = rawCh.toUpperCase()
		pos += 1
	}
	const rest = trimmed.slice(pos).replace(/@@?/, "").replace(/:\d+$/, "")
	let explicitH: number | null = 0
	let afterH = rest
	const hMatch = rest.match(/H(\d*)/)
	if (hMatch !== null) {
		explicitH =
			hMatch[1] && hMatch[1].length > 0 ? Number.parseInt(hMatch[1], 10) : 1
		const hStart = hMatch.index ?? 0
		afterH = rest.slice(0, hStart) + rest.slice(hStart + hMatch[0].length)
	}
	let charge = 0
	const chargeMatch = afterH.match(/(?:(\d+)([+-])|([+-])(\d+)|([+-]+))/)
	if (chargeMatch !== null) {
		if (chargeMatch[1] !== undefined && chargeMatch[2] !== undefined) {
			const sign = chargeMatch[2] === "-" ? -1 : 1
			charge = sign * Number.parseInt(chargeMatch[1], 10)
		} else if (chargeMatch[3] !== undefined && chargeMatch[4] !== undefined) {
			const sign = chargeMatch[3] === "-" ? -1 : 1
			charge = sign * Number.parseInt(chargeMatch[4], 10)
		} else if (chargeMatch[5] !== undefined) {
			const signs = chargeMatch[5]
			const sign = signs[0] === "-" ? -1 : 1
			charge = sign * signs.length
		}
	}
	return { symbol, aromatic, charge, explicitH }
}

function parseSmilesGraph(smiles: string): ParsedSmilesGraph {
	const atoms: Array<ParsedAtom> = []
	const bonds: Array<ParsedBond> = []
	const branchStack: Array<number> = []
	const ringMap = new Map<string, { atomIdx: number; order: 1 | 2 | 3 | null }>()

	let currentAtomIdx: number | null = null
	let pendingOrder: 1 | 2 | 3 | null = null
	let i = 0
	const trimmed = smiles.trim()

	while (i < trimmed.length) {
		const ch = trimmed[i]
		if (ch === undefined) {
			break
		}
		if (ch === ".") {
			currentAtomIdx = null
			pendingOrder = null
			i += 1
			continue
		}
		if (ch === "=") {
			pendingOrder = 2
			i += 1
			continue
		}
		if (ch === "#") {
			pendingOrder = 3
			i += 1
			continue
		}
		if (ch === "-") {
			pendingOrder = 1
			i += 1
			continue
		}
		if (ch === "(") {
			if (currentAtomIdx !== null) {
				branchStack.push(currentAtomIdx)
			}
			i += 1
			continue
		}
		if (ch === ")") {
			const popped = branchStack.pop()
			if (popped !== undefined) {
				currentAtomIdx = popped
			}
			i += 1
			continue
		}
		if (/[0-9]/.test(ch)) {
			if (currentAtomIdx !== null) {
				const openRing = ringMap.get(ch)
				if (openRing !== undefined) {
					const a = atoms[openRing.atomIdx]
					const b = atoms[currentAtomIdx]
					const isAromaticBond =
						Boolean(a?.aromatic && b?.aromatic) &&
						pendingOrder === null &&
						openRing.order === null
					bonds.push({
						from: openRing.atomIdx,
						to: currentAtomIdx,
						order: pendingOrder ?? openRing.order ?? 1,
						aromatic: isAromaticBond
					})
					ringMap.delete(ch)
				} else {
					ringMap.set(ch, { atomIdx: currentAtomIdx, order: pendingOrder })
				}
			}
			pendingOrder = null
			i += 1
			continue
		}

		let parsedAtom: ParsedAtom | null = null
		if (ch === "[") {
			const closeIdx = trimmed.indexOf("]", i + 1)
			if (closeIdx > i) {
				const info = parseBracketAtomToken(trimmed.slice(i + 1, closeIdx))
				parsedAtom = {
					idx: atoms.length,
					symbol: info.symbol,
					aromatic: info.aromatic,
					charge: info.charge,
					explicitH: info.explicitH
				}
				i = closeIdx + 1
			} else {
				i += 1
			}
		} else if (
			(ch === "C" && trimmed[i + 1] === "l") ||
			(ch === "B" && trimmed[i + 1] === "r")
		) {
			parsedAtom = {
				idx: atoms.length,
				symbol: `${ch}${trimmed[i + 1]}`,
				aromatic: false,
				charge: 0,
				explicitH: null
			}
			i += 2
		} else if (/[BCNOPSFIH]/.test(ch)) {
			parsedAtom = {
				idx: atoms.length,
				symbol: ch,
				aromatic: false,
				charge: 0,
				explicitH: null
			}
			i += 1
		} else if (/[bcnops]/.test(ch)) {
			parsedAtom = {
				idx: atoms.length,
				symbol: ch.toUpperCase(),
				aromatic: true,
				charge: 0,
				explicitH: null
			}
			i += 1
		} else {
			i += 1
		}

		if (parsedAtom !== null) {
			atoms.push(parsedAtom)
			if (currentAtomIdx !== null) {
				const prev = atoms[currentAtomIdx]
				const isAromaticBond =
					Boolean(prev?.aromatic && parsedAtom.aromatic) &&
					pendingOrder === null
				bonds.push({
					from: currentAtomIdx,
					to: parsedAtom.idx,
					order: pendingOrder ?? 1,
					aromatic: isAromaticBond
				})
			}
			currentAtomIdx = parsedAtom.idx
			pendingOrder = null
		}
	}

	const aromaticBondIndices = bonds
		.map((bond, idx) => (bond.aromatic ? idx : -1))
		.filter((idx) => idx >= 0)
	if (aromaticBondIndices.length >= 5) {
		const usedAtoms = new Set<number>()
		for (const bondIdx of aromaticBondIndices) {
			const bond = bonds[bondIdx]
			if (
				bond !== undefined &&
				!usedAtoms.has(bond.from) &&
				!usedAtoms.has(bond.to)
			) {
				bond.order = 2
				usedAtoms.add(bond.from)
				usedAtoms.add(bond.to)
			}
		}
	}

	return { atoms, bonds }
}

function findPrimaryRingCycle(
	atomCount: number,
	adj: ReadonlyArray<ReadonlyArray<number>>
): Array<number> | null {
	let bestRing: Array<number> | null = null
	for (let start = 0; start < atomCount; start += 1) {
		const parent = new Array<number>(atomCount).fill(-1)
		const depth = new Array<number>(atomCount).fill(-1)
		const queue: Array<number> = [start]
		depth[start] = 0
		for (let head = 0; head < queue.length; head += 1) {
			const u = queue[head]
			if (u === undefined) {
				continue
			}
			const uDepth = depth[u] ?? 0
			if (uDepth >= 4) {
				continue
			}
			for (const v of adj[u] ?? []) {
				if (depth[v] === -1) {
					depth[v] = uDepth + 1
					parent[v] = u
					queue.push(v)
				} else if (parent[u] !== v && (depth[v] ?? 0) >= uDepth) {
					const pathU: Array<number> = []
					let cur = u
					while (cur !== -1) {
						pathU.push(cur)
						cur = parent[cur] ?? -1
					}
					const pathV: Array<number> = []
					cur = v
					while (cur !== -1) {
						pathV.push(cur)
						cur = parent[cur] ?? -1
					}
					const setU = new Set(pathU)
					const lca = pathV.find((node) => setU.has(node))
					if (lca !== undefined) {
						const cycle = [
							...pathU.slice(0, pathU.indexOf(lca) + 1),
							...pathV.slice(0, pathV.indexOf(lca)).reverse()
						]
						if (
							cycle.length >= 3 &&
							cycle.length <= 8 &&
							(bestRing === null ||
								(cycle.length === 6 && bestRing.length !== 6) ||
								(bestRing.length !== 6 && cycle.length < bestRing.length))
						) {
							bestRing = cycle
						}
					}
				}
			}
		}
	}
	return bestRing
}

function computeImplicitHydrogens(
	atom: ParsedAtom,
	bondOrderSum: number
): number {
	if (atom.explicitH !== null) {
		return atom.explicitH
	}
	const baseValence = STANDARD_VALENCE.get(atom.symbol)
	if (baseValence === undefined) {
		return 0
	}
	if (atom.symbol === "S" && bondOrderSum > 2) {
		return Math.max(0, (bondOrderSum <= 4 ? 4 : 6) - bondOrderSum)
	}
	if (atom.symbol === "P" && bondOrderSum > 3) {
		return Math.max(0, 5 - bondOrderSum)
	}
	const effectiveValence =
		atom.symbol === "N" && atom.charge > 0
			? 4
			: Math.max(0, baseValence + atom.charge)
	return Math.max(0, effectiveValence - bondOrderSum)
}

function formatChargeSuffix(charge: number): string {
	if (charge === 0) {
		return ""
	}
	const sign = charge > 0 ? "⁺" : "⁻"
	const mag = Math.abs(charge)
	if (mag === 1) {
		return sign
	}
	const supDigits = new Map<string, string>([
		["2", "²"],
		["3", "³"],
		["4", "⁴"]
	])
	return `${supDigits.get(String(mag)) ?? String(mag)}${sign}`
}

function formatAtomGroupLabel(
	symbol: string,
	implicitH: number,
	charge: number,
	bondExitsRight: boolean
): string {
	const chargeStr = formatChargeSuffix(charge)
	if (implicitH <= 0) {
		return `${symbol}${chargeStr}`
	}
	const hSub =
		implicitH === 1 ? "H" : `H${SUBSCRIPT_DIGITS.get(String(implicitH)) ?? String(implicitH)}`
	if (symbol === "O" || symbol === "S") {
		return bondExitsRight && charge === 0
			? `${hSub}${symbol}`
			: `${symbol}${hSub}${chargeStr}`
	}
	if (bondExitsRight && charge === 0 && (symbol === "C" || symbol === "N")) {
		return `${hSub}${symbol}`
	}
	return `${symbol}${hSub}${chargeStr}`
}

export function layoutChem2D(rawInput: string): Chem2DLayout {
	if (isChemfigCode(rawInput)) {
		return layoutChemfig(rawInput)
	}
	const resolved = resolveChemInput(rawInput)
	const graph = parseSmilesGraph(resolved.resolvedSmiles)
	if (graph.atoms.length === 0) {
		return {
			resolved,
			atoms: [],
			bonds: [],
			viewBox: "0 0 320 140"
		}
	}

	const bondLen = 40
	const atomCount = graph.atoms.length
	const adj: Array<Array<number>> = Array.from({ length: atomCount }, () => [])
	const bondOrderSum = new Array<number>(atomCount).fill(0)
	const maxBondOrder = new Array<number>(atomCount).fill(1)

	for (const bond of graph.bonds) {
		adj[bond.from]?.push(bond.to)
		adj[bond.to]?.push(bond.from)
		bondOrderSum[bond.from] = (bondOrderSum[bond.from] ?? 0) + bond.order
		bondOrderSum[bond.to] = (bondOrderSum[bond.to] ?? 0) + bond.order
		maxBondOrder[bond.from] = Math.max(maxBondOrder[bond.from] ?? 1, bond.order)
		maxBondOrder[bond.to] = Math.max(maxBondOrder[bond.to] ?? 1, bond.order)
	}

	if (atomCount === 1) {
		const only = graph.atoms[0]
		if (only !== undefined && only.charge === 0) {
			const hCount = computeImplicitHydrogens(only, 0)
			if (hCount >= 1 && hCount <= 4 && (only.symbol === "O" || only.symbol === "N" || only.symbol === "C" || only.symbol === "S" || only.symbol === "Cl" || only.symbol === "Br" || only.symbol === "F" || only.symbol === "I")) {
				const expandedAtoms: Array<Chem2DAtomPoint> = [
					{
						symbol: only.symbol,
						displayLabel: only.symbol,
						showLabel: true,
						implicitH: 0,
						charge: 0,
						x: 160,
						y: hCount === 2 ? 56 : 70
					}
				]
				const expandedBonds: Array<Chem2DBondSegment> = []
				const anglesDeg =
					hCount === 1
						? [180]
						: hCount === 2
							? [142.25, 37.75]
							: hCount === 3
								? [-90, 30, 150]
								: [-90, 0, 90, 180]
				const centerX = expandedAtoms[0]?.x ?? 160
				const centerY = expandedAtoms[0]?.y ?? 70
				for (const deg of anglesDeg) {
					const rad = (deg * Math.PI) / 180
					const hx = Number((centerX + Math.cos(rad) * bondLen).toFixed(2))
					const hy = Number((centerY + Math.sin(rad) * bondLen).toFixed(2))
					expandedAtoms.push({
						symbol: "H",
						displayLabel: "H",
						showLabel: true,
						implicitH: 0,
						charge: 0,
						x: hx,
						y: hy
					})
					const dx = hx - centerX
					const dy = hy - centerY
					const len = Math.max(1, Math.hypot(dx, dy))
					expandedBonds.push({
						x1: centerX,
						y1: centerY,
						x2: hx,
						y2: hy,
						nx: Number((-dy / len).toFixed(3)),
						ny: Number((dx / len).toFixed(3)),
						order: 1,
						inRing: false
					})
				}
				return {
					resolved,
					atoms: expandedAtoms,
					bonds: expandedBonds,
					viewBox: "0 0 320 140"
				}
			}
		}
	}

	const coords = new Array<{ x: number; y: number } | null>(atomCount).fill(null)
	const ringAtoms = new Set<number>()
	const primaryRing = findPrimaryRingCycle(atomCount, adj)

	if (primaryRing !== null) {
		const n = primaryRing.length
		const radius = bondLen / (2 * Math.sin(Math.PI / n))
		for (let k = 0; k < n; k += 1) {
			const atomIdx = primaryRing[k]
			if (atomIdx === undefined) {
				continue
			}
			const angle = -Math.PI / 2 + (2 * Math.PI * k) / n
			coords[atomIdx] = {
				x: Math.cos(angle) * radius,
				y: Math.sin(angle) * radius
			}
			ringAtoms.add(atomIdx)
		}
	}

	const placeComponentFrom = (seedIdx: number, originX: number) => {
		if (coords[seedIdx] === null) {
			coords[seedIdx] = { x: originX, y: 0 }
		}
		const queue: Array<{ idx: number; incomingAngleRad: number; parity: number }> =
			[]
		if (primaryRing !== null && ringAtoms.has(seedIdx)) {
			let cx = 0
			let cy = 0
			for (const rIdx of primaryRing) {
				cx += coords[rIdx]?.x ?? 0
				cy += coords[rIdx]?.y ?? 0
			}
			cx /= primaryRing.length
			cy /= primaryRing.length
			for (const rIdx of primaryRing) {
				const pt = coords[rIdx]
				if (pt !== null && pt !== undefined) {
					const outward = Math.atan2(pt.y - cy, pt.x - cx)
					queue.push({ idx: rIdx, incomingAngleRad: outward, parity: 1 })
				}
			}
		} else {
			queue.push({
				idx: seedIdx,
				incomingAngleRad: (-30 * Math.PI) / 180,
				parity: 1
			})
		}

		for (let head = 0; head < queue.length; head += 1) {
			const item = queue[head]
			if (item === undefined) {
				continue
			}
			const parentPt = coords[item.idx]
			if (parentPt === null || parentPt === undefined) {
				continue
			}
			const neighbors = adj[item.idx] ?? []
			const unplaced = neighbors.filter((nIdx) => coords[nIdx] === null)
			if (unplaced.length === 0) {
				continue
			}
			const placedNeighbors = neighbors.filter((nIdx) => coords[nIdx] !== null)

			let baseAngles: Array<number>
			if (placedNeighbors.length === 0) {
				if (unplaced.length === 1) {
					const order =
						graph.bonds.find(
							(b) =>
								(b.from === item.idx && b.to === unplaced[0]) ||
								(b.to === item.idx && b.from === unplaced[0])
						)?.order ?? 1
					baseAngles = [order >= 2 ? 0 : (-30 * Math.PI) / 180]
				} else if (unplaced.length === 2) {
					const isLinear =
						(maxBondOrder[item.idx] ?? 1) >= 2 &&
						(bondOrderSum[item.idx] ?? 0) >= 4
					baseAngles = isLinear
						? [Math.PI, 0]
						: [(-150 * Math.PI) / 180, (-30 * Math.PI) / 180]
				} else if (unplaced.length === 3) {
					baseAngles = [
						(-90 * Math.PI) / 180,
						(30 * Math.PI) / 180,
						(150 * Math.PI) / 180
					]
				} else {
					baseAngles = unplaced.map(
						(_u, k) => (-90 * Math.PI) / 180 + (2 * Math.PI * k) / unplaced.length
					)
				}
			} else if (ringAtoms.has(item.idx)) {
				const outward = item.incomingAngleRad
				if (unplaced.length === 1) {
					baseAngles = [outward]
				} else {
					const spread = (60 * Math.PI) / 180
					baseAngles = unplaced.map(
						(_u, k) => outward + (k - (unplaced.length - 1) / 2) * spread
					)
				}
			} else {
				const prevPt = coords[placedNeighbors[0] ?? -1]
				const awayAngle =
					prevPt !== null && prevPt !== undefined
						? Math.atan2(parentPt.y - prevPt.y, parentPt.x - prevPt.x)
						: item.incomingAngleRad
				const parentIsLinear =
					(maxBondOrder[item.idx] ?? 1) === 3 ||
					((maxBondOrder[item.idx] ?? 1) === 2 &&
						(bondOrderSum[item.idx] ?? 0) === 4 &&
						neighbors.length === 2)

				if (unplaced.length === 1) {
					if (parentIsLinear) {
						baseAngles = [awayAngle]
					} else {
						const turn = item.parity > 0 ? (60 * Math.PI) / 180 : (-60 * Math.PI) / 180
						const candidateA = awayAngle + turn
						const candidateB = awayAngle - turn
						const pick =
							Math.cos(candidateA) >= Math.cos(candidateB) - 0.15
								? candidateA
								: candidateB
						baseAngles = [pick]
					}
				} else if (unplaced.length === 2) {
					baseAngles = [
						awayAngle - (60 * Math.PI) / 180,
						awayAngle + (60 * Math.PI) / 180
					]
				} else {
					baseAngles = [
						awayAngle - (90 * Math.PI) / 180,
						awayAngle,
						awayAngle + (90 * Math.PI) / 180
					]
				}
			}

			unplaced.forEach((childIdx, offset) => {
				const angle = baseAngles[offset] ?? item.incomingAngleRad
				coords[childIdx] = {
					x: parentPt.x + Math.cos(angle) * bondLen,
					y: parentPt.y + Math.sin(angle) * bondLen
				}
				queue.push({
					idx: childIdx,
					incomingAngleRad: angle,
					parity: -item.parity
				})
			})
		}
	}

	if (primaryRing !== null && primaryRing[0] !== undefined) {
		placeComponentFrom(primaryRing[0], 0)
	}
	let componentOffsetX = 0
	for (let idx = 0; idx < atomCount; idx += 1) {
		if (coords[idx] === null) {
			let maxExistingX = Number.NEGATIVE_INFINITY
			for (const pt of coords) {
				if (pt !== null) {
					maxExistingX = Math.max(maxExistingX, pt.x)
				}
			}
			componentOffsetX = Number.isFinite(maxExistingX) ? maxExistingX + 64 : 0
			placeComponentFrom(idx, componentOffsetX)
		}
	}

	let minX = Number.POSITIVE_INFINITY
	let maxX = Number.NEGATIVE_INFINITY
	let minY = Number.POSITIVE_INFINITY
	let maxY = Number.NEGATIVE_INFINITY
	for (const pt of coords) {
		if (pt !== null) {
			minX = Math.min(minX, pt.x)
			maxX = Math.max(maxX, pt.x)
			minY = Math.min(minY, pt.y)
			maxY = Math.max(maxY, pt.y)
		}
	}
	const spanX = Math.max(1, maxX - minX)
	const spanY = Math.max(1, maxY - minY)
	const scale = Math.min(220 / spanX, 90 / spanY, 1.15)
	const centerX = (minX + maxX) / 2
	const centerY = (minY + maxY) / 2

	const showCarbonLabels = atomCount <= 4 && primaryRing === null

	const placedAtoms: Array<Chem2DAtomPoint> = graph.atoms.map((atom, idx) => {
		const rawPt = coords[idx] ?? { x: 0, y: 0 }
		const x = Number((160 + (rawPt.x - centerX) * scale).toFixed(2))
		const y = Number((70 + (rawPt.y - centerY) * scale).toFixed(2))
		const implicitH = computeImplicitHydrogens(atom, bondOrderSum[idx] ?? 0)
		const neighbors = adj[idx] ?? []
		const avgNeighborX =
			neighbors.length > 0
				? neighbors.reduce((acc, nIdx) => {
						const nRaw = coords[nIdx] ?? { x: 0, y: 0 }
						return acc + (160 + (nRaw.x - centerX) * scale)
					}, 0) / neighbors.length
				: x
		const bondExitsRight = neighbors.length === 1 && avgNeighborX > x + 4
		const showLabel =
			atom.symbol !== "C" || atom.charge !== 0 || showCarbonLabels
		const displayLabel = showLabel
			? formatAtomGroupLabel(
					atom.symbol,
					implicitH,
					atom.charge,
					bondExitsRight
				)
			: ""
		return {
			symbol: atom.symbol,
			displayLabel,
			showLabel,
			implicitH,
			charge: atom.charge,
			x,
			y
		}
	})

	const placedBonds: Array<Chem2DBondSegment> = []
	for (const bond of graph.bonds) {
		const fromAtom = placedAtoms[bond.from]
		const toAtom = placedAtoms[bond.to]
		if (fromAtom === undefined || toAtom === undefined) {
			continue
		}
		const dx = toAtom.x - fromAtom.x
		const dy = toAtom.y - fromAtom.y
		const len = Math.max(1, Math.hypot(dx, dy))
		placedBonds.push({
			x1: fromAtom.x,
			y1: fromAtom.y,
			x2: toAtom.x,
			y2: toAtom.y,
			nx: Number((-dy / len).toFixed(3)),
			ny: Number((dx / len).toFixed(3)),
			order: bond.order,
			inRing: ringAtoms.has(bond.from) && ringAtoms.has(bond.to)
		})
	}

	return {
		resolved,
		atoms: placedAtoms,
		bonds: placedBonds,
		viewBox: "0 0 320 140"
	}
}

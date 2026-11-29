import { Effect } from "effect";
import { type EducationStage, ExamQuestion, type Subject } from "./curriculum";
import { ExamParseError } from "./errors";
import { inflateCompressedBytes } from "./exam-decompression";
import { normalizeShortResponseNumber } from "./exam-scoring";
import { ExamId, QuestionId } from "./ids";
import type {
	MockExam,
	MultipleChoiceQuestion,
	ShortResponseQuestion,
	TrueFalseClusterQuestion,
} from "./rpc/admin-rpcs";

export interface DocxExtractedImage {
	readonly path: string;
	readonly fileName: string;
	readonly mimeType: string;
	readonly bytes: Uint8Array;
	readonly dataUrl: string;
}

export interface DocxParsedExamResult {
	readonly exam: MockExam;
	readonly images: ReadonlyArray<DocxExtractedImage>;
	readonly equationCount: number;
	readonly hasCompleteAnswerKey: boolean;
}

export interface ParsedAnswerKey {
	readonly part1: ReadonlyMap<number, "A" | "B" | "C" | "D">;
	readonly part2: ReadonlyMap<
		number,
		Readonly<Record<"a" | "b" | "c" | "d", boolean>>
	>;
	readonly part3: ReadonlyMap<number, number>;
}

export interface ParseDocxMockExamOptions {
	readonly examId?: string;
	readonly stage?: EducationStage;
	readonly gradeOrTrack?: string;
	readonly subject?: Subject;
	readonly defaultSubjectTitle?: string;
}

const UTF8_DECODER = new TextDecoder("utf-8");

function readUint16LE(bytes: Uint8Array, offset: number): number {
	return (bytes[offset] ?? 0) | ((bytes[offset + 1] ?? 0) << 8);
}

function readUint32LE(bytes: Uint8Array, offset: number): number {
	return (
		((bytes[offset] ?? 0) |
			((bytes[offset + 1] ?? 0) << 8) |
			((bytes[offset + 2] ?? 0) << 16) |
			((bytes[offset + 3] ?? 0) << 24)) >>>
		0
	);
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
	let binary = "";
	for (let i = 0; i < bytes.length; i += 1) {
		binary += String.fromCharCode(bytes[i] ?? 0);
	}
	return btoa(binary);
}

interface ZipEntryDescriptor {
	readonly fileName: string;
	readonly compressionMethod: 0 | 8;
	readonly rawSlice: Uint8Array;
}

const unzipArchive = Effect.fn("DocxExamParser.unzipArchive")(function* (
	archiveBytes: Uint8Array,
) {
	let eocdOffset = -1;
	const minEocdOffset = Math.max(0, archiveBytes.length - 65557);
	for (let i = archiveBytes.length - 22; i >= minEocdOffset; i -= 1) {
		if (readUint32LE(archiveBytes, i) === 0x06054b50) {
			eocdOffset = i;
			break;
		}
	}
	if (eocdOffset === -1) {
		return yield* new ExamParseError({
			format: "docx",
			reason: "INVALID_ARCHIVE",
			message: "Tệp .docx không phải là kho lưu trữ ZIP hợp lệ.",
		});
	}

	const MAX_DOCX_ZIP_ENTRIES = 2048;
	const isRequiredDocxEntry = (entryName: string): boolean =>
		entryName === "word/document.xml" ||
		entryName === "word/_rels/document.xml.rels" ||
		(entryName.startsWith("word/embeddings/") && entryName.endsWith(".bin")) ||
		(entryName.startsWith("word/media/") &&
			/\.(png|jpe?g|gif|webp)$/i.test(entryName));

	const totalEntries = Math.min(
		readUint16LE(archiveBytes, eocdOffset + 10),
		MAX_DOCX_ZIP_ENTRIES,
	);
	const centralDirOffset = readUint32LE(archiveBytes, eocdOffset + 16);
	let ptr = centralDirOffset;
	const descriptors: Array<ZipEntryDescriptor> = [];

	for (let idx = 0; idx < totalEntries; idx += 1) {
		if (readUint32LE(archiveBytes, ptr) !== 0x02014b50) {
			break;
		}
		const compressionMethod = readUint16LE(archiveBytes, ptr + 10);
		const compressedSize = readUint32LE(archiveBytes, ptr + 20);
		const fileNameLength = readUint16LE(archiveBytes, ptr + 28);
		const extraLength = readUint16LE(archiveBytes, ptr + 30);
		const commentLength = readUint16LE(archiveBytes, ptr + 32);
		const localHeaderOffset = readUint32LE(archiveBytes, ptr + 42);

		const fileNameBytes = archiveBytes.subarray(
			ptr + 46,
			ptr + 46 + fileNameLength,
		);
		const fileName = UTF8_DECODER.decode(fileNameBytes);
		ptr += 46 + fileNameLength + extraLength + commentLength;

		if (!isRequiredDocxEntry(fileName)) {
			continue;
		}
		if (readUint32LE(archiveBytes, localHeaderOffset) !== 0x04034b50) {
			continue;
		}
		const localNameLen = readUint16LE(archiveBytes, localHeaderOffset + 26);
		const localExtraLen = readUint16LE(archiveBytes, localHeaderOffset + 28);
		const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
		const rawSlice = archiveBytes.subarray(
			dataStart,
			dataStart + compressedSize,
		);

		if (compressionMethod === 0 || compressionMethod === 8) {
			descriptors.push({ fileName, compressionMethod, rawSlice });
		}
	}

	const inflatedEntries = yield* Effect.forEach(
		descriptors,
		(descriptor) =>
			descriptor.compressionMethod === 8
				? inflateCompressedBytes(descriptor.rawSlice, "docx", [
						"deflate-raw",
					]).pipe(Effect.map((bytes) => [descriptor.fileName, bytes] as const))
				: Effect.succeed([descriptor.fileName, descriptor.rawSlice] as const),
		{ concurrency: 4 },
	);

	return new Map<string, Uint8Array>(inflatedEntries);
});

function findAsciiSequence(
	haystack: Uint8Array,
	needleAscii: string,
	fromIndex = 0,
): number {
	const needleLen = needleAscii.length;
	if (needleLen === 0 || haystack.length < needleLen) {
		return -1;
	}
	outer: for (let i = fromIndex; i <= haystack.length - needleLen; i += 1) {
		for (let j = 0; j < needleLen; j += 1) {
			if ((haystack[i + j] ?? 0) !== needleAscii.charCodeAt(j)) {
				continue outer;
			}
		}
		return i;
	}
	return -1;
}

function decodeMtefCharCode(code: number): string {
	if (code >= 0x20 && code <= 0x7e) {
		return String.fromCharCode(code);
	}
	switch (code) {
		case 0x2212:
		case 0x2013:
			return "-";
		case 0xef04:
			return "\\ ";
		case 0x00b0:
			return "^\\circ";
		case 0x00b1:
			return "\\pm ";
		case 0x00d7:
			return "\\times ";
		case 0x22c5:
			return "\\cdot ";
		case 0x2264:
			return "\\le ";
		case 0x2265:
			return "\\ge ";
		case 0x2260:
			return "\\neq ";
		case 0x2248:
			return "\\approx ";
		case 0x221e:
			return "\\infty ";
		case 0x2192:
			return "\\to ";
		case 0x21d2:
			return "\\Rightarrow ";
		default:
			if (code >= 0x00a0 && code < 0xe000) {
				return String.fromCharCode(code);
			}
			return "";
	}
}

function parseMtefTemplateChildren(
	data: Uint8Array,
	startOffset: number,
): {
	readonly slots: ReadonlyArray<string>;
	readonly chars: ReadonlyArray<string>;
	readonly nextIndex: number;
} {
	const slots: Array<string> = [];
	const chars: Array<string> = [];
	let i = startOffset;

	while (i < data.length && (data[i] ?? 0) !== 0x00) {
		const innerRec = data[i] ?? 0;
		if (innerRec === 0x01) {
			const lineOpts = data[i + 1] ?? 0;
			i += 2;
			if ((lineOpts & 0x01) !== 0) {
				slots.push("");
			} else {
				const [slotText, nextSlotIdx] = parseMtefObjectList(data, i);
				slots.push(slotText);
				i = nextSlotIdx;
			}
		} else if (innerRec === 0x02) {
			const charOpts = data[i + 1] ?? 0;
			const code = readUint16LE(data, i + 3);
			i += 5 + ((charOpts & 0x04) !== 0 ? 1 : 0);
			const ch = decodeMtefCharCode(code);
			if (ch.length > 0) {
				chars.push(ch);
			}
		} else if (innerRec === 0x0f) {
			i += 2;
		} else {
			i += 1;
		}
	}
	if (i < data.length && (data[i] ?? 0) === 0x00) {
		i += 1;
	}
	return { slots, chars, nextIndex: i };
}

function parseMtefObjectList(
	data: Uint8Array,
	startOffset: number,
): readonly [string, number] {
	const tokens: Array<string> = [];
	let i = startOffset;

	while (i < data.length) {
		const rec = data[i] ?? 0;
		if (rec === 0x00) {
			return [tokens.join(""), i + 1];
		}
		if (rec === 0x01) {
			const opts = data[i + 1] ?? 0;
			i += 2;
			if ((opts & 0x01) !== 0) {
				continue;
			}
			const [sub, nextIdx] = parseMtefObjectList(data, i);
			tokens.push(sub);
			i = nextIdx;
			continue;
		}
		if (rec === 0x02) {
			const opts = data[i + 1] ?? 0;
			const code = readUint16LE(data, i + 3);
			i += 5 + ((opts & 0x04) !== 0 ? 1 : 0);
			const decodedChar = decodeMtefCharCode(code);
			if (decodedChar.length > 0) {
				tokens.push(decodedChar);
			}
			continue;
		}
		if (rec === 0x03) {
			const selector = data[i + 2] ?? 0;
			const variation = data[i + 3] ?? 0;
			i += 5 + ((variation & 0x80) !== 0 ? 1 : 0);
			const { slots, chars, nextIndex } = parseMtefTemplateChildren(data, i);
			i = nextIndex;
			const nonEmptySlots = slots.filter((s) => s.length > 0);

			if (selector === 0x00 || (selector >= 0x01 && selector <= 0x08)) {
				const inner = nonEmptySlots[0] ?? "";
				const left = chars[0] ?? "(";
				const right = chars[1] ?? ")";
				tokens.push(`${left}${inner}${right}`);
				continue;
			}
			if (selector === 0x0a) {
				const radicand = nonEmptySlots[0] ?? "";
				tokens.push(`\\sqrt{${radicand}}`);
				continue;
			}
			if (selector === 0x0b) {
				const num = slots[0] ?? "";
				const den = slots[1] ?? "";
				tokens.push(`\\dfrac{${num}}{${den}}`);
				continue;
			}
			if (selector === 0x1b) {
				const sub = nonEmptySlots[0] ?? "";
				tokens.push(`_{${sub}}`);
				continue;
			}
			if (selector === 0x1c) {
				const sup = nonEmptySlots[0] ?? "";
				tokens.push(`^{${sup}}`);
				continue;
			}
			if (selector === 0x1d) {
				const sub = slots[0] ?? "";
				const sup = slots[1] ?? "";
				tokens.push(`_{${sub}}^{${sup}}`);
				continue;
			}
			tokens.push(nonEmptySlots.join(""));
			continue;
		}
		if (rec === 0x0f) {
			i += 2;
			continue;
		}
		if (rec >= 0x0a && rec <= 0x0e) {
			i += 1;
			continue;
		}
		i += 1;
	}

	return [tokens.join(""), i];
}

function cleanMathTypeTex(raw: string): string {
	return raw
		.trim()
		.replace(/\{\}\{(\d+)\}\^\{(\d+)\}/g, "{}_{$1}^{$2}")
		.replace(/h\?ng\s+s\?/g, "hằng số");
}

export function decodeMathTypeOleEquation(bytes: Uint8Array): string {
	const texMarker = "TeX Input Language\0";
	const markerIdx = findAsciiSequence(bytes, texMarker);
	if (markerIdx !== -1) {
		const start = markerIdx + texMarker.length;
		let end = start;
		while (end < bytes.length && (bytes[end] ?? 0) !== 0) {
			end += 1;
		}
		return cleanMathTypeTex(UTF8_DECODER.decode(bytes.subarray(start, end)));
	}

	let stream = bytes;
	if (bytes.length >= 3584) {
		const combined = new Uint8Array(1024);
		combined.set(bytes.subarray(2048, 2560), 0);
		combined.set(bytes.subarray(3072, 3584), 512);
		stream = combined;
	}

	const startMarkerIdx = findAsciiSequence(stream, "\x0f\x01\x02");
	if (startMarkerIdx === -1) {
		return "";
	}
	const [decoded] = parseMtefObjectList(stream, startMarkerIdx);
	return cleanMathTypeTex(decoded);
}

function decodeXmlEntities(text: string): string {
	return text
		.replace(/&amp;/g, "&")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&quot;/g, '"')
		.replace(/&apos;/g, "'")
		.replace(/<\/?u>/gi, "");
}

const INNER_OMML_TAG_REGEX = /<m:(?:d|sSup|sSub|sSubSup|f|rad)\b/;

export function convertOmmlToLatex(ommlXml: string): string {
	let xml = ommlXml;

	// Iteratively reduce innermost OMML structures from inside out
	for (let pass = 0; pass < 16; pass += 1) {
		const prev = xml;

		// Delimiters <m:d>...</m:d> -> (inner)
		xml = xml.replace(
			/<m:d\b[^>]*>((?:(?!<\/?m:d\b)[\s\S])*?)<\/m:d>/g,
			(match, inner: string) => {
				if (INNER_OMML_TAG_REGEX.test(inner)) {
					return match;
				}
				const dPr = inner.match(/<m:dPr\b[^>]*>([\s\S]*?)<\/m:dPr>/)?.[1] ?? "";
				const beg = dPr.match(/<m:begChr[^>]*m:val="([^"]*)"/)?.[1] ?? "(";
				const end = dPr.match(/<m:endChr[^>]*m:val="([^"]*)"/)?.[1] ?? ")";
				const elems = Array.from(
					inner.matchAll(/<m:e\b[^>]*>([\s\S]*?)<\/m:e>/g),
					(m) => m[1] ?? "",
				);
				return `${beg}${elems.join(", ")}${end}`;
			},
		);

		// Superscripts <m:sSup><m:e>base</m:e><m:sup>sup</m:sup></m:sSup>
		xml = xml.replace(
			/<m:sSup\b[^>]*>((?:(?!<\/?m:sSup\b)[\s\S])*?)<\/m:sSup>/g,
			(match, inner: string) => {
				if (INNER_OMML_TAG_REGEX.test(inner)) {
					return match;
				}
				const parts = inner.match(
					/<m:e\b[^>]*>([\s\S]*?)<\/m:e>[\s\S]*?<m:sup\b[^>]*>([\s\S]*?)<\/m:sup>/,
				);
				if (parts === null) {
					return match;
				}
				return `${parts[1] ?? ""}^{<m:t>${parts[2] ?? ""}</m:t>}`;
			},
		);

		// Subscripts <m:sSub><m:e>base</m:e><m:sub>sub</m:sub></m:sSub>
		xml = xml.replace(
			/<m:sSub\b[^>]*>((?:(?!<\/?m:sSub\b)[\s\S])*?)<\/m:sSub>/g,
			(match, inner: string) => {
				if (INNER_OMML_TAG_REGEX.test(inner)) {
					return match;
				}
				const parts = inner.match(
					/<m:e\b[^>]*>([\s\S]*?)<\/m:e>[\s\S]*?<m:sub\b[^>]*>([\s\S]*?)<\/m:sub>/,
				);
				if (parts === null) {
					return match;
				}
				return `${parts[1] ?? ""}_{<m:t>${parts[2] ?? ""}</m:t>}`;
			},
		);

		// Sub-superscripts <m:sSubSup>
		xml = xml.replace(
			/<m:sSubSup\b[^>]*>((?:(?!<\/?m:sSubSup\b)[\s\S])*?)<\/m:sSubSup>/g,
			(match, inner: string) => {
				if (INNER_OMML_TAG_REGEX.test(inner)) {
					return match;
				}
				const parts = inner.match(
					/<m:e\b[^>]*>([\s\S]*?)<\/m:e>[\s\S]*?<m:sub\b[^>]*>([\s\S]*?)<\/m:sub>[\s\S]*?<m:sup\b[^>]*>([\s\S]*?)<\/m:sup>/,
				);
				if (parts === null) {
					return match;
				}
				return `${parts[1] ?? ""}_{<m:t>${parts[2] ?? ""}</m:t>}^{<m:t>${parts[3] ?? ""}</m:t>}`;
			},
		);

		// Fractions <m:f><m:num>num</m:num><m:den>den</m:den></m:f>
		xml = xml.replace(
			/<m:f\b[^>]*>((?:(?!<\/?m:f\b)[\s\S])*?)<\/m:f>/g,
			(match, inner: string) => {
				if (INNER_OMML_TAG_REGEX.test(inner)) {
					return match;
				}
				const parts = inner.match(
					/<m:num\b[^>]*>([\s\S]*?)<\/m:num>[\s\S]*?<m:den\b[^>]*>([\s\S]*?)<\/m:den>/,
				);
				if (parts === null) {
					return match;
				}
				return `<m:t>\\dfrac{</m:t>${parts[1] ?? ""}<m:t>}{</m:t>${parts[2] ?? ""}<m:t>}</m:t>`;
			},
		);

		// Radicals <m:rad>...<m:e>rad</m:e></m:rad>
		xml = xml.replace(
			/<m:rad\b[^>]*>((?:(?!<\/?m:rad\b)[\s\S])*?)<\/m:rad>/g,
			(match, inner: string) => {
				if (INNER_OMML_TAG_REGEX.test(inner)) {
					return match;
				}
				const ePart = inner.match(/<m:e\b[^>]*>([\s\S]*?)<\/m:e>/)?.[1];
				if (ePart === undefined) {
					return match;
				}
				const degRaw = inner.match(/<m:deg\b[^>]*>([\s\S]*?)<\/m:deg>/)?.[1];
				const degClean =
					degRaw !== undefined
						? degRaw
								.replace(/<m:[^>]+>/g, "")
								.replace(/<\/m:[^>]+>/g, "")
								.trim()
						: "";
				if (degClean.length > 0) {
					return `<m:t>\\sqrt[${degClean}]{</m:t>${ePart}<m:t>}</m:t>`;
				}
				return `<m:t>\\sqrt{</m:t>${ePart}<m:t>}</m:t>`;
			},
		);

		if (xml === prev) {
			break;
		}
	}

	const stripped = xml
		.replace(/<m:[^>]+>/g, "")
		.replace(/<\/m:[^>]+>/g, "");
	return decodeXmlEntities(stripped)
		.replace(/[\u2212\u2013\u2014]/g, "-")
		.trim();
}

interface ParsedParagraph {
	readonly text: string;
	readonly imageMarkdowns: ReadonlyArray<string>;
}

function parseParagraphXml(
	pXml: string,
	relsMap: ReadonlyMap<string, string>,
	equationsByTarget: ReadonlyMap<string, string>,
	imageMarkdownByTarget: ReadonlyMap<string, string>,
): ParsedParagraph {
	const bodyXml = pXml.replace(/<w:pPr\b[\s\S]*?<\/w:pPr>/g, "");
	const images: Array<string> = [];
	const tokenRegex =
		/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab(?:\s[^>]*)?\/>|<w:br(?:\s[^>]*)?\/>|<w:object\b[\s\S]*?<\/w:object>|<w:drawing\b[\s\S]*?<\/w:drawing>|<w:pict\b[\s\S]*?<\/w:pict>|<m:oMath\b[\s\S]*?<\/m:oMath>/g;

	const parts: Array<string> = [];
	for (const match of bodyXml.matchAll(tokenRegex)) {
		const full = match[0] ?? "";
		if (full.startsWith("<w:tab")) {
			parts.push("\t");
		} else if (full.startsWith("<w:t")) {
			parts.push(decodeXmlEntities(match[1] ?? ""));
		} else if (full.startsWith("<w:br")) {
			parts.push("\n");
		} else if (full.startsWith("<w:object")) {
			const oleMatch = full.match(/<o:OLEObject[^>]*\br:id="([^"]+)"/);
			const rid = oleMatch?.[1];
			const target = rid !== undefined ? relsMap.get(rid) : undefined;
			const latex =
				target !== undefined ? equationsByTarget.get(target) : undefined;
			if (latex !== undefined && latex.length > 0) {
				parts.push(`$${latex}$`);
			}
		} else if (full.startsWith("<w:drawing") || full.startsWith("<w:pict")) {
			const ridMatches = Array.from(
				full.matchAll(/\br:(?:embed|id)="([^"]+)"/g),
				(m) => m[1] ?? "",
			);
			for (const rid of ridMatches) {
				const target = relsMap.get(rid);
				const imgMd =
					target !== undefined ? imageMarkdownByTarget.get(target) : undefined;
				if (imgMd !== undefined && !images.includes(imgMd)) {
					images.push(imgMd);
				}
			}
		} else if (full.startsWith("<m:oMath")) {
			const latex = convertOmmlToLatex(full);
			if (latex.length > 0) {
				parts.push(`$${latex}$`);
			}
		}
	}

	return {
		text: parts
			.join("")
			.replace(/[ \u00a0]+/g, " ")
			.trim(),
		imageMarkdowns: images,
	};
}

function parseTableCells(tblXml: string): ReadonlyArray<ReadonlyArray<string>> {
	const rows: Array<Array<string>> = [];
	for (const trMatch of tblXml.matchAll(/<w:tr\b[\s\S]*?<\/w:tr>/g)) {
		const trXml = trMatch[0] ?? "";
		const row: Array<string> = [];
		for (const tcMatch of trXml.matchAll(/<w:tc\b[\s\S]*?<\/w:tc>/g)) {
			const tcXml = tcMatch[0] ?? "";
			const cellText = Array.from(
				tcXml.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g),
				(m) => decodeXmlEntities(m[1] ?? ""),
			)
				.join("")
				.trim();
			row.push(cellText);
		}
		if (row.length > 0) {
			rows.push(row);
		}
	}
	return rows;
}

export function parseExpectedNumericAnswer(rawAnswer: string): number | null {
	return normalizeShortResponseNumber(rawAnswer);
}

function splitMcqOptionsFromLines(lines: ReadonlyArray<string>): {
	readonly stemLines: ReadonlyArray<string>;
	readonly options: ReadonlyMap<"A" | "B" | "C" | "D", string>;
} {
	const stemLines: Array<string> = [];
	const options = new Map<"A" | "B" | "C" | "D", string>();

	for (const line of lines) {
		const optionMarkers = Array.from(
			line.matchAll(/(?:^|\t|\s{2,})([ABCD])\.\s*/g),
		);
		if (optionMarkers.length > 0 && line.trimStart().match(/^[ABCD]\.\s*/)) {
			for (let i = 0; i < optionMarkers.length; i += 1) {
				const current = optionMarkers[i];
				if (current === undefined) {
					continue;
				}
				const letter = current[1] as "A" | "B" | "C" | "D";
				const contentStart = (current.index ?? 0) + current[0].length;
				const next = optionMarkers[i + 1];
				const contentEnd = next?.index ?? line.length;
				const optionText = line.slice(contentStart, contentEnd).trim();
				options.set(letter, optionText);
			}
		} else {
			stemLines.push(line.replace(/\t+/g, " ").trim());
		}
	}

	return { stemLines, options };
}

function detectSubjectFromHeader(
	headerText: string,
	questionSampleText = "",
): Subject {
	if (/vật\s*l[íý]/i.test(headerText)) {
		return "physics";
	}
	if (/h[óo]a\s*h[ọo]c/i.test(headerText)) {
		return "chemistry";
	}
	if (/sinh\s*h[ọo]c/i.test(headerText)) {
		return "biology";
	}
	if (/tin\s*h[ọo]c/i.test(headerText)) {
		return "informatics";
	}
	if (/c[ôo]ng\s*ngh[ệe]/i.test(headerText)) {
		return "technology";
	}
	if (/khoa\s*h[ọo]c\s*t[ựu]\s*nhi[êe]n/i.test(headerText)) {
		return "natural_science";
	}
	if (/\bto[áa]n\b/i.test(headerText)) {
		return "math";
	}
	if (
		/\b(hàm\s*số|cấp\s*số\s*cộng|cấp\s*số\s*nhân|đạo\s*hàm|tích\s*phân|nguyên\s*hàm|logarit|khối\s*chóp|khối\s*lăng\s*trụ|tiệm\s*cận|cực\s*trị)\b/i.test(
			questionSampleText,
		)
	) {
		return "math";
	}
	if (
		/\b(nguyên\s*tử\s*khối|phân\s*tử\s*khối|số\s*mol|dung\s*dịch|kết\s*tủa|este|amino\s*acid|carbohydrate|kim\s*loại\s*kiềm)\b/i.test(
			questionSampleText,
		)
	) {
		return "chemistry";
	}
	if (
		/\b(nhiễm\s*sắc\s*thể|di\s*truyền|quần\s*thể|hệ\s*sinh\s*thái|kiểu\s*gen|alen|phiên\s*mã|dịch\s*mã)\b/i.test(
			questionSampleText,
		)
	) {
		return "biology";
	}
	return "physics";
}

const HEADER_BOILERPLATE_LINE_REGEX =
	/^(?:họ[,\s]*tên\s*thí\s*sinh|số\s*báo\s*danh|\(?đề\s*(?:thi\s*)?có\s*\d+\s*trang\)?|thời\s*gian\s*làm\s*bài|không\s*kể\s*thời\s*gian|đề\s*chính\s*thức|mã\s*đề|(?:bài\s*thi|môn(?:\s*thi)?)\s*:)/i;

function extractExamTitleFromHeader(
	headerLines: ReadonlyArray<string>,
	codeNumber: string | undefined,
): string {
	const candidateLines = headerLines
		.map((line) => line.replace(/\.{3,}/g, "").trim())
		.filter(
			(line) =>
				line.length >= 4 && !HEADER_BOILERPLATE_LINE_REGEX.test(line),
		);

	const priorityTitleLines = candidateLines.filter((line) =>
		/\b(đề\s+thi|kỳ\s+thi|đề\s+kiểm\s+tra|đề\s+khảo\s+sát|đề\s+tham\s+khảo|đề\s+minh\s+họa|tốt\s+nghiệp\s+thpt)\b/i.test(
			line,
		),
	);
	const chosenLines =
		priorityTitleLines.length > 0
			? priorityTitleLines.slice(0, 2)
			: candidateLines.slice(0, 2);

	const baseTitle =
		chosenLines.length > 0
			? chosenLines.join(" — ")
			: "Đề thi thử THPT 2026";

	if (
		codeNumber !== undefined &&
		!new RegExp(`mã\\s*đề\\s*${codeNumber}`, "i").test(baseTitle)
	) {
		return `${baseTitle} — Mã đề ${codeNumber}`;
	}
	return baseTitle;
}

export function computeDeterministicExamId(input: {
	readonly subject: Subject;
	readonly title: string;
	readonly questions: ReadonlyArray<ExamQuestion>;
}): ExamId {
	const normalizedTitle = input.title.trim().toLowerCase().replace(/\s+/g, " ");
	const questionFingerprints = input.questions.map((q) => {
		const strippedPrompt = q.promptMarkdown
			.replace(/!\[([^\]]*)\]\([^)]+\)/g, "![$1]")
			.trim()
			.toLowerCase()
			.replace(/\s+/g, " ");
		return `${q.questionId}:${strippedPrompt}`;
	});
	const canonicalPayload = `${input.subject}|${normalizedTitle}|${questionFingerprints.join("|")}`;

	let hash = 0x811c9dc5;
	for (let i = 0; i < canonicalPayload.length; i += 1) {
		hash ^= canonicalPayload.charCodeAt(i);
		hash = Math.imul(hash, 0x01000193) >>> 0;
	}
	const hexDigest = (hash >>> 0).toString(16).padStart(8, "0");
	return ExamId.makeUnsafe(`exam-${input.subject}-${hexDigest}`);
}

function optionIndexToLetter(index: number): "A" | "B" | "C" | "D" {
	switch (index) {
		case 1:
			return "B";
		case 2:
			return "C";
		case 3:
			return "D";
		default:
			return "A";
	}
}

export function formatExamAnswerKeyText(exam: MockExam): string {
	const part1Entries: Array<string> = [];
	const part2Entries: Array<string> = [];
	const part3Entries: Array<string> = [];

	let p1Index = 0;
	let p2Index = 0;
	let p3Index = 0;

	for (const question of exam.questions) {
		ExamQuestion.match(question, {
			MultipleChoiceQuestion: (mcq) => {
				p1Index += 1;
				part1Entries.push(
					`${p1Index}.${optionIndexToLetter(mcq.correctOptionIndex)}`,
				);
			},
			TrueFalseClusterQuestion: (tf) => {
				p2Index += 1;
				const flags = tf.statements.map((s) => (s.isTrue ? "Đ" : "S")).join(" ");
				part2Entries.push(`Câu ${p2Index}: ${flags}`);
			},
			ShortResponseQuestion: (sr) => {
				p3Index += 1;
				part3Entries.push(`Câu ${p3Index}: ${sr.expectedNumericAnswer}`);
			},
		});
	}

	const sections: Array<string> = [];
	if (part1Entries.length > 0) {
		sections.push(`PHẦN I\n${part1Entries.join(" ")}`);
	}
	if (part2Entries.length > 0) {
		sections.push(`PHẦN II\n${part2Entries.join("\n")}`);
	}
	if (part3Entries.length > 0) {
		sections.push(`PHẦN III\n${part3Entries.join("\n")}`);
	}
	return sections.join("\n\n");
}

export function parseAnswerKeyText(rawText: string): ParsedAnswerKey {
	const part1 = new Map<number, "A" | "B" | "C" | "D">();
	const part2 = new Map<
		number,
		Readonly<Record<"a" | "b" | "c" | "d", boolean>>
	>();
	const part3 = new Map<number, number>();

	let currentSection: 1 | 2 | 3 = 1;
	const lines = rawText.split(/\r?\n/);

	for (const rawLine of lines) {
		const line = rawLine.trim();
		if (line.length === 0) {
			continue;
		}
		if (/^PHẦN\s+I\b/i.test(line)) {
			currentSection = 1;
			continue;
		}
		if (/^PHẦN\s+II\b/i.test(line)) {
			currentSection = 2;
			continue;
		}
		if (/^PHẦN\s+III\b/i.test(line)) {
			currentSection = 3;
			continue;
		}

		// Check if line is a True/False cluster line (e.g. "Câu 1: Đ Đ Đ S" or "1: Đ S Đ S" or "1. ĐĐĐS")
		const tfLineMatch = line.match(
			/^(?:Câu\s*)?(\d+)\s*[.:=-]?\s*([ĐDSđds])[\s,;-]*([ĐDSđds])[\s,;-]*([ĐDSđds])[\s,;-]*([ĐDSđds])$/i,
		);
		if (tfLineMatch !== null) {
			const qNum = Number.parseInt(tfLineMatch[1] ?? "1", 10);
			const toBool = (ch: string | undefined): boolean =>
				(ch ?? "").toUpperCase() === "Đ" || (ch ?? "").toUpperCase() === "D";
			part2.set(qNum, {
				a: toBool(tfLineMatch[2]),
				b: toBool(tfLineMatch[3]),
				c: toBool(tfLineMatch[4]),
				d: toBool(tfLineMatch[5]),
			});
			continue;
		}

		if (currentSection === 3) {
			for (const numPair of line.matchAll(
				/(?:^|[\s;|]+)(?:Câu\s*)?(\d+)\s*[.:=-]\s*([^;|]+?)(?=(?:[\s;|]+(?:Câu\s*)?\d+\s*[.:=-])|$)/giu,
			)) {
				const qNum = Number.parseInt(numPair[1] ?? "1", 10);
				const val = parseExpectedNumericAnswer(numPair[2] ?? "");
				if (val !== null) {
					part3.set(qNum, val);
				}
			}
			continue;
		}

		// Parse numbered MCQ pairs like "1.D", "2: A", "Câu 3. B", "4-C"
		const mcqPairs = Array.from(
			line.matchAll(/(?:Câu\s*)?(\d+)\s*[.:=-]?\s*([ABCD])\b/gi),
		);
		if (mcqPairs.length > 0 && currentSection === 1) {
			for (const pair of mcqPairs) {
				const qNum = Number.parseInt(pair[1] ?? "1", 10);
				const letter = (pair[2] ?? "A").toUpperCase() as "A" | "B" | "C" | "D";
				part1.set(qNum, letter);
			}
			continue;
		}

		// Fallback: sequence of standalone letters "D A B C ..." on a Phần I line
		if (currentSection === 1 && /^[ABCD](?:[\s,;]+[ABCD])*$/i.test(line)) {
			const letters = line.toUpperCase().split(/[\s,;]+/);
			letters.forEach((letter, idx) => {
				if (
					letter === "A" ||
					letter === "B" ||
					letter === "C" ||
					letter === "D"
				) {
					part1.set(idx + 1, letter);
				}
			});
		}
	}

	return { part1, part2, part3 };
}

export function applyAnswerKeyToExam(
	exam: MockExam,
	rawAnswerKeyText: string,
): MockExam {
	const parsed = parseAnswerKeyText(rawAnswerKeyText);
	let p1Index = 0;
	let p2Index = 0;
	let p3Index = 0;

	const updatedQuestions: Array<ExamQuestion> = exam.questions.map((question) =>
		ExamQuestion.match(question, {
			MultipleChoiceQuestion: (mcq): ExamQuestion => {
				p1Index += 1;
				const letter = parsed.part1.get(p1Index);
				if (letter === undefined) {
					return mcq;
				}
				return {
					...mcq,
					correctOptionIndex: letterToOptionIndex(letter),
					explanationMarkdown: mcq.explanationMarkdown.startsWith(
						"Đáp án đúng:",
					)
						? `Đáp án đúng: ${letter}.`
						: mcq.explanationMarkdown,
				};
			},
			TrueFalseClusterQuestion: (tf): ExamQuestion => {
				p2Index += 1;
				const flags = parsed.part2.get(p2Index);
				if (flags === undefined) {
					return tf;
				}
				const updatedStatements: TrueFalseClusterQuestion["statements"] = [
					{ ...tf.statements[0], isTrue: flags.a },
					{ ...tf.statements[1], isTrue: flags.b },
					{ ...tf.statements[2], isTrue: flags.c },
					{ ...tf.statements[3], isTrue: flags.d },
				];
				return {
					...tf,
					statements: updatedStatements,
					explanationMarkdown: tf.explanationMarkdown.startsWith("Đáp án:")
						? `Đáp án: a) ${flags.a ? "Đ" : "S"}, b) ${flags.b ? "Đ" : "S"}, c) ${flags.c ? "Đ" : "S"}, d) ${flags.d ? "Đ" : "S"}.`
						: tf.explanationMarkdown,
				};
			},
			ShortResponseQuestion: (sr): ExamQuestion => {
				p3Index += 1;
				const numericAnswer = parsed.part3.get(p3Index);
				if (numericAnswer === undefined) {
					return sr;
				}
				return {
					...sr,
					expectedNumericAnswer: numericAnswer,
					explanationMarkdown: sr.explanationMarkdown.startsWith("Đáp án:")
						? `Đáp án: ${numericAnswer}.`
						: sr.explanationMarkdown,
				};
			},
		}),
	);

	return {
		...exam,
		questions: updatedQuestions,
	};
}

function letterToOptionIndex(letter: "A" | "B" | "C" | "D"): 0 | 1 | 2 | 3 {
	switch (letter) {
		case "A":
			return 0;
		case "B":
			return 1;
		case "C":
			return 2;
		case "D":
			return 3;
	}
}

export const parseDocxMockExam = Effect.fn("DocxExamParser.parseDocxMockExam")(
	function* (
		bytes: Uint8Array,
		options?: ParseDocxMockExamOptions,
	) {
		const zipEntries = yield* unzipArchive(bytes);
		const documentXmlBytes = zipEntries.get("word/document.xml");
		if (documentXmlBytes === undefined) {
			return yield* new ExamParseError({
				format: "docx",
				reason: "MISSING_DOCUMENT_XML",
				message: "Tệp .docx thiếu thành phần word/document.xml.",
			});
		}
	const documentXml = UTF8_DECODER.decode(documentXmlBytes);

	const relsXmlBytes = zipEntries.get("word/_rels/document.xml.rels");
	const relsMap = new Map<string, string>();
	if (relsXmlBytes !== undefined) {
		const relsXml = UTF8_DECODER.decode(relsXmlBytes);
		for (const match of relsXml.matchAll(/<Relationship\b([^>]*)\/?>/g)) {
			const attrs = match[1] ?? "";
			const idMatch = /\bId="([^"]+)"/.exec(attrs);
			const targetMatch = /\bTarget="([^"]+)"/.exec(attrs);
			const id = idMatch?.[1];
			const target = targetMatch?.[1];
			if (id !== undefined && target !== undefined) {
				relsMap.set(id, target);
			}
		}
	}

	const equationsByTarget = new Map<string, string>();
	let equationCount = 0;
	for (const [entryPath, entryBytes] of zipEntries.entries()) {
		if (
			entryPath.startsWith("word/embeddings/") &&
			entryPath.endsWith(".bin")
		) {
			const relativeTarget = entryPath.slice("word/".length);
			const decoded = decodeMathTypeOleEquation(entryBytes);
			equationsByTarget.set(relativeTarget, decoded);
			equationCount += 1;
		}
	}

	const extractedImages: Array<DocxExtractedImage> = [];
	const imageMarkdownByTarget = new Map<string, string>();
	for (const [entryPath, entryBytes] of zipEntries.entries()) {
		if (
			entryPath.startsWith("word/media/") &&
			/\.(png|jpe?g|gif|webp)$/i.test(entryPath)
		) {
			const relativeTarget = entryPath.slice("word/".length);
			const fileName = entryPath.split("/").pop() ?? "figure.png";
			const ext = fileName.split(".").pop()?.toLowerCase() ?? "png";
			const mimeType =
				ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`;
			const dataUrl = `data:${mimeType};base64,${uint8ArrayToBase64(entryBytes)}`;
			extractedImages.push({
				path: entryPath,
				fileName,
				mimeType,
				bytes: entryBytes,
				dataUrl,
			});
			imageMarkdownByTarget.set(
				relativeTarget,
				`![Hình minh họa (${fileName})](${dataUrl})`,
			);
		}
	}

	const bodyMatch = documentXml.match(/<w:body>([\s\S]*?)<\/w:body>/);
	const bodyXml = bodyMatch?.[1] ?? documentXml;
	const blockRegex = /<w:p\b[\s\S]*?<\/w:p>|<w:tbl\b[\s\S]*?<\/w:tbl>/g;

	type DocZone =
		| "header"
		| "part1"
		| "part2"
		| "part3"
		| "answers"
		| "solutions";
	let zone: DocZone = "header";
	let solutionPart: 1 | 2 | 3 = 1;

	const headerLines: Array<string> = [];
	const part1Blocks: Array<{
		readonly number: number;
		readonly lines: Array<string>;
		readonly images: Array<string>;
	}> = [];
	const part2Blocks: Array<{
		readonly number: number;
		readonly lines: Array<string>;
		readonly images: Array<string>;
	}> = [];
	const part3Blocks: Array<{
		readonly number: number;
		readonly lines: Array<string>;
		readonly images: Array<string>;
	}> = [];
	const part3SharedContexts: Array<{
		readonly questionNumbers: ReadonlyArray<number>;
		readonly lines: Array<string>;
		readonly images: Array<string>;
	}> = [];

	const part1AnswerKey = new Map<number, "A" | "B" | "C" | "D">();
	const part2AnswerKey = new Map<
		number,
		Readonly<Record<"a" | "b" | "c" | "d", boolean>>
	>();
	const part3AnswerKey = new Map<number, string>();

	const part1Solutions = new Map<number, Array<string>>();
	const part2Solutions = new Map<number, Array<string>>();
	const part3Solutions = new Map<number, Array<string>>();
	let activeSolutionQuestionNumber: number | null = null;
	let activePart3SharedContext: {
		readonly questionNumbers: ReadonlyArray<number>;
		readonly lines: Array<string>;
		readonly images: Array<string>;
	} | null = null;

	for (const match of bodyXml.matchAll(blockRegex)) {
		const blockXml = match[0] ?? "";
		if (blockXml.startsWith("<w:tbl")) {
			if (zone === "header") {
				for (const pMatch of blockXml.matchAll(/<w:p\b[\s\S]*?<\/w:p>/g)) {
					const pText = Array.from(
						(pMatch[0] ?? "").matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g),
						(m) => decodeXmlEntities(m[1] ?? ""),
					)
						.join("")
						.replace(/\s+/g, " ")
						.trim();
					if (pText.length > 0) {
						headerLines.push(pText);
					}
				}
			} else if (zone === "answers") {
				const rows = parseTableCells(blockXml);
				const firstRow = rows[0] ?? [];
				const secondRow = rows[1] ?? [];
				if (
					firstRow[0]?.toLowerCase().includes("câu") &&
					secondRow[0]?.toLowerCase().includes("đáp án")
				) {
					const answerCells = secondRow
						.slice(1)
						.map((cell) => cell.trim())
						.filter((cell) => cell.length > 0);
					const isPart1Table =
						answerCells.length > 0 &&
						answerCells.every((cell) => /^[ABCD]$/i.test(cell));
					for (let c = 1; c < firstRow.length; c += 1) {
						const qNum = Number.parseInt(firstRow[c] ?? "", 10);
						const ans = (secondRow[c] ?? "").trim();
						if (!Number.isNaN(qNum) && ans.length > 0) {
							const upperAns = ans.toUpperCase();
							if (
								isPart1Table &&
								(upperAns === "A" ||
									upperAns === "B" ||
									upperAns === "C" ||
									upperAns === "D")
							) {
								part1AnswerKey.set(qNum, upperAns);
							} else {
								part3AnswerKey.set(qNum, ans);
							}
						}
					}
				} else if (
					firstRow[0]?.toLowerCase().includes("câu") &&
					firstRow[1]?.toLowerCase() === "a"
				) {
					for (let r = 1; r < rows.length; r += 1) {
						const row = rows[r] ?? [];
						const qNum = Number.parseInt(row[0] ?? "", 10);
						if (!Number.isNaN(qNum)) {
							part2AnswerKey.set(qNum, {
								a: (row[1] ?? "").toUpperCase().startsWith("Đ"),
								b: (row[2] ?? "").toUpperCase().startsWith("Đ"),
								c: (row[3] ?? "").toUpperCase().startsWith("Đ"),
								d: (row[4] ?? "").toUpperCase().startsWith("Đ"),
							});
						}
					}
				}
			}
			continue;
		}

		const parsed = parseParagraphXml(
			blockXml,
			relsMap,
			equationsByTarget,
			imageMarkdownByTarget,
		);
		const text = parsed.text;
		const plainText = text.replace(/\t+/g, " ").trim();

		if (/^ĐÁP ÁN THAM KHẢO/i.test(plainText)) {
			zone = "answers";
			continue;
		}
		if (/^LỜI GIẢI THAM KHẢO/i.test(plainText)) {
			zone = "solutions";
			solutionPart = 1;
			activeSolutionQuestionNumber = null;
			continue;
		}
		if (zone !== "answers" && zone !== "solutions") {
			if (/^PHẦN\s+I\b/i.test(plainText)) {
				zone = "part1";
				continue;
			}
			if (/^PHẦN\s+II\b/i.test(plainText)) {
				zone = "part2";
				continue;
			}
			if (/^PHẦN\s+III\b/i.test(plainText)) {
				zone = "part3";
				activePart3SharedContext = null;
				continue;
			}
		}

		if (zone === "header") {
			if (plainText.length > 0) {
				headerLines.push(plainText);
			}
			continue;
		}

		if (zone === "part1" || zone === "part2") {
			const targetBlocks = zone === "part1" ? part1Blocks : part2Blocks;
			const cauMatch = plainText.match(/^Câu\s+(\d+)\.\s*([\s\S]*)$/i);
			if (cauMatch !== null) {
				const qNum = Number.parseInt(cauMatch[1] ?? "1", 10);
				const rest = (cauMatch[2] ?? "").trim();
				targetBlocks.push({
					number: qNum,
					lines: rest.length > 0 ? [rest] : [],
					images: [...parsed.imageMarkdowns],
				});
			} else {
				const currentBlock = targetBlocks[targetBlocks.length - 1];
				if (currentBlock !== undefined) {
					if (text.length > 0) {
						currentBlock.lines.push(text);
					}
					for (const img of parsed.imageMarkdowns) {
						if (!currentBlock.images.includes(img)) {
							currentBlock.images.push(img);
						}
					}
				}
			}
			continue;
		}

		if (zone === "part3") {
			if (
				/^[-–—\s]*HẾT[-–—\s]*$/i.test(plainText) ||
				/^Giám thị không giải thích/i.test(plainText)
			) {
				continue;
			}
			const sharedMatch = plainText.match(
				/^Dùng thông tin sau cho câu\s+(\d+)\s+và\s+câu\s+(\d+)\s*:?\s*([\s\S]*)$/i,
			);
			if (sharedMatch !== null) {
				const q1 = Number.parseInt(sharedMatch[1] ?? "1", 10);
				const q2 = Number.parseInt(sharedMatch[2] ?? "2", 10);
				activePart3SharedContext = {
					questionNumbers: [q1, q2],
					lines: [plainText],
					images: [...parsed.imageMarkdowns],
				};
				part3SharedContexts.push(activePart3SharedContext);
				continue;
			}

			const cauMatch = plainText.match(/^Câu\s+(\d+)\.\s*([\s\S]*)$/i);
			if (cauMatch !== null) {
				activePart3SharedContext = null;
				const qNum = Number.parseInt(cauMatch[1] ?? "1", 10);
				const rest = (cauMatch[2] ?? "").trim();
				part3Blocks.push({
					number: qNum,
					lines: rest.length > 0 ? [rest] : [],
					images: [...parsed.imageMarkdowns],
				});
			} else if (activePart3SharedContext !== null) {
				if (plainText.length > 0) {
					activePart3SharedContext.lines.push(plainText);
				}
				for (const img of parsed.imageMarkdowns) {
					if (!activePart3SharedContext.images.includes(img)) {
						activePart3SharedContext.images.push(img);
					}
				}
			} else {
				const currentBlock = part3Blocks[part3Blocks.length - 1];
				if (currentBlock !== undefined) {
					if (plainText.length > 0) {
						currentBlock.lines.push(plainText);
					}
					for (const img of parsed.imageMarkdowns) {
						if (!currentBlock.images.includes(img)) {
							currentBlock.images.push(img);
						}
					}
				}
			}
			continue;
		}

		if (zone === "solutions") {
			if (/^Phần\s+I\b/i.test(plainText)) {
				solutionPart = 1;
				activeSolutionQuestionNumber = null;
				continue;
			}
			if (/^Phần\s+II\b/i.test(plainText)) {
				solutionPart = 2;
				activeSolutionQuestionNumber = null;
				continue;
			}
			if (/^Phần\s+III\b/i.test(plainText)) {
				solutionPart = 3;
				activeSolutionQuestionNumber = null;
				continue;
			}

			const targetMap =
				solutionPart === 1
					? part1Solutions
					: solutionPart === 2
						? part2Solutions
						: part3Solutions;

			const solCauMatch = plainText.match(/^Câu\s+(\d+)(?:\.|\b)\s*([\s\S]*)$/i);
			if (solCauMatch !== null) {
				const qNum = Number.parseInt(solCauMatch[1] ?? "1", 10);
				activeSolutionQuestionNumber = qNum;
				const rest = (solCauMatch[2] ?? "").trim();
				const lines: Array<string> = [];
				if (rest.length > 0) {
					lines.push(rest);
				}
				for (const img of parsed.imageMarkdowns) {
					lines.push(img);
				}
				targetMap.set(qNum, lines);
			} else if (activeSolutionQuestionNumber !== null) {
				const existing = targetMap.get(activeSolutionQuestionNumber) ?? [];
				if (plainText.length > 0) {
					existing.push(plainText);
				}
				for (const img of parsed.imageMarkdowns) {
					existing.push(img);
				}
				targetMap.set(activeSolutionQuestionNumber, existing);
			}
		}
	}

	const questions: Array<ExamQuestion> = [];

	// Build PHẦN I MultipleChoiceQuestions
	for (const block of part1Blocks) {
		const { stemLines, options: optionMap } = splitMcqOptionsFromLines(
			block.lines,
		);
		const promptParts = [...stemLines, ...block.images].filter(
			(s) => s.length > 0,
		);
		const explanationLines = part1Solutions.get(block.number) ?? [];
		const correctLetter = part1AnswerKey.get(block.number) ?? "A";
		const mcQuestion: MultipleChoiceQuestion = {
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe(`p1-cau-${block.number}`),
			promptMarkdown: promptParts.join("\n\n") || `Câu ${block.number}`,
			options: [
				optionMap.get("A") || "Phương án A",
				optionMap.get("B") || "Phương án B",
				optionMap.get("C") || "Phương án C",
				optionMap.get("D") || "Phương án D",
			],
			correctOptionIndex: letterToOptionIndex(correctLetter),
			explanationMarkdown:
				explanationLines.length > 0
					? explanationLines.join("\n\n")
					: `Đáp án đúng: ${correctLetter}.`,
		};
		questions.push(mcQuestion);
	}

	// Build PHẦN II TrueFalseClusterQuestions
	for (const block of part2Blocks) {
		const stemLines: Array<string> = [];
		const statementsByKey = new Map<"a" | "b" | "c" | "d", string>();
		let currentStmtKey: "a" | "b" | "c" | "d" | null = null;

		for (const rawLine of block.lines) {
			const cleanLine = rawLine.replace(/\t+/g, " ").trim();
			const stmtMatch = cleanLine.match(/^([abcd])\)\s*([\s\S]*)$/i);
			if (stmtMatch !== null) {
				const key = (stmtMatch[1] ?? "a").toLowerCase() as
					| "a"
					| "b"
					| "c"
					| "d";
				currentStmtKey = key;
				statementsByKey.set(key, (stmtMatch[2] ?? "").trim());
			} else if (currentStmtKey !== null) {
				const prev = statementsByKey.get(currentStmtKey) ?? "";
				statementsByKey.set(currentStmtKey, `${prev} ${cleanLine}`.trim());
			} else {
				stemLines.push(cleanLine);
			}
		}

		const promptParts = [...stemLines, ...block.images].filter(
			(s) => s.length > 0,
		);
		const answerFlags = part2AnswerKey.get(block.number) ?? {
			a: true,
			b: false,
			c: true,
			d: false,
		};
		const explanationLines = part2Solutions.get(block.number) ?? [];

		const tfQuestion: TrueFalseClusterQuestion = {
			_tag: "TrueFalseClusterQuestion",
			questionId: QuestionId.makeUnsafe(`p2-cau-${block.number}`),
			promptMarkdown: promptParts.join("\n\n") || `Câu ${block.number}`,
			statements: [
				{
					textMarkdown: statementsByKey.get("a") || "Phát biểu a)",
					isTrue: answerFlags.a,
				},
				{
					textMarkdown: statementsByKey.get("b") || "Phát biểu b)",
					isTrue: answerFlags.b,
				},
				{
					textMarkdown: statementsByKey.get("c") || "Phát biểu c)",
					isTrue: answerFlags.c,
				},
				{
					textMarkdown: statementsByKey.get("d") || "Phát biểu d)",
					isTrue: answerFlags.d,
				},
			],
			explanationMarkdown:
				explanationLines.length > 0
					? explanationLines.join("\n\n")
					: `Đáp án: a) ${answerFlags.a ? "Đ" : "S"}, b) ${answerFlags.b ? "Đ" : "S"}, c) ${answerFlags.c ? "Đ" : "S"}, d) ${answerFlags.d ? "Đ" : "S"}.`,
		};
		questions.push(tfQuestion);
	}

	// Build PHẦN III ShortResponseQuestions
	for (const block of part3Blocks) {
		const sharedContext = part3SharedContexts.find((ctx) =>
			ctx.questionNumbers.includes(block.number),
		);
		const contextParts =
			sharedContext !== undefined
				? [
						...sharedContext.lines.map((l) => `> ${l}`),
						...sharedContext.images,
					]
				: [];
		const promptParts = [
			...contextParts,
			...block.lines,
			...block.images,
		].filter((s) => s.length > 0);
		const rawAnswer = part3AnswerKey.get(block.number) ?? "0";
		const explanationLines = part3Solutions.get(block.number) ?? [];

		const srQuestion: ShortResponseQuestion = {
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe(`p3-cau-${block.number}`),
			promptMarkdown: promptParts.join("\n\n") || `Câu ${block.number}`,
			expectedNumericAnswer: parseExpectedNumericAnswer(rawAnswer) ?? 0,
			tolerance: 0.05,
			explanationMarkdown:
				explanationLines.length > 0
					? explanationLines.join("\n\n")
					: `Đáp án: ${rawAnswer}.`,
		};
		questions.push(srQuestion);
	}

	if (questions.length === 0) {
		return yield* new ExamParseError({
			format: "docx",
			reason: "NO_QUESTIONS_FOUND",
			message:
				"Tệp .docx không đúng định dạng đề thi THPT (không tìm thấy cấu trúc Phần I/II/III và câu hỏi hợp lệ).",
		});
	}

	const joinedHeader = headerLines.join(" | ");
	const questionSampleText = questions
		.slice(0, 6)
		.map((q) => q.promptMarkdown)
		.join(" ");
	const detectedSubject =
		options?.subject ??
		detectSubjectFromHeader(joinedHeader, questionSampleText);
	const durationMatch = joinedHeader.match(/(\d+)\s*phút/i);
	const durationMinutes =
		durationMatch?.[1] !== undefined
			? Number.parseInt(durationMatch[1], 10)
			: 50;
	const codeMatch = joinedHeader.match(/Mã đề[:\s]*(\d+)/i);
	const examTitle =
		options?.defaultSubjectTitle ??
		extractExamTitleFromHeader(headerLines, codeMatch?.[1]);

	const deterministicId = computeDeterministicExamId({
		subject: detectedSubject,
		title: examTitle,
		questions,
	});

	const hasCompleteAnswerKey =
		questions.length > 0 &&
		(part1Blocks.length === 0 || part1AnswerKey.size >= part1Blocks.length) &&
		(part2Blocks.length === 0 || part2AnswerKey.size >= part2Blocks.length) &&
		(part3Blocks.length === 0 || part3AnswerKey.size >= part3Blocks.length);

	const exam: MockExam = {
		examId:
			options?.examId !== undefined
				? ExamId.makeUnsafe(options.examId)
				: deterministicId,
		title: examTitle,
		stage: options?.stage ?? "high_school",
		gradeOrTrack: options?.gradeOrTrack ?? "12",
		subject: detectedSubject,
		durationSeconds: durationMinutes * 60,
		questions,
		hasOfficialAnswerKey: hasCompleteAnswerKey,
		version: 1,
	};

	return {
		exam,
		images: extractedImages,
		equationCount,
		hasCompleteAnswerKey,
	} satisfies DocxParsedExamResult;
});

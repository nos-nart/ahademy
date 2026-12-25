import * as NodeCrypto from "node:crypto"

export const DAEMON_BOOTSTRAP_WINDOW_MS = 12 * 60 * 60 * 1000

const TOKEN_PREFIX = "v1"
const VALID_LAUNCH_SECRET_HEX_RE = /^(?:[0-9a-fA-F]{2}){16,}$/

export const isValidLaunchSecretHex = (secretHex: string): boolean =>
	VALID_LAUNCH_SECRET_HEX_RE.test(secretHex)

const computeTokenForBucket = (secretHex: string, bucket: number): string => {
	if (!isValidLaunchSecretHex(secretHex)) {
		throw new RangeError(
			"Daemon bootstrap secret must be an even-length hex string of at least 32 hex characters."
		)
	}
	const hmac = NodeCrypto.createHmac("sha256", Buffer.from(secretHex, "hex"))
	hmac.update(`ahademy-daemon:v1:${bucket}`)
	return `${TOKEN_PREFIX}.${bucket}.${hmac.digest("hex")}`
}

export const generateLaunchSecretHex = (): string =>
	NodeCrypto.randomBytes(32).toString("hex")

export const deriveDaemonBootstrapToken = (
	secretHex: string,
	timestampMs: number
): string => {
	const bucket = Math.floor(timestampMs / DAEMON_BOOTSTRAP_WINDOW_MS)
	return computeTokenForBucket(secretHex, bucket)
}

export const verifyDaemonBootstrapToken = (
	secretHex: string,
	candidateToken: string,
	nowMs: number
): boolean => {
	if (!isValidLaunchSecretHex(secretHex)) {
		return false
	}
	const trimmed = candidateToken.trim()
	if (trimmed.length === 0) {
		return false
	}
	const parts = trimmed.split(".")
	if (parts.length !== 3 || parts[0] !== TOKEN_PREFIX) {
		return false
	}
	const bucket = Number(parts[1])
	if (!Number.isSafeInteger(bucket)) {
		return false
	}
	if (!Number.isFinite(nowMs)) {
		return false
	}
	const currentBucket = Math.floor(nowMs / DAEMON_BOOTSTRAP_WINDOW_MS)
	if (Math.abs(bucket - currentBucket) > 1) {
		return false
	}
	const expected = Buffer.from(computeTokenForBucket(secretHex, bucket), "utf8")
	const actual = Buffer.from(trimmed, "utf8")
	if (expected.length !== actual.length) {
		return false
	}
	return NodeCrypto.timingSafeEqual(expected, actual)
}

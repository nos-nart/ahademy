"use client";

import * as React from "react";
import {
	UploadCloud,
	FileIcon,
	FileText,
	ImageIcon,
	Film,
	Music,
	X,
	AlertCircle,
} from "lucide-react";
import { cn } from "../lib/utils";

export type FileMetadata = {
	name: string;
	size: number;
	type: string;
	url?: string | undefined;
	id: string;
};

export type FileWithPreview = {
	file: File | FileMetadata;
	id: string;
	preview?: string | undefined;
};

export type FileUploadOptions = {
	maxFiles?: number | undefined;
	maxSize?: number | undefined; // in bytes
	accept?: string | undefined;
	multiple?: boolean | undefined;
	disabled?: boolean | undefined;
	initialFiles?: FileMetadata[] | undefined;
	onFilesChange?: ((files: FileWithPreview[]) => void) | undefined;
	onFilesAdded?: ((addedFiles: FileWithPreview[]) => void) | undefined;
	onError?: ((errors: string[]) => void) | undefined;
};

export type FileUploadState = {
	files: FileWithPreview[];
	isDragging: boolean;
	errors: string[];
};

export type FileUploadActions = {
	addFiles: (files: FileList | File[]) => void;
	removeFile: (id: string) => void;
	clearFiles: () => void;
	clearErrors: () => void;
	handleDragEnter: (e: React.DragEvent<HTMLElement>) => void;
	handleDragLeave: (e: React.DragEvent<HTMLElement>) => void;
	handleDragOver: (e: React.DragEvent<HTMLElement>) => void;
	handleDrop: (e: React.DragEvent<HTMLElement>) => void;
	handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
	openFileDialog: () => void;
	getInputProps: (
		props?: React.InputHTMLAttributes<HTMLInputElement>,
	) => React.InputHTMLAttributes<HTMLInputElement> & {
		ref: React.RefObject<HTMLInputElement | null>;
	};
};

export const formatBytes = (bytes: number, decimals = 2): string => {
	if (bytes === 0) return "0 Bytes";
	const k = 1024;
	const dm = decimals < 0 ? 0 : decimals;
	const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB"];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return `${Number.parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

// --- Pure helpers (no hooks needed) ---

const previewUrlCache = new Map<string, string>();

function generateUniqueId(file: File | FileMetadata): string {
	return `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function validateFile(file: File | FileMetadata, accept: string, maxSize: number): string | null {
	if (file.size > maxSize) {
		return `File "${file.name}" exceeds the maximum size of ${formatBytes(maxSize)}.`;
	}

	if (accept !== "*") {
		const acceptedTypes = accept.split(",").map((t) => t.trim());
		const fileType = file.type || "";
		const extension = `.${file.name.split(".").pop() || ""}`.toLowerCase();

		const isAccepted = acceptedTypes.some((type) => {
			if (type.startsWith(".")) {
				return extension === type.toLowerCase();
			}
			if (type.endsWith("/*")) {
				const baseType = type.split("/")[0];
				return fileType.startsWith(`${baseType}/`);
			}
			return fileType === type;
		});

		if (!isAccepted) {
			return `File "${file.name}" is not an accepted file type.`;
		}
	}

	return null;
}

export function useFileUpload(
	options: FileUploadOptions = {},
): [FileUploadState, FileUploadActions] {
	const {
		maxFiles = Number.POSITIVE_INFINITY,
		maxSize = Number.POSITIVE_INFINITY,
		accept = "*",
		multiple = false,
		disabled = false,
		initialFiles = [],
		onFilesChange,
		onFilesAdded,
		onError,
	} = options;

	const [state, setState] = React.useState<FileUploadState>(() => ({
		files: initialFiles.map((file) => ({
			file,
			id: file.id,
			preview: file.url,
		})),
		isDragging: false,
		errors: [],
	}));

	const inputRef = React.useRef<HTMLInputElement | null>(null);
	const filesRef = React.useRef<FileWithPreview[]>(state.files);
	const createdObjectUrlsRef = React.useRef<Set<string>>(new Set());

	// Store consumer callbacks in refs for stable references (advanced-event-handler-refs)
	const onFilesChangeRef = React.useRef(onFilesChange);
	const onFilesAddedRef = React.useRef(onFilesAdded);
	const onErrorRef = React.useRef(onError);
	React.useEffect(() => {
		onFilesChangeRef.current = onFilesChange;
		onFilesAddedRef.current = onFilesAdded;
		onErrorRef.current = onError;
	});

	const revokeCachedPreview = React.useCallback((fileId: string) => {
		if (!createdObjectUrlsRef.current.delete(fileId)) {
			return;
		}
		const cachedUrl = previewUrlCache.get(fileId);
		if (cachedUrl) {
			URL.revokeObjectURL(cachedUrl);
		}
		previewUrlCache.delete(fileId);
	}, []);

	const revokeTrackedObjectUrls = React.useCallback(() => {
		for (const fileId of Array.from(createdObjectUrlsRef.current)) {
			revokeCachedPreview(fileId);
		}
	}, [revokeCachedPreview]);

	// Cleanup blob URLs on unmount to prevent memory leaks
	React.useEffect(() => {
		const trackedIds = createdObjectUrlsRef.current;
		return () => {
			for (const fileId of Array.from(trackedIds)) {
				revokeCachedPreview(fileId);
			}
		};
	}, [revokeCachedPreview]);

	const clearFiles = React.useCallback(() => {
		revokeTrackedObjectUrls();
		filesRef.current = [];
		if (inputRef.current) {
			inputRef.current.value = "";
		}
		setState((prev) => ({
			...prev,
			files: [],
			errors: [],
		}));
		onFilesChangeRef.current?.([]);
	}, [revokeTrackedObjectUrls]);

	const addFiles = React.useCallback(
		(newFiles: FileList | File[]) => {
			if (!newFiles || newFiles.length === 0 || disabled) return;

			const incoming = Array.from(newFiles);
			const hadFiles = filesRef.current.length > 0;

			if (!multiple && hadFiles) {
				revokeTrackedObjectUrls();
				filesRef.current = [];
			}

			const currentFiles = multiple ? filesRef.current : [];

			if (
				multiple &&
				maxFiles !== Number.POSITIVE_INFINITY &&
				currentFiles.length + incoming.length > maxFiles
			) {
				const maxErrors = [`You can only upload a maximum of ${maxFiles} files.`];
				setState((prev) => ({ ...prev, errors: maxErrors }));
				onErrorRef.current?.(maxErrors);
				if (inputRef.current) {
					inputRef.current.value = "";
				}
				return;
			}

			const errors: string[] = [];
			const validFiles: FileWithPreview[] = [];

			for (const file of incoming) {
				if (multiple) {
					const isDuplicate =
						currentFiles.some(
							(existing) =>
								existing.file.name === file.name &&
								existing.file.size === file.size,
						) ||
						validFiles.some(
							(added) =>
								added.file.name === file.name && added.file.size === file.size,
						);
					if (isDuplicate) continue;
				}

				const error = validateFile(file, accept, maxSize);
				if (error) {
					errors.push(error);
				} else {
					const id = generateUniqueId(file);
					let preview: string | undefined;
					if (file.type.startsWith("image/")) {
						const existingUrl = previewUrlCache.get(id);
						if (existingUrl) {
							URL.revokeObjectURL(existingUrl);
						}
						previewUrlCache.set(id, URL.createObjectURL(file));
						preview = previewUrlCache.get(id);
						createdObjectUrlsRef.current.add(id);
					}
					validFiles.push({
						file,
						id,
						preview,
					});
				}
			}

			if (validFiles.length > 0) {
				const nextFiles = multiple ? [...currentFiles, ...validFiles] : validFiles;
				filesRef.current = nextFiles;
				setState((prev) => ({
					...prev,
					files: nextFiles,
					errors,
				}));
				onFilesChangeRef.current?.(nextFiles);
				onFilesAddedRef.current?.(validFiles);
				if (errors.length > 0) {
					onErrorRef.current?.(errors);
				}
			} else if (errors.length > 0) {
				setState((prev) => ({
					...prev,
					...(!multiple && hadFiles ? { files: [] } : {}),
					errors,
				}));
				if (!multiple && hadFiles) {
					onFilesChangeRef.current?.([]);
				}
				onErrorRef.current?.(errors);
			} else if (!multiple && hadFiles) {
				setState((prev) => ({ ...prev, files: [], errors: [] }));
				onFilesChangeRef.current?.([]);
			}

			if (inputRef.current) {
				inputRef.current.value = "";
			}
		},
		[disabled, multiple, revokeTrackedObjectUrls, maxFiles, accept, maxSize],
	);

	const removeFile = React.useCallback(
		(id: string) => {
			revokeCachedPreview(id);
			const nextFiles = filesRef.current.filter((f) => f.id !== id);
			filesRef.current = nextFiles;
			setState((prev) => ({
				...prev,
				files: nextFiles,
				errors: [],
			}));
			onFilesChangeRef.current?.(nextFiles);
		},
		[revokeCachedPreview],
	);

	const clearErrors = React.useCallback(() => {
		setState((prev) => ({ ...prev, errors: [] }));
	}, []);

	const handleDragEnter = React.useCallback(
		(e: React.DragEvent<HTMLElement>) => {
			e.preventDefault();
			e.stopPropagation();
			if (!disabled) {
				setState((prev) => ({ ...prev, isDragging: true }));
			}
		},
		[disabled],
	);

	const handleDragLeave = React.useCallback((e: React.DragEvent<HTMLElement>) => {
		e.preventDefault();
		e.stopPropagation();
		if (e.currentTarget.contains(e.relatedTarget as Node)) return;
		setState((prev) => ({ ...prev, isDragging: false }));
	}, []);

	const handleDragOver = React.useCallback((e: React.DragEvent<HTMLElement>) => {
		e.preventDefault();
		e.stopPropagation();
	}, []);

	const handleDrop = React.useCallback(
		(e: React.DragEvent<HTMLElement>) => {
			e.preventDefault();
			e.stopPropagation();
			setState((prev) => ({ ...prev, isDragging: false }));
			if (disabled) return;

			if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
				if (!multiple) {
					const firstFile = e.dataTransfer.files[0];
					if (firstFile) {
						addFiles([firstFile]);
					}
				} else {
					addFiles(e.dataTransfer.files);
				}
			}
		},
		[disabled, multiple, addFiles],
	);

	const handleFileChange = React.useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			if (e.target.files && e.target.files.length > 0) {
				addFiles(e.target.files);
			}
		},
		[addFiles],
	);

	const openFileDialog = React.useCallback(() => {
		if (!disabled && inputRef.current) {
			inputRef.current.click();
		}
	}, [disabled]);

	const getInputProps = React.useCallback(
		(props: React.InputHTMLAttributes<HTMLInputElement> = {}) => {
			return {
				...props,
				type: "file" as const,
				onChange: handleFileChange,
				accept: props.accept || accept,
				multiple: props.multiple !== undefined ? props.multiple : multiple,
				disabled: props.disabled !== undefined ? props.disabled : disabled,
				ref: inputRef,
				className: "hidden",
				tabIndex: -1,
			};
		},
		[accept, multiple, disabled, handleFileChange],
	);

	// Memoize actions object to provide stable reference (rerender-memo)
	const actions = React.useMemo(
		() => ({
			addFiles,
			removeFile,
			clearFiles,
			clearErrors,
			handleDragEnter,
			handleDragLeave,
			handleDragOver,
			handleDrop,
			handleFileChange,
			openFileDialog,
			getInputProps,
		}),
		[
			addFiles,
			removeFile,
			clearFiles,
			clearErrors,
			handleDragEnter,
			handleDragLeave,
			handleDragOver,
			handleDrop,
			handleFileChange,
			openFileDialog,
			getInputProps,
		],
	);

	return [state, actions];
}

interface FileUploadContextValue {
	state: FileUploadState;
	actions: FileUploadActions;
	disabled?: boolean | undefined;
}

const FileUploadContext = React.createContext<FileUploadContextValue | null>(null);

export function useFileUploadContext() {
	const context = React.useContext(FileUploadContext);
	if (!context) {
		throw new Error("FileUpload compound components must be used within a <FileUpload> provider");
	}
	return context;
}

export type FileUploadProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onError"> &
	FileUploadOptions & {
		value?: FileWithPreview[];
	};

export function FileUpload({
	children,
	className,
	maxFiles,
	maxSize,
	accept,
	multiple,
	disabled,
	initialFiles,
	onFilesChange,
	onFilesAdded,
	onError,
	...props
}: FileUploadProps) {
	const [state, actions] = useFileUpload({
		maxFiles,
		maxSize,
		accept,
		multiple,
		disabled,
		initialFiles,
		onFilesChange,
		onFilesAdded,
		onError,
	});

	const contextValue = React.useMemo<FileUploadContextValue>(
		() => ({ state, actions, disabled }),
		[state, actions, disabled],
	);

	return (
		<FileUploadContext.Provider value={contextValue}>
			<div
				data-slot="file-upload"
				className={cn("flex flex-col gap-4 w-full", className)}
				{...props}
			>
				<input {...actions.getInputProps()} />
				{children}
			</div>
		</FileUploadContext.Provider>
	);
}

export type FileUploadDropzoneProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
	icon?: React.ReactNode;
	title?: React.ReactNode;
	description?: React.ReactNode;
};

export function FileUploadDropzone({
	className,
	children,
	icon,
	title = "Drop files here or click to browse",
	description = "Select single or multiple files to upload",
	...props
}: FileUploadDropzoneProps) {
	const { state, actions, disabled } = useFileUploadContext();

	return (
		<div
			role="button"
			aria-label={typeof title === "string" ? title : "Upload files"}
			aria-disabled={disabled}
			data-slot="file-upload-dropzone"
			data-dragging={state.isDragging}
			data-disabled={disabled}
			onClick={actions.openFileDialog}
			onDragEnter={actions.handleDragEnter}
			onDragLeave={actions.handleDragLeave}
			onDragOver={actions.handleDragOver}
			onDrop={actions.handleDrop}
			className={cn(
				"relative flex flex-col items-center justify-center gap-2 rounded border-2 border-dashed border-border bg-muted/20 p-6 text-center transition-colors duration-150 ease-out cursor-pointer select-none",
				"hover:border-primary-border hover:bg-muted/40",
				"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
				state.isDragging && "border-primary-border bg-primary/10",
				disabled && "cursor-not-allowed opacity-50 pointer-events-none",
				className,
			)}
			tabIndex={disabled ? -1 : 0}
			onKeyDown={(e) => {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					actions.openFileDialog();
				}
			}}
			{...props}
		>
			{children || (
				<>
					<div className="flex size-10 items-center justify-center rounded-full bg-background border-2 border-border elevate">
						{icon || <UploadCloud className="size-5 text-muted-foreground" />}
					</div>
					<div className="flex flex-col gap-1">
						<span className="text-sm font-semibold text-foreground">{title}</span>
						{description && <span className="text-xs text-muted-foreground">{description}</span>}
					</div>
				</>
			)}
		</div>
	);
}

export interface FileUploadTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export function FileUploadTrigger({
	className,
	children = "Browse files",
	...props
}: FileUploadTriggerProps) {
	const { actions, disabled } = useFileUploadContext();

	return (
		<button
			type="button"
			data-slot="file-upload-trigger"
			disabled={disabled}
			onClick={(e) => {
				e.stopPropagation();
				actions.openFileDialog();
			}}
			className={cn(
				"inline-flex items-center justify-center rounded text-sm font-medium border-2 border-border bg-background px-3 py-1.5 elevate transition-colors duration-150 ease-out hover:bg-accent hover:text-accent-foreground disabled:opacity-50 disabled:cursor-not-allowed",
				className,
			)}
			{...props}
		>
			{children}
		</button>
	);
}

export function FileUploadList({
	className,
	children,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	const { state } = useFileUploadContext();

	if (state.files.length === 0 && !children) {
		return null;
	}

	return (
		<div
			data-slot="file-upload-list"
			className={cn("flex flex-col gap-2 w-full", className)}
			{...props}
		>
			{children ||
				state.files.map((fileItem) => <FileUploadItem key={fileItem.id} file={fileItem} />)}
		</div>
	);
}

export function getFileIcon(fileName: string, mimeType?: string) {
	const ext = fileName.split(".").pop()?.toLowerCase() || "";
	if (
		mimeType?.startsWith("image/") ||
		["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext)
	) {
		return <ImageIcon className="size-4 text-primary" />;
	}
	if (mimeType?.startsWith("video/") || ["mp4", "webm", "mov", "mkv"].includes(ext)) {
		return <Film className="size-4 text-blue-500" />;
	}
	if (mimeType?.startsWith("audio/") || ["mp3", "wav", "ogg"].includes(ext)) {
		return <Music className="size-4 text-purple-500" />;
	}
	if (["pdf", "doc", "docx", "txt", "md"].includes(ext)) {
		return <FileText className="size-4 text-orange-500" />;
	}
	return <FileIcon className="size-4 text-muted-foreground" />;
}

export interface FileUploadItemProps extends React.HTMLAttributes<HTMLDivElement> {
	file: FileWithPreview;
}

export function FileUploadItem({ className, file, children, ...props }: FileUploadItemProps) {
	const { actions } = useFileUploadContext();

	return (
		<div
			data-slot="file-upload-item"
			className={cn(
				"relative flex items-center justify-between gap-3 rounded border-2 border-border bg-card p-3 elevate elevate-muted transition-[color,background-color,border-color,scale] duration-150 ease-out",
				className,
			)}
			{...props}
		>
			{children || (
				<>
					<div className="flex items-center gap-3 min-w-0">
						{file.preview ? (
							<img
								src={file.preview}
								alt={file.file.name}
								className="size-10 rounded border border-border object-cover shrink-0"
							/>
						) : (
							<div className="flex size-10 shrink-0 items-center justify-center rounded border border-border bg-muted">
								{getFileIcon(file.file.name, file.file.type)}
							</div>
						)}
						<div className="flex flex-col min-w-0">
							<span className="truncate text-sm font-medium text-foreground">{file.file.name}</span>
							<span className="text-xs text-muted-foreground">{formatBytes(file.file.size)}</span>
						</div>
					</div>
					<button
						type="button"
						aria-label={`Remove ${file.file.name}`}
						onClick={() => actions.removeFile(file.id)}
						className="flex size-7 items-center justify-center rounded-sm border border-transparent text-muted-foreground hover:border-border hover:bg-destructive hover:text-destructive-foreground transition-colors duration-150 ease-out"
					>
						<X className="size-4" />
					</button>
				</>
			)}
		</div>
	);
}

export function FileUploadErrors({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
	const { state } = useFileUploadContext();

	if (state.errors.length === 0) return null;

	return (
		<div
			data-slot="file-upload-errors"
			className={cn("flex flex-col gap-1 text-sm text-destructive", className)}
			{...props}
		>
			{state.errors.map((error) => (
				<div key={error} className="flex items-center gap-1.5 text-xs">
					<AlertCircle className="size-3.5 shrink-0" />
					<span>{error}</span>
				</div>
			))}
		</div>
	);
}

export const FileUploadCompound = Object.assign(FileUpload, {
	Root: FileUpload,
	Dropzone: FileUploadDropzone,
	Trigger: FileUploadTrigger,
	List: FileUploadList,
	Item: FileUploadItem,
	Errors: FileUploadErrors,
});

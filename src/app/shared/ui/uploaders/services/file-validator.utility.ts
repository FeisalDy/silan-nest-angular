import { UploadError, UploadFile } from '../models';

export interface ValidationOptions {
    readonly accept?: string;
    readonly maxSize?: number;
    readonly maxFiles?: number;
    readonly currentFileCount?: number;
}

export interface ValidationResult {
    readonly validFiles: File[];
    readonly errors: UploadError[];
}

/**
 * Pure utility functions for validating file constraints (size, accept type, file limit).
 */
export class FileValidatorUtility {
    /**
     * Validates a batch of raw File objects against configured constraints.
     */
    static validateFiles(files: File[], options: ValidationOptions): ValidationResult {
        const validFiles: File[] = [];
        const errors: UploadError[] = [];

        const acceptTypes = options.accept
            ? options.accept.split(',').map((s) => s.trim().toLowerCase())
            : [];
        const currentCount = options.currentFileCount ?? 0;
        const maxFiles = options.maxFiles;

        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            if (maxFiles !== undefined && currentCount + validFiles.length >= maxFiles) {
                errors.push({
                    code: 'MAX_FILES_EXCEEDED',
                    message: `Maximum file limit of ${maxFiles} reached.`,
                    details: { filename: file.name },
                });
                continue;
            }

            if (options.maxSize !== undefined && file.size > options.maxSize) {
                errors.push({
                    code: 'FILE_TOO_LARGE',
                    message: `File "${file.name}" exceeds maximum allowed size of ${this.formatBytes(options.maxSize)}.`,
                    details: { filename: file.name, size: file.size, maxSize: options.maxSize },
                });
                continue;
            }

            if (acceptTypes.length > 0 && !this.isAcceptedType(file, acceptTypes)) {
                errors.push({
                    code: 'INVALID_FILE_TYPE',
                    message: `File "${file.name}" is not an accepted file type (${options.accept}).`,
                    details: { filename: file.name, type: file.type },
                });
                continue;
            }

            validFiles.push(file);
        }

        return { validFiles, errors };
    }

    /**
     * Creates an UploadFile model object from a native File handle.
     */
    static createUploadFile(
        file: File,
        initialStatus: UploadFile['status'] = 'idle',
        error?: UploadError,
    ): UploadFile {
        return {
            id: this.generateUniqueId(),
            nativeFile: file,
            name: file.name,
            size: file.size,
            type: file.type || this.extractExtension(file.name),
            status: initialStatus,
            error,
        };
    }

    /**
     * Utility to format bytes into readable strings (e.g., 10 MB).
     */
    static formatBytes(bytes: number, decimals = 2): string {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
    }

    private static isAcceptedType(file: File, acceptList: string[]): boolean {
        const fileName = file.name.toLowerCase();
        const fileType = file.type.toLowerCase();

        return acceptList.some((pattern) => {
            if (pattern.startsWith('.')) {
                return fileName.endsWith(pattern);
            }
            if (pattern.endsWith('/*')) {
                const baseType = pattern.split('/')[0];
                return fileType.startsWith(`${baseType}/`);
            }
            return fileType === pattern;
        });
    }

    private static extractExtension(filename: string): string {
        const parts = filename.split('.');
        return parts.length > 1 ? `.${parts.pop()}` : 'unknown';
    }

    private static generateUniqueId(): string {
        if (typeof crypto !== 'undefined' && crypto.randomUUID) {
            return crypto.randomUUID();
        }
        return `file-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }
}

export type UploadErrorCode =
    | 'FILE_TOO_LARGE'
    | 'INVALID_FILE_TYPE'
    | 'MAX_FILES_EXCEEDED'
    | 'HTTP_ERROR'
    | 'NETWORK_ERROR'
    | 'ABORTED'
    | 'UNKNOWN_ERROR';

export interface UploadError {
    readonly code: UploadErrorCode;
    readonly message: string;
    readonly details?: Record<string, unknown>;
}

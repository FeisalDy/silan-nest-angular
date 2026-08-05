export interface UploadProgress {
    readonly percentage: number;
    readonly bytesTransferred: number;
    readonly totalBytes: number;
    readonly speedBytesPerSecond?: number;
    readonly estimatedRemainingSeconds?: number;
}

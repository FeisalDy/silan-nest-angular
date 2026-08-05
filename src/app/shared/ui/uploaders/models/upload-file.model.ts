import { UploadError } from './upload-error.model';
import { UploadProgress } from './upload-progress.model';
import { UploadStatus } from './upload-status.model';

export interface UploadFile {
    readonly id: string;
    readonly nativeFile: File;
    readonly name: string;
    readonly size: number;
    readonly type: string;
    readonly status: UploadStatus;
    readonly progress?: UploadProgress;
    readonly error?: UploadError;
    readonly remoteUrl?: string;
}

import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type YouTubeStatus = {
    __kind__: "notConnected";
    notConnected: null;
} | {
    __kind__: "connected";
    connected: null;
} | {
    __kind__: "uploaded";
    uploaded: {
        url: string;
        videoId: string;
    };
} | {
    __kind__: "uploadInProgress";
    uploadInProgress: null;
};
export interface Release {
    id: string;
    title: string;
    owner: Principal;
    description: string;
    artwork?: ExternalBlob;
    youtubeStatus: YouTubeStatus;
    audioFiles: Array<ExternalBlob>;
    artist: string;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addArtwork(releaseId: string, blob: ExternalBlob): Promise<void>;
    addAudioFile(releaseId: string, blob: ExternalBlob): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createRelease(id: string, title: string, description: string, artist: string): Promise<void>;
    deleteRelease(id: string): Promise<void>;
    getAllReleases(): Promise<Array<Release>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getRelease(id: string): Promise<Release>;
    getReleasesByYouTubeStatus(): Promise<Array<Release>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateYouTubeStatus(releaseId: string, status: YouTubeStatus): Promise<void>;
}

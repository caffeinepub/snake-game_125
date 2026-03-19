import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Score {
    name: string;
    distance: bigint;
}
export interface backendInterface {
    getTop10Scores(): Promise<Array<Score>>;
    submitScore(name: string, distance: bigint): Promise<void>;
}

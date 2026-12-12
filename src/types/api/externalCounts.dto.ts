export type ExternalCueCounts = {
    respondents: number;
    responses: Record<string, number>; // normalised response -> respondents
};
export type ExternalCounts = Record<string, ExternalCueCounts>; // keyed by normalised cue
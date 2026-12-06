import type { SinglishScoreBand } from "src/utils/logic/resultsLogic";

// Touch-first devices (phones, tablets) keep the original emoji.
const isTouchDevice = (): boolean =>
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(pointer: coarse)").matches);

export const getBandEmoji = (band: SinglishScoreBand): string =>
    !isTouchDevice() && band.desktopEmoji ? band.desktopEmoji : band.emoji;
export const USE_EXTERNAL_COUNTS =
    process.env.REACT_APP_USE_EXTERNAL_COUNTS === "true";

export const normalizeCueKey = (word: string): string =>
    word.trim().toLocaleLowerCase();
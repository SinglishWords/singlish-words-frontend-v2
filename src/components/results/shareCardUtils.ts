import { toBlob } from "html-to-image";

const EXPORT_PIXEL_RATIO = 3;

// iOS browsers (all WebKit) and desktop Safari.
const isWebKit = (): boolean => {
    const ua = navigator.userAgent;
    const isIOS =
        /iP(hone|ad|od)/.test(ua) ||
        (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
    const isDesktopSafari = /^((?!chrome|android).)*safari/i.test(ua);
    return isIOS || isDesktopSafari;
};

// Make sure the logo and QR code are fully decoded before capturing.
const waitForImages = async (element: HTMLElement) => {
    const images = Array.from(element.querySelectorAll("img"));

    await Promise.all(
        images.map(async image => {
            try {
                if (typeof image.decode === "function") await image.decode();
            } catch {
                // A broken image should not block the export.
            }
        })
    );
};

export const exportCardAsPng = async (
    element: HTMLElement
): Promise<Blob> => {
    try {
        await document.fonts?.ready;
        await waitForImages(element);

        const options = {
            pixelRatio: EXPORT_PIXEL_RATIO,
            cacheBust: true,
            width: element.offsetWidth,
            height: element.offsetHeight,
            style: { transform: "none", margin: "0" },
        };

        // Safari draws images only on the second pass, so do one and discard it.
        if (isWebKit()) {
            await toBlob(element, options);
        }

        const blob = await toBlob(element, options);

        if (!blob) {
            throw new Error("Image generation returned an empty Blob.");
        }

        return blob;
    } catch (error) {
        console.error("html-to-image export failed:", error);
        throw error;
    }
};

// Download the generated PNG.
export const downloadBlob = (blob: Blob, fileName: string) => {
    const objectUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = fileName;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Give the browser time to start the download before releasing the URL.
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
};

// Copies text with the Clipboard API when available (HTTPS), otherwise
// falls back to the older execCommand route so it also works on http.
export const copyTextToClipboard = async (text: string): Promise<void> => {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.opacity = "0";
    textarea.style.fontSize = "16px"; // avoids iOS zoom on focus

    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);

    const succeeded = document.execCommand("copy");
    document.body.removeChild(textarea);

    if (!succeeded) {
        throw new Error("The browser rejected the copy command.");
    }
};
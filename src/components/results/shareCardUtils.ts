import { toBlob } from "html-to-image";

// Export size is the card's layout size x pixelRatio: 360x640 -> 1080x1920,
// the native Instagram Story resolution.
const EXPORT_PIXEL_RATIO = 3;

// Convert the contribution card DOM element directly into a PNG Blob.
export const exportCardAsPng = async (
    element: HTMLElement
): Promise<Blob> => {
    try {
        // Make sure web fonts are loaded so text is measured and drawn correctly.
        await document.fonts?.ready;

        const blob = await toBlob(element, {
            pixelRatio: EXPORT_PIXEL_RATIO,
            cacheBust: true,
            // offsetWidth/Height are layout sizes, unaffected by CSS transforms.
            width: element.offsetWidth,
            height: element.offsetHeight,
            // Never inherit a preview transform or margin into the image.
            style: { transform: "none", margin: "0" },
        });

        // toBlob can return null if image generation fails.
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
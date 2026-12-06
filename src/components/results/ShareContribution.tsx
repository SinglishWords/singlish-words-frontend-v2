import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Button, Stack, Typography, Snackbar } from "@mui/material";

import {
    ContributionCard,
    CARD_WIDTH,
    CARD_HEIGHT,
} from "./ContributionCard";
import {
    exportCardAsPng,
    downloadBlob,
    copyTextToClipboard,
} from "./shareCardUtils";

import type { SinglishScore } from "src/utils/logic/resultsLogic";

type ShareContributionProps = {
    singlishScore: SinglishScore | null;
    isScoreUnavailable?: boolean;
    associationsContributed: number;
    cueWordsExplored: number;
};

const MOBILE_SCALE = 0.85;

const SHARE_URL = "https://singlishwords.nus.edu.sg/";
const FILE_NAME = "my-singlishwords-instagram-story.png";
const SHARE_TEXT = `Think your Singlish is better than mine? Play the 5-minute game: ${SHARE_URL}`;

const ShareContribution = ({
    singlishScore,
    isScoreUnavailable,
    associationsContributed,
    cueWordsExplored,
}: ShareContributionProps) => {
    // Points at the unscaled card, so the export never includes preview scaling.
    const cardRef = useRef<HTMLDivElement>(null);

    // The finished PNG, rendered ahead of time so a tap can share instantly.
    const [imageBlob, setImageBlob] = useState<Blob | null>(null);
    const [renderFailed, setRenderFailed] = useState(false);

    const [isWorking, setIsWorking] = useState(false);
    const [isCopied, setIsCopied] = useState(false);

    // Use the phone's share menu only on touch-first devices whose browser
    // can share image files (needs HTTPS). Everything else downloads.
    const canShareImage = useMemo(() => {
        if (typeof navigator === "undefined") return false;
        if (typeof navigator.canShare !== "function") return false;
        if (!window.matchMedia?.("(pointer: coarse)").matches) return false;

        try {
            const probe = new File([""], FILE_NAME, { type: "image/png" });
            return navigator.canShare({ files: [probe] });
        } catch {
            return false;
        }
    }, []);

    // Render the PNG in the background whenever the card content is ready.
    useEffect(() => {
        if (!singlishScore) return;

        let cancelled = false;
        setImageBlob(null);
        setRenderFailed(false);

        // Short delay lets layout and fonts settle before capturing.
        const timer = window.setTimeout(async () => {
            if (!cardRef.current) return;

            try {
                const blob = await exportCardAsPng(cardRef.current);
                if (!cancelled) setImageBlob(blob);
            } catch (error) {
                console.error("Failed to pre-render contribution card:", error);
                if (!cancelled) setRenderFailed(true);
            }
        }, 300);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [singlishScore, associationsContributed, cueWordsExplored]);

    const handleCopyLink = async () => {
        try {
            await copyTextToClipboard(SHARE_URL);
            setIsCopied(true);
        } catch (error) {
            console.error("Failed to copy study link:", error);
            alert("Unable to copy the link. Please copy it manually.");
        }
    };

    const handleShareOrDownload = async () => {
        // Phone: open the share menu straight from the tap. No await before
        // navigator.share, or Safari may reject it as not user-initiated.
        if (canShareImage && imageBlob) {
            const file = new File([imageBlob], FILE_NAME, {
                type: "image/png",
            });

            try {
                await navigator.share({ files: [file], text: SHARE_TEXT });
            } catch (error) {
                // The person closed the share menu: nothing to do.
                if ((error as DOMException).name === "AbortError") return;

                // Anything else: give them the image as a download instead.
                console.error("Share failed, downloading instead:", error);
                downloadBlob(imageBlob, FILE_NAME);
            }
            return;
        }

        // Desktop, or the share menu is not available: download.
        try {
            setIsWorking(true);

            const blob =
                imageBlob ?? (await exportCardAsPng(cardRef.current!));

            downloadBlob(blob, FILE_NAME);
        } catch (error) {
            console.error("Failed to export contribution card:", error);

            const errorMessage =
                error instanceof Error ? error.message : String(error);

            alert(`Unable to generate your card: ${errorMessage}`);
        } finally {
            setIsWorking(false);
        }
    };

    const isPreparing = Boolean(singlishScore) && !imageBlob && !renderFailed;

    const buttonLabel = isWorking
        ? "Generating image..."
        : isPreparing
            ? "Preparing image..."
            : canShareImage
                ? "Share"
                : "Download card";

    return (
        <Box sx={{ width: "100%" }}>
            <Stack spacing={3} alignItems="center">
                <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h5" fontWeight={700}>
                        Share your contribution
                    </Typography>

                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                        Show your Singlish score and invite others to
                        participate.
                    </Typography>
                </Box>

                {/* Preview: this wrapper is scaled; the card inside is not. */}
                <Box
                    sx={{
                        width: {
                            xs: CARD_WIDTH * MOBILE_SCALE,
                            sm: CARD_WIDTH,
                        },
                        height: {
                            xs: CARD_HEIGHT * MOBILE_SCALE,
                            sm: CARD_HEIGHT,
                        },
                        overflow: "hidden",
                        flexShrink: 0,
                    }}
                >
                    <Box
                        sx={{
                            width: CARD_WIDTH,
                            height: CARD_HEIGHT,
                            transform: {
                                xs: `scale(${MOBILE_SCALE})`,
                                sm: "none",
                            },
                            transformOrigin: "top left",
                        }}
                    >
                        <Box
                            ref={cardRef}
                            sx={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
                        >
                            <ContributionCard
                                singlishScore={singlishScore}
                                isScoreUnavailable={isScoreUnavailable}
                                associationsContributed={associationsContributed}
                                cueWordsExplored={cueWordsExplored}
                            />
                        </Box>
                    </Box>
                </Box>

                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    sx={{ width: "100%", maxWidth: 360 }}
                >
                    <Button
                        variant="contained"
                        onClick={handleShareOrDownload}
                        disabled={!singlishScore || isWorking || isPreparing}
                        fullWidth
                    >
                        {buttonLabel}
                    </Button>

                    <Button
                        variant="outlined"
                        onClick={handleCopyLink}
                        fullWidth
                    >
                        {isCopied ? "Link copied!" : "Copy link"}
                    </Button>
                </Stack>

                <Snackbar
                    open={isCopied}
                    autoHideDuration={2500}
                    onClose={() => setIsCopied(false)}
                    message="SinglishWords link copied to clipboard!"
                    anchorOrigin={{
                        vertical: "bottom",
                        horizontal: "center",
                    }}
                />
            </Stack>
        </Box>
    );
};

export default ShareContribution;
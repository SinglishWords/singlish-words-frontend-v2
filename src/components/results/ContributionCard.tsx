import { Box, Stack, Typography } from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

import NUSLogo from "src/assets/images/National_University_of_Singapore-Logo.wine.png";
import SWOSWQR from "src/assets/images/SWOSW_QR.png";
import type { SinglishScore } from "src/utils/logic/resultsLogic";
import { getBandEmoji } from "src/utils/logic/bandEmoji";

// Instagram Story at 1x; exported at 3x = 1080 x 1920.
export const CARD_WIDTH = 360;
export const CARD_HEIGHT = 640;

const CARD_THEME = {
    background: "#E6F0F8", // light azure
    panel: "#FFFFFF",      // was #FFF6EA (light orange); trying white
    line: "#C5D9EA",
} as const;

// Secondary text; passes 4.5:1 on the azure card and white panels.
const MUTED_TEXT = "#4A6D8C";

const SURVEY_URL = "https://singlishwords.nus.edu.sg/";

const PANEL_RADIUS = "14px";

type ContributionCardProps = {
    singlishScore: SinglishScore | null;
    isScoreUnavailable?: boolean;
    associationsContributed: number;
    cueWordsExplored: number;
};

const QrCode = ({ size }: { size: number }) => (
    <Box
        component="img"
        src={SWOSWQR}
        alt="QR code linking to the Singlish Words study website"
        sx={{
            width: size,
            height: size,
            flexShrink: 0,
            display: "block",
            objectFit: "contain",
            boxSizing: "border-box",
            p: "3px",
            bgcolor: "#FFFFFF",
            border: `1px solid ${CARD_THEME.line}`,
            borderRadius: "6px",
        }}
    />
);

const EMOJI_FONTS =
    '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

const ScoreBlock = ({
    score,
    isScoreUnavailable = false,
}: {
    score: SinglishScore | null;
    isScoreUnavailable?: boolean;
}) => {
    const center = { textAlign: "center" as const };
    const smallText = {
        ...center,
        fontSize: 20,
        fontWeight: 300,
        lineHeight: 1.2,
    };

    return (
        <Box
            role={score ? "img" : undefined}
            aria-label={
                score
                    ? `I am ${score.score}% Singlish. ${score.band.comment}`
                    : undefined
            }
            sx={{
                flexShrink: 0, // height follows the content, not the card
                bgcolor: CARD_THEME.panel,
                borderRadius: PANEL_RADIUS,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                rowGap: 2, // score group -> comment
                px: 2,
                py: 2,
            }}
        >
            {score ? (
                <>
                    <Box>
                        <Typography sx={smallText}>I am</Typography>

                        <Typography
                            sx={{
                                ...center,
                                fontSize: 72,
                                fontWeight: 800,
                                lineHeight: 1,
                                my: 1,
                            }}
                        >
                            {score.score}%
                        </Typography>

                        <Typography sx={smallText}>Singlish</Typography>
                    </Box>

                    <Typography
                        sx={{
                            ...center,
                            fontSize: 26,
                            fontWeight: 800,
                            lineHeight: 1.2,
                        }}
                    >
                        {score.band.comment}{" "}
                        <span
                            style={{
                                fontFamily: EMOJI_FONTS,
                                fontWeight: 400,
                            }}
                        >
                            {getBandEmoji(score.band)}
                        </span>
                    </Typography>
                </>
            ) : (
                <Typography
                    sx={{ ...center, fontSize: 13, color: MUTED_TEXT }}
                >
                    {isScoreUnavailable
                        ? "Your Singlish score is unavailable right now."
                        : "Calculating your Singlish score…"}
                </Typography>
            )}
        </Box>
    );
};

export const ContributionCard = ({
    singlishScore,
    isScoreUnavailable,
    associationsContributed,
    cueWordsExplored,
}: ContributionCardProps) => {
    return (
        <Box
            sx={{
                width: CARD_WIDTH,
                height: CARD_HEIGHT,
                boxSizing: "border-box",
                overflow: "hidden",
                position: "relative",
                // Extra top/bottom room for Instagram's own UI overlays.
                px: "18px",
                pt: "72px",
                pb: "88px",
                display: "flex",
                flexDirection: "column",
                // Spare height becomes even spacing between the sections.
                justifyContent: "space-between",
                gap: 1, // minimum gap
                background: CARD_THEME.background,
                color: "#003D7C",
                fontFamily: '"Poppins", Roboto, Arial, sans-serif',
                "& .MuiTypography-root": { fontFamily: "inherit" },
            }}
        >
            {/* NUS and study identity */}
            <Stack
                direction="row"
                alignItems="center"
                spacing={1.2}
                sx={{ minHeight: 40, flexShrink: 0 }}
            >
                <Box
                    component="img"
                    src={NUSLogo}
                    alt="National University of Singapore"
                    sx={{
                        width: 58,
                        height: 37,
                        objectFit: "contain",
                        flexShrink: 0,
                    }}
                />

                <Box
                    sx={{
                        width: "1px",
                        height: 32,
                        bgcolor: "#B7D0E5",
                        flexShrink: 0,
                    }}
                />

                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        sx={{
                            fontSize: 12,
                            fontWeight: 700,
                            lineHeight: 1.15,
                            color: "#003D7C",
                        }}
                    >
                        A Small World of Singlish Words
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: 9,
                            fontWeight: 400,
                            lineHeight: 1.2,
                            mt: 0.3,
                        }}
                    >
                        A Word Association Study
                    </Typography>
                </Box>
            </Stack>

            <Typography
                sx={{
                    fontSize: 16,
                    fontWeight: 700,
                    flexShrink: 0,
                }}
            >
                I helped grow the Singlish word map!
            </Typography>

            {/* Participant contribution statistics */}
            <Box
                sx={{
                    bgcolor: CARD_THEME.panel,
                    borderRadius: PANEL_RADIUS,
                    px: 2,
                    py: 2,
                    flexShrink: 0,
                }}
            >
                <Stack direction="row" alignItems="center" spacing={2}>
                    <Typography
                        sx={{
                            fontSize: 44,
                            fontWeight: 700,
                            lineHeight: 1,
                            flexShrink: 0,
                        }}
                    >
                        {associationsContributed}
                    </Typography>

                    <Box
                        sx={{
                            width: "1px",
                            height: 43,
                            bgcolor: "#B7D0E5",
                            flexShrink: 0,
                        }}
                    />

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                            sx={{
                                fontSize: 14,
                                fontWeight: 700,
                                lineHeight: 1.2,
                                whiteSpace: "nowrap",
                            }}
                        >
                            associations contributed
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: 11,
                                color: MUTED_TEXT,
                                mt: 0.4,
                            }}
                        >
                            Across {cueWordsExplored} cue words
                        </Typography>
                    </Box>
                </Stack>
            </Box>

            {/* Singlish score */}
            <ScoreBlock
                score={singlishScore}
                isScoreUnavailable={isScoreUnavailable}
            />

            {/* Closing message + QR */}
            <Stack
                direction="row"
                alignItems="center"
                spacing={1.5}
                sx={{ flexShrink: 0 }}
            >
                <QrCode size={64} />

                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                        sx={{ fontSize: 12.5, fontWeight: 700, lineHeight: 1.2, textAlign: "left" }}
                    >
                        Think your Singlish better than mine?
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: 10.5,
                            fontWeight: 400,
                            lineHeight: 1.35,
                            mt: 0.35,
                            textAlign: "left"
                        }}
                    >
                        Play the 5-minute game for yourself
                    </Typography>

                    <Box
                        sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.75,
                            mt: 0.75,
                            bgcolor: "#003D7C",
                            color: "#FFFFFF",
                            borderRadius: "999px",
                            pl: 1.25,
                            pr: 0.5,
                            py: 0.5,
                        }}
                    >
                        <Typography
                            sx={{
                                fontSize: 10,
                                fontWeight: 700,
                                lineHeight: 1,
                                whiteSpace: "nowrap",
                            }}
                        >
                            {SURVEY_URL.replace("https://", "")}
                        </Typography>

                        <Box
                            sx={{
                                width: 18,
                                height: 18,
                                borderRadius: "50%",
                                bgcolor: "#EF7C00",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <ArrowForwardRoundedIcon
                                sx={{ fontSize: 12, color: "#FFFFFF" }}
                            />
                        </Box>
                    </Box>
                </Box>
            </Stack>
        </Box>
    );
};

export default ContributionCard;
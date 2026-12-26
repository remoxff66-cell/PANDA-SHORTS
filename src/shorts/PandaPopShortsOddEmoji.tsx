import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BRAND_PALETTES, DifficultyLevel, PaletteKey } from '../types';

export const SHORTS_WIDTH = 1080;
export const SHORTS_HEIGHT = 1920;
export const SHORTS_FPS = 60;

// Exact user-requested timing: 7.00s per quiz, 0.50s transition between quizzes
export const SHORTS_QUIZ_FRAMES = 420; // 7.00s @ 60fps
export const SHORTS_TRANSITION_FRAMES = 30; // 0.50s @ 60fps
export const SHORTS_OUTRO_FRAMES = 180; // 3.00s @ 60fps Subscribe + Winning CTA

// Inside each 7.00s (420f) quiz:
const ENTRANCE_FRAMES = 18; // 0.30s smooth entrance + timer slide-up
const COUNTDOWN_FRAMES = 300; // 5.00s active countdown
const REVEAL_START_FRAME = ENTRANCE_FRAMES + COUNTDOWN_FRAMES; // frame 318 (5.30s)

export interface ShortsEmojiQuizSpec {
  id: number;
  difficulty: DifficultyLevel;
  difficultyLabel: string;
  palette: PaletteKey;
  cols: number;
  rows: number;
  oddRow: number;
  oddCol: number;
  mainImageSrc: string;
  oddImageSrc: string;
}

export const SHORTS_ODD_EMOJI_QUIZZES: ShortsEmojiQuizSpec[] = [
  {
    id: 1,
    difficulty: 'easy',
    difficultyLabel: 'EASY',
    palette: 'sky',
    cols: 7,
    rows: 9, // 63 emojis
    oddRow: 5,
    oddCol: 4,
    mainImageSrc: 'project6/imposters/57_partying_main.png',
    oddImageSrc: 'project6/imposters/57_partying_imp1.png', // Sunglasses
  },
  {
    id: 2,
    difficulty: 'hard',
    difficultyLabel: 'HARD',
    palette: 'purple',
    cols: 9,
    rows: 11, // 99 emojis
    oddRow: 3,
    oddCol: 6,
    mainImageSrc: 'project6/imposters/56_star_struck_main.png',
    oddImageSrc: 'project6/imposters/56_star_struck_imp2.png', // Blue stars
  },
  {
    id: 3,
    difficulty: 'impossible',
    difficultyLabel: 'IMPOSSIBLE',
    palette: 'crimson',
    cols: 11,
    rows: 14, // 154 emojis
    oddRow: 9,
    oddCol: 3,
    mainImageSrc: 'project6/imposters/54_laughing_tears_main.png',
    oddImageSrc: 'project6/imposters/54_laughing_tears_imp3.png', // Tiny red bow tie
  },
];

// Timeline offsets:
// Quiz 1 (EASY): 0 .. 420 (7.0s)
// Trans 1->2: 420 .. 450 (0.5s)
// Quiz 2 (HARD): 450 .. 870 (7.0s)
// Trans 2->3: 870 .. 900 (0.5s)
// Quiz 3 (IMPOSSIBLE): 900 .. 1320 (7.0s)
// Subscribe Outro: 1320 .. 1470 (2.5s)
export const SHORTS_TOTAL_FRAMES =
  SHORTS_QUIZ_FRAMES * 3 +
  SHORTS_TRANSITION_FRAMES * 2 +
  SHORTS_OUTRO_FRAMES; // 1470 frames = 24.50s

const HEADER_FONT = "'Titan One', 'Fredoka', 'Arial Black', sans-serif";

const DIFFICULTY_BADGE_STYLES: Record<
  DifficultyLevel,
  { bg: string; border: string; text: string; glow: string }
> = {
  easy: {
    bg: 'linear-gradient(180deg, #6BFF6B 0%, #22C55E 100%)',
    border: '#0B3B1E',
    text: '#FFFFFF',
    glow: 'rgba(77, 255, 77, 0.55)',
  },
  medium: {
    bg: 'linear-gradient(180deg, #FFE44D 0%, #F59E0B 100%)',
    border: '#5A2500',
    text: '#FFFFFF',
    glow: 'rgba(255, 196, 0, 0.6)',
  },
  hard: {
    bg: 'linear-gradient(180deg, #FF6B6B 0%, #DC2626 100%)',
    border: '#4C0519',
    text: '#FFFFFF',
    glow: 'rgba(255, 71, 71, 0.6)',
  },
  impossible: {
    bg: 'linear-gradient(180deg, #FF70EA 0%, #C026D3 100%)',
    border: '#3B0764',
    text: '#FFFFFF',
    glow: 'rgba(255, 74, 226, 0.65)',
  },
};

const ShortsWatermarkLayer: React.FC<{ opacity?: number }> = ({
  opacity = 0.028,
}) => {
  const frame = useCurrentFrame();
  const cellW = 220;
  const cellH = 128;
  const repeatW = cellW * 2;
  const driftX = -((frame * 0.28) % repeatW);
  const driftY = (frame * 0.14) % cellH;
  const cols = 6;
  const rows = 17;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none', opacity }}>
      <div
        style={{
          position: 'absolute',
          left: -repeatW,
          top: -cellH,
          width: cols * cellW,
          height: rows * cellH,
          transform: `translate3d(${driftX}px, ${driftY}px, 0) rotate(-14deg) scale(1.18)`,
          transformOrigin: 'center center',
        }}
      >
        {Array.from({ length: rows }).map((_, row) => {
          const staggerX = (row % 2) * cellW;
          return (
            <div
              key={row}
              style={{
                display: 'flex',
                alignItems: 'center',
                height: cellH,
                transform: `translateX(${staggerX}px)`,
              }}
            >
              {Array.from({ length: cols }).map((__, col) => {
                const isIcon = (row + col) % 2 === 1;
                return (
                  <div
                    key={col}
                    style={{
                      width: cellW,
                      height: cellH,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {isIcon ? (
                      <Img
                        src={staticFile('assets/watermark_panda_head.png')}
                        style={{
                          width: 64,
                          height: 64,
                          objectFit: 'contain',
                          filter: 'brightness(0) invert(1)',
                        }}
                      />
                    ) : (
                      <span
                        style={{
                          fontFamily: 'Arial Black, Impact, sans-serif',
                          fontWeight: 900,
                          fontSize: 21,
                          letterSpacing: 1.5,
                          color: '#FFFFFF',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        PANDAPOP QUIZ
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const ShortsIllusionRingsLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const ringCount = 20;
  const maxRadius = 1180;

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {Array.from({ length: ringCount }).map((_, i) => {
        // Fast seamless zoom-out illusion: 20 concentric rings shrinking rapidly toward center
        const cycle = (frame * 0.011 + i / ringCount) % 1;
        const p = 1 - cycle; // 1 -> 0 (zoom out / recede)
        const diameter = p * maxRadius * 2;
        const alpha = Math.sin(cycle * Math.PI) * 0.09;

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: '50%',
              top: '48%',
              width: diameter,
              height: diameter,
              borderRadius: '50%',
              border: '5px solid rgba(255, 255, 255, 0.92)',
              transform: 'translate(-50%, -50%)',
              opacity: alpha,
              boxSizing: 'border-box',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const ShortsBackground: React.FC<{ paletteKey: PaletteKey }> = ({
  paletteKey,
}) => {
  const palette = BRAND_PALETTES[paletteKey];
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 34%, ${palette.lighter} 0%, ${palette.main} 48%, ${palette.darker} 100%)`,
        }}
      />
      <ShortsIllusionRingsLayer />
      <ShortsWatermarkLayer opacity={0.028} />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.26) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

const ShortsStickerWord: React.FC<{
  text: string;
  highlight?: boolean;
  fontSize?: number;
}> = ({ text, highlight = false, fontSize = 58 }) => {
  const fill = highlight
    ? 'linear-gradient(180deg, #FFF799 0%, #FFD426 52%, #FF9500 100%)'
    : 'linear-gradient(180deg, #FFFFFF 0%, #F1F5FF 65%, #CBD8F6 100%)';

  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        fontFamily: HEADER_FONT,
        fontSize,
        lineHeight: 1.05,
        letterSpacing: 2,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          color: '#FFFFFF',
          WebkitTextStroke: '18px #FFFFFF',
          paintOrder: 'stroke fill',
          filter: 'drop-shadow(0 6px 0 rgba(10, 22, 70, 0.45))',
        }}
      >
        {text}
      </span>
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          transform: 'translateY(3px)',
          color: '#0D1E59',
          WebkitTextStroke: '10px #0D1E59',
          paintOrder: 'stroke fill',
        }}
      >
        {text}
      </span>
      <span
        style={{
          position: 'relative',
          backgroundImage: fill,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          color: 'transparent',
        }}
      >
        {text}
      </span>
    </span>
  );
};

/**
 * Main YouTube Video TimerBar style (Teal outer metallic frame, Gold inner bezel,
 * Green -> Lime -> Yellow -> Orange left-to-right fill, Red-Pink urgent final 2s,
 * diagonal gloss shimmer, and Panda head marker).
 */
const ShortsTimerBar: React.FC<{
  appearFrame: number;
  startFrame: number;
  durationFrames: number;
}> = ({ appearFrame, startFrame, durationFrames }) => {
  const frame = useCurrentFrame();

  const appearLocal = frame - appearFrame;
  const localFrame = frame - startFrame;
  if (appearLocal < 0 || localFrame > durationFrames + 12) {
    return null;
  }

  // Single smooth left-to-right slide-in entrance
  const enterT = interpolate(appearLocal, [0, ENTRANCE_FRAMES], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const slideX = interpolate(enterT, [0, 1], [-1080, 0]);
  const enterOpacity = interpolate(appearLocal, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitOpacity =
    localFrame > durationFrames
      ? interpolate(localFrame, [durationFrames, durationFrames + 12], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const progress =
    localFrame < 0
      ? 0
      : interpolate(localFrame, [0, durationFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.linear,
        });

  // Reverse direction: drains from 100% (right) -> 0% (left)
  const fillFraction = 1 - progress;
  const isCounting = localFrame >= 0 && localFrame <= durationFrames;
  const remainingSec = Math.max(0, (durationFrames - Math.max(0, localFrame)) / SHORTS_FPS);
  const isUrgent = isCounting && remainingSec <= 2.0;

  // Centered horizontally for balanced Shorts framing, lowered below taller puzzle box
  const barWidth = 940;
  const barHeight = 60;
  const barLeft = (SHORTS_WIDTH - barWidth) / 2;
  const barTop = 1564;

  const shimmerOffset = isCounting ? (localFrame * 3.5) % 80 : 0;
  const headBob = isCounting ? Math.sin(localFrame * 0.32) * 3.0 : 0;
  const headTilt = isCounting
    ? Math.sin(localFrame * 0.22) * (isUrgent ? 7 : 4)
    : 0;

  const outerFrameGradient =
    'linear-gradient(180deg, #16E0BD 0%, #05968A 55%, #034B4E 100%)';
  const innerBezelGradient =
    'linear-gradient(180deg, #FFF066 0%, #FFB703 60%, #CC7000 100%)';
  const trackBg = '#092228';
  const fillGradient = isUrgent
    ? 'linear-gradient(90deg, #FFE600 0%, #FF5E00 48%, #FF004C 100%)'
    : 'linear-gradient(90deg, #00E676 0%, #9EF01A 36%, #FFD600 72%, #FF7B00 100%)';
  const glowColor = isUrgent
    ? '0 0 18px rgba(255,30,68,0.88)'
    : '0 0 16px rgba(0,230,118,0.72)';

  const tickFrames: number[] = [];
  const urgentStart = durationFrames - 2 * SHORTS_FPS;
  for (let f = 0; f < urgentStart; f += 30) {
    tickFrames.push(f);
  }
  const urgentTickFrames: number[] = [];
  for (let f = urgentStart; f < durationFrames; f += 15) {
    urgentTickFrames.push(f);
  }

  return (
    <>
      {tickFrames.map((tf, idx) => (
        <Sequence key={`t-${tf}`} from={startFrame + tf} durationInFrames={12}>
          <Audio
            src={staticFile(idx % 2 === 0 ? 'sfx/tick.wav' : 'sfx/tock.wav')}
            volume={idx % 2 === 0 ? 0.92 : 0.86}
          />
        </Sequence>
      ))}
      {urgentTickFrames.map((tf) => (
        <Sequence key={`u-${tf}`} from={startFrame + tf} durationInFrames={12}>
          <Audio src={staticFile('sfx/tick_urgent.wav')} volume={1.0} />
        </Sequence>
      ))}

      <div
        style={{
          position: 'absolute',
          left: barLeft,
          top: barTop,
          width: barWidth,
          height: barHeight,
          transform: `translateX(${slideX}px)`,
          opacity: enterOpacity * exitOpacity,
          pointerEvents: 'none',
          zIndex: 30,
        }}
      >
        {/* Outer Teal Metallic Frame */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 999,
            background: outerFrameGradient,
            padding: 5,
            boxShadow:
              '0 8px 20px rgba(0,0,0,0.38), inset 0 2px 4px rgba(255,255,255,0.45)',
          }}
        >
          {/* Inner Gold Bezel */}
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 999,
              background: innerBezelGradient,
              padding: 4,
              boxSizing: 'border-box',
            }}
          >
            {/* Deep Inner Track */}
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 999,
                background: trackBg,
                overflow: 'hidden',
                position: 'relative',
                boxShadow: 'inset 0 3px 8px rgba(0,0,0,0.45)',
              }}
            >
              {/* Right-to-Left Draining Fill (100% -> 0%) */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${fillFraction * 100}%`,
                  borderRadius: 999,
                  background: fillGradient,
                  boxShadow: glowColor,
                  overflow: 'hidden',
                }}
              >
                {/* Glossy Diagonal Shimmer */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: `repeating-linear-gradient(
                      -55deg,
                      rgba(255,255,255,0.22) 0px,
                      rgba(255,255,255,0.22) 16px,
                      rgba(255,255,255,0.0) 16px,
                      rgba(255,255,255,0.0) 40px
                    )`,
                    transform: `translateX(${shimmerOffset}px)`,
                  }}
                />
                {/* Top specular highlight */}
                <div
                  style={{
                    position: 'absolute',
                    left: 8,
                    right: 8,
                    top: 3,
                    height: '34%',
                    borderRadius: 999,
                    background:
                      'linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 100%)',
                  }}
                />
              </div>

              {/* Seconds Countdown Pill (5s -> 0s) inside Timer Bar */}
              <div
                style={{
                  position: 'absolute',
                  right: 22,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontFamily: HEADER_FONT,
                  fontSize: 28,
                  color: '#FFFFFF',
                  WebkitTextStroke: '3.5px #092228',
                  paintOrder: 'stroke fill',
                  textShadow: '0 2px 6px rgba(0,0,0,0.5)',
                  zIndex: 5,
                }}
              >
                {Math.ceil(remainingSec)}s
              </div>
            </div>
          </div>
        </div>

        {/* Panda Head Marker */}
        <Img
          src={staticFile('assets/panda_head.png')}
          style={{
            position: 'absolute',
            left: `calc(${fillFraction * 100}% - 48px)`,
            top: -18 + headBob,
            width: 96,
            height: 96,
            objectFit: 'contain',
            transform: `rotate(${headTilt}deg)`,
            filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.45))',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        />
      </div>
    </>
  );
};

const ShortsQuizScene: React.FC<{ quiz: ShortsEmojiQuizSpec }> = ({ quiz }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isRevealed = frame >= REVEAL_START_FRAME;
  const revealLocal = Math.max(0, frame - REVEAL_START_FRAME);

  // Smooth single entrance (damping 24 = critically damped, zero double pop)
  const boxEnter = spring({
    frame,
    fps,
    config: { damping: 24, stiffness: 200, mass: 0.9 },
  });

  // Puzzle box centered horizontally & taller in 1080x1920 Shorts canvas
  const boxWidth = 980;
  const boxHeight = 1192;
  const boxLeft = (SHORTS_WIDTH - boxWidth) / 2;
  const boxTop = 342;
  const boxBorder = 10;
  const padX = quiz.cols >= 9 ? 10 : 16;
  const padY = quiz.rows >= 11 ? 10 : 16;

  const innerW = boxWidth - boxBorder * 2 - padX * 2;
  const innerH = boxHeight - boxBorder * 2 - padY * 2;
  const cellW = innerW / quiz.cols;
  const cellH = innerH / quiz.rows;
  const iconFillRatio = quiz.difficulty === 'impossible' ? 0.94 : 0.92;
  const iconSize = Math.floor(Math.min(cellW, cellH) * iconFillRatio);

  const boxSwayX = Math.sin(frame * 0.035) * 9;
  const boxSwayY = Math.cos(frame * 0.025) * 5;
  const oddCenterX = boxLeft + boxBorder + padX + (quiz.oddCol + 0.5) * cellW;
  const oddCenterY = boxTop + boxBorder + padY + (quiz.oddRow + 0.5) * cellH;

  // Critically damped reveal (single crisp pop, no double bounce)
  const revealProgress = isRevealed
    ? spring({
        frame: revealLocal,
        fps,
        config: { damping: 22, stiffness: 180, mass: 0.9 },
      })
    : 0;

  const markWidth = Math.max(210, (iconSize * 1.48) / 0.47);
  const markHeight = markWidth / 1.5;

  const mainSrc = staticFile(quiz.mainImageSrc);
  const oddSrc = staticFile(quiz.oddImageSrc);
  const badgeStyle = DIFFICULTY_BADGE_STYLES[quiz.difficulty];

  return (
    <AbsoluteFill>
      <ShortsBackground paletteKey={quiz.palette} />

      {/* Reveal SFX (Circle answer reveal sound + bell) */}
      <Sequence from={REVEAL_START_FRAME} durationInFrames={45}>
        <Audio src={staticFile('sfx/bell.wav')} volume={0.82} />
      </Sequence>
      <Sequence from={REVEAL_START_FRAME + 2} durationInFrames={45}>
        <Audio src={staticFile('sfx/answer_reveal.wav')} volume={0.88} />
      </Sequence>

      {/* Top Bar: Quiz Number 1, 2, 3 (Left) & Channel Logo (Right) */}
      <div
        style={{
          position: 'absolute',
          top: 38,
          left: 34,
          right: 34,
          height: 148,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 25,
        }}
      >
        {/* Top-Left: Quiz Number (1, 2, 3) */}
        <div
          style={{
            position: 'relative',
            width: 144,
            height: 144,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Img
            src={staticFile('assets/serial_badge.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.4))',
            }}
          />
          <span
            style={{
              position: 'relative',
              fontFamily: HEADER_FONT,
              fontSize: 60,
              color: '#FFD426',
              WebkitTextStroke: '6px #0E1F5C',
              paintOrder: 'stroke fill',
              marginTop: 4,
            }}
          >
            {String(quiz.id)}
          </span>
        </div>

        {/* Top-Right: YouTube Channel Logo */}
        <Img
          src={staticFile('assets/logo.png')}
          style={{
            width: 148,
            height: 148,
            objectFit: 'contain',
            filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.42))',
          }}
        />
      </div>

      {/* Header Prompt: FIND THE ODD EMOJI + Difficulty Pill Directly Underneath */}
      <div
        style={{
          position: 'absolute',
          top: 172,
          left: 16,
          right: 16,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          zIndex: 20,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
          }}
        >
          <ShortsStickerWord text="FIND" fontSize={68} />
          <ShortsStickerWord text="THE" fontSize={68} />
          <ShortsStickerWord text="ODD" highlight fontSize={72} />
          <ShortsStickerWord text="EMOJI" fontSize={68} />
        </div>

        {/* Difficulty Pill (EASY / HARD / IMPOSSIBLE) directly under FIND THE ODD EMOJI */}
        <div
          style={{
            padding: '8px 36px',
            borderRadius: 999,
            background: badgeStyle.bg,
            border: `5px solid ${badgeStyle.border}`,
            boxShadow: `0 0 22px ${badgeStyle.glow}, 0 8px 18px rgba(0,0,0,0.35)`,
          }}
        >
          <span
            style={{
              fontFamily: HEADER_FONT,
              fontSize: 34,
              letterSpacing: 2,
              color: badgeStyle.text,
              WebkitTextStroke: `4px ${badgeStyle.border}`,
              paintOrder: 'stroke fill',
            }}
          >
            {quiz.difficultyLabel}
          </span>
        </div>
      </div>

      {/* Main White Puzzle Box */}
      <div
        style={{
          position: 'absolute',
          left: boxLeft,
          top: boxTop,
          width: boxWidth,
          height: boxHeight,
          backgroundColor: '#FFFFFF',
          border: `${boxBorder}px solid #BFC5D0`,
          borderRadius: 34,
          boxSizing: 'border-box',
          boxShadow:
            '0 18px 40px rgba(0,0,0,0.38), inset 0 5px 12px rgba(0,0,0,0.08)',
          transform: `translate3d(${boxSwayX}px, ${(1 - boxEnter) * 28 + boxSwayY}px, 0)`,
          opacity: Math.min(1, boxEnter * 1.4),
          padding: `${padY}px ${padX}px`,
          display: 'grid',
          gridTemplateColumns: `repeat(${quiz.cols}, 1fr)`,
          gridTemplateRows: `repeat(${quiz.rows}, 1fr)`,
          alignItems: 'center',
          justifyItems: 'center',
          zIndex: 10,
        }}
      >
        {Array.from({ length: quiz.rows * quiz.cols }).map((_, idx) => {
          const r = Math.floor(idx / quiz.cols);
          const c = idx % quiz.cols;
          const isOdd = r === quiz.oddRow && c === quiz.oddCol;
          const scale = isOdd && isRevealed ? 1 + 0.34 * revealProgress : 1;

          return (
            <div
              key={idx}
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: isOdd && isRevealed ? 25 : 1,
              }}
            >
              <Img
                src={isOdd ? oddSrc : mainSrc}
                style={{
                  width: iconSize,
                  height: iconSize,
                  objectFit: 'contain',
                  transform: `scale(${scale})`,
                  filter:
                    isOdd && isRevealed
                      ? 'drop-shadow(0 6px 14px rgba(0,0,0,0.32))'
                      : undefined,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Answer Reveal Ring Overlay */}
      {isRevealed && (
        <Img
          src={staticFile('assets/answer_mark.png')}
          style={{
            position: 'absolute',
            left: oddCenterX + boxSwayX - 0.4287 * markWidth,
            top: oddCenterY + boxSwayY - 0.4771 * markHeight,
            width: markWidth,
            height: markHeight,
            objectFit: 'contain',
            transformOrigin: '42.87% 47.71%',
            transform: `scale(${revealProgress})`,
            opacity: Math.min(1, revealProgress * 1.4),
            filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.45))',
            pointerEvents: 'none',
            zIndex: 35,
          }}
        />
      )}

      {/* +1 Point Golden Panda Coin on Reveal */}
      {isRevealed && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 1554,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            transform: `scale(${0.7 + 0.3 * revealProgress})`,
            opacity: Math.min(1, revealProgress * 1.5),
            zIndex: 40,
            pointerEvents: 'none',
          }}
        >
          <Img
            src={staticFile('assets/golden_coin_hd.png')}
            style={{
              width: 78,
              height: 78,
              objectFit: 'contain',
              filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.4))',
            }}
          />
          <span
            style={{
              fontFamily: HEADER_FONT,
              fontSize: 44,
              color: '#FFD426',
              WebkitTextStroke: '5px #0E1F5C',
              paintOrder: 'stroke fill',
              textShadow: '0 4px 10px rgba(0,0,0,0.4)',
            }}
          >
            +1 POINT!
          </span>
        </div>
      )}

      {/* Bottom Timer Bar (Main Video Style, Left-to-Right) */}
      <ShortsTimerBar
        appearFrame={0}
        startFrame={ENTRANCE_FRAMES}
        durationFrames={COUNTDOWN_FRAMES}
      />
    </AbsoluteFill>
  );
};

/**
 * Ultra-snappy 0.50s (30 frames) transition between quizzes (single smooth wipe, no double pop).
 */
const ShortsFastTransition: React.FC<{
  nextQuizNumber: number;
  nextDifficulty: DifficultyLevel;
  nextDifficultyLabel: string;
  nextPalette: PaletteKey;
}> = ({ nextQuizNumber, nextDifficulty, nextDifficultyLabel, nextPalette }) => {
  const frame = useCurrentFrame();

  const shutterProgress =
    frame < 15
      ? interpolate(frame, [0, 10], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        })
      : interpolate(frame, [20, 30], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        });

  const badgeScale = interpolate(frame, [3, 12], [0.75, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const badgeStyle = DIFFICULTY_BADGE_STYLES[nextDifficulty];
  const palette = BRAND_PALETTES[nextPalette];

  return (
    <AbsoluteFill style={{ zIndex: 50 }}>
      <Sequence from={0} durationInFrames={24}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.78} />
      </Sequence>
      <Sequence from={6} durationInFrames={24}>
        <Audio src={staticFile('sfx/number_ping.wav')} volume={0.82} />
      </Sequence>

      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, ${palette.lighter} 0%, ${palette.main} 50%, ${palette.darker} 100%)`,
          opacity: shutterProgress,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: SHORTS_HEIGHT / 2,
          backgroundColor: '#0E1F5C',
          borderBottom: '10px solid #FFD426',
          transform: `translateY(${(shutterProgress - 1) * 100}%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: SHORTS_HEIGHT / 2,
          backgroundColor: '#0E1F5C',
          borderTop: '10px solid #FFD426',
          transform: `translateY(${(1 - shutterProgress) * 100}%)`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          transform: `scale(${badgeScale})`,
          opacity: shutterProgress,
        }}
      >
        <div
          style={{
            fontFamily: HEADER_FONT,
            fontSize: 150,
            color: '#FFD426',
            WebkitTextStroke: '14px #0E1F5C',
            paintOrder: 'stroke fill',
            filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.5))',
            lineHeight: 1,
          }}
        >
          #{String(nextQuizNumber)}
        </div>
        <div
          style={{
            padding: '16px 46px',
            borderRadius: 999,
            background: badgeStyle.bg,
            border: `6px solid ${badgeStyle.border}`,
            boxShadow: `0 0 32px ${badgeStyle.glow}`,
          }}
        >
          <span
            style={{
              fontFamily: HEADER_FONT,
              fontSize: 48,
              letterSpacing: 3,
              color: '#FFFFFF',
              WebkitTextStroke: `5px ${badgeStyle.border}`,
              paintOrder: 'stroke fill',
            }}
          >
            {nextDifficultyLabel}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Hand Emoji pointer (👆) for Subscribe + Heart tap animation.
 */
const CartoonTapHand: React.FC<{ tapScale?: number }> = ({ tapScale = 1 }) => (
  <span
    style={{
      display: 'inline-block',
      fontSize: 78,
      lineHeight: 1,
      transform: `scale(${tapScale}) rotate(-12deg)`,
      filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))',
      userSelect: 'none',
    }}
  >
    👆
  </span>
);

const CELEBRATION_COLORS = [
  '#FFD426',
  '#FF3B7F',
  '#00E676',
  '#38BDF8',
  '#FF7A00',
  '#C084FC',
];

/**
 * Heart-shaped Like SVG: starts hollow/empty, then fills bright red when tapped.
 */
const AnimatedHeartIcon: React.FC<{ fillProgress: number; pulseScale: number }> = ({
  fillProgress,
  pulseScale,
}) => (
  <svg
    width="66"
    height="66"
    viewBox="0 0 64 64"
    style={{
      transform: `scale(${pulseScale})`,
      filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.35))',
      overflow: 'visible',
    }}
  >
    <defs>
      <linearGradient id="heart-red-fill" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FF477E" />
        <stop offset="55%" stopColor="#FF0A54" />
        <stop offset="100%" stopColor="#C9184A" />
      </linearGradient>
    </defs>
    {/* Hollow / empty heart background */}
    <path
      d="M32 54 C32 54 8 38 8 21 C8 12.5 14.5 7 22 7 C26.8 7 30.2 9.5 32 13 C33.8 9.5 37.2 7 42 7 C49.5 7 56 12.5 56 21 C56 38 32 54 32 54 Z"
      fill="rgba(255,255,255,0.12)"
      stroke="#FFFFFF"
      strokeWidth="4.2"
      strokeLinejoin="round"
    />
    {/* Red fill expanding from center when tapped */}
    {fillProgress > 0 && (
      <g
        style={{
          transformOrigin: '32px 30px',
          transform: `scale(${fillProgress})`,
        }}
      >
        <path
          d="M32 54 C32 54 8 38 8 21 C8 12.5 14.5 7 22 7 C26.8 7 30.2 9.5 32 13 C33.8 9.5 37.2 7 42 7 C49.5 7 56 12.5 56 21 C56 38 32 54 32 54 Z"
          fill="url(#heart-red-fill)"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinejoin="round"
        />
      </g>
    )}
  </svg>
);

/**
 * 3.00s (180 frames) Winning + Subscribe + Heart Like Outro:
 * - Winning confetti/stars bursting from all around
 * - No top logo; enlarged headline, mascot, Subscribe + Heart buttons, and Comment CTA
 * - Hand icon taps SUBSCRIBE once -> moves & taps Heart (fills empty -> red)
 */
const ShortsSubscribeOutro: React.FC = () => {
  const frame = useCurrentFrame();

  const cardEnter = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Continuous gentle floating/breathing animations
  const titleFloatY = Math.sin(frame * 0.1) * 6;
  const titleScale = 1 + Math.sin(frame * 0.12) * 0.025;
  const pandaFloatY = Math.sin(frame * 0.11 + 1.2) * 8;
  const commentPulse = 1 + Math.sin(frame * 0.14 + 0.6) * 0.035;

  // Hand tap choreography (exact pixel alignment with 440px Subscribe + 28px gap + 110px Heart):
  // f 14..32: Hand moves onto SUBSCRIBE button (center ~220 -> handX 188)
  // f 32..42: Single tap on SUBSCRIBE (turns SUBSCRIBED at f 36)
  // f 46..68: Hand moves right onto HEART icon (center ~523 -> handX 490)
  // f 68..78: Single tap on HEART (heart fills from empty -> red starting f 72)
  // f 84..98: Hand fades out cleanly
  const isSubscribed = frame >= 36;
  const isHeartTapped = frame >= 72;
  const btnHeartbeat = isSubscribed ? 1 : 1 + Math.sin(frame * 0.24) * 0.045;

  const subTapScale =
    frame >= 32 && frame <= 42
      ? interpolate(frame, [32, 36, 42], [1, 0.9, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const heartFillProgress = isHeartTapped
    ? interpolate(frame, [72, 84], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  const heartBtnTapScale =
    frame >= 68 && frame <= 78
      ? interpolate(frame, [68, 72, 78], [1, 0.9, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const heartPulseScale = isHeartTapped
    ? 1 + Math.sin((frame - 72) * 0.24) * 0.08
    : 1;

  // Hand coordinates relative to Subscribe + Heart container
  const handX =
    frame < 32
      ? interpolate(frame, [14, 32], [240, 188], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        })
      : frame < 46
      ? 188
      : interpolate(frame, [46, 68], [188, 490], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        });

  const handY =
    frame < 32
      ? interpolate(frame, [14, 32], [180, 62], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        })
      : frame < 46
      ? 62
      : interpolate(frame, [46, 68], [62, 58], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        });

  const handTapSquish =
    frame >= 32 && frame <= 42
      ? interpolate(frame, [32, 36, 42], [1, 0.8, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : frame >= 68 && frame <= 78
      ? interpolate(frame, [68, 72, 78], [1, 0.8, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const handOpacity =
    frame < 14
      ? 0
      : frame < 20
      ? interpolate(frame, [14, 20], [0, 1], { extrapolateRight: 'clamp' })
      : frame >= 84
      ? interpolate(frame, [84, 98], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  return (
    <AbsoluteFill>
      <ShortsBackground paletteKey="blue" />

      {/* Winning & Subscribe + Heart Audio Cues */}
      <Sequence from={0} durationInFrames={60}>
        <Audio src={staticFile('sfx/outro_victory.wav')} volume={0.82} />
      </Sequence>
      <Sequence from={35} durationInFrames={20}>
        <Audio src={staticFile('sfx/mouse_click.wav')} volume={0.9} />
      </Sequence>
      <Sequence from={70} durationInFrames={24}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.95} />
      </Sequence>

      {/* Winning Celebration Confetti & Stars Coming From Sides & Top */}
      <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden', zIndex: 15 }}>
        {Array.from({ length: 34 }).map((_, i) => {
          const fromLeft = i % 3 === 0;
          const fromRight = i % 3 === 1;
          const startX = fromLeft ? -40 : fromRight ? SHORTS_WIDTH + 40 : ((i * 97) % 960) + 60;
          const startY = fromLeft || fromRight ? 260 + ((i * 113) % 980) : -40;
          const targetX = fromLeft
            ? 140 + ((i * 79) % 520)
            : fromRight
            ? SHORTS_WIDTH - 140 - ((i * 73) % 520)
            : startX + Math.sin(i * 2.1) * 90;
          const targetY =
            fromLeft || fromRight
              ? startY + 280 + ((i * 47) % 240)
              : 1400 + ((i * 61) % 350);

          const delay = (i % 10) * 3;
          const p = interpolate(frame - delay, [0, 125], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.quad),
          });
          const x = interpolate(p, [0, 1], [startX, targetX]);
          const y = interpolate(p, [0, 1], [startY, targetY]);
          const rot = frame * (i % 2 === 0 ? 5 : -5) + i * 33;
          const alpha =
            p > 0 && p < 0.92
              ? 0.92
              : interpolate(p, [0.92, 1], [0.92, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
          const color = CELEBRATION_COLORS[i % CELEBRATION_COLORS.length];
          const isStar = i % 4 === 0;

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: isStar ? 26 : 16,
                height: isStar ? 26 : 30,
                backgroundColor: isStar ? 'transparent' : color,
                borderRadius: isStar ? 0 : 4,
                transform: `rotate(${rot}deg)`,
                opacity: alpha,
              }}
            >
              {isStar && (
                <svg viewBox="0 0 24 24" width="26" height="26" fill={color}>
                  <path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z" />
                </svg>
              )}
            </div>
          );
        })}
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 44px 190px',
          gap: 38,
          transform: `scale(${0.9 + 0.1 * cardEnter})`,
          opacity: cardEnter,
          zIndex: 20,
        }}
      >
        {/* Larger Continuously Animated Headline (No Logo Above) */}
        <div
          style={{
            textAlign: 'center',
            lineHeight: 1.12,
            transform: `translateY(${titleFloatY}px) scale(${titleScale})`,
          }}
        >
          <ShortsStickerWord text="DID YOU" fontSize={86} />
          <br />
          <ShortsStickerWord text="GET 3 / 3?" highlight fontSize={98} />
        </div>

        <Img
          src={staticFile('assets/panda_correct.png')}
          style={{
            width: 360,
            height: 360,
            objectFit: 'contain',
            transform: `translateY(${pandaFloatY}px)`,
            filter: 'drop-shadow(0 16px 30px rgba(0,0,0,0.45))',
          }}
        />

        {/* Enlarged Subscribe Button (fixed 440px width) + Heart Like Icon + Tap Hand */}
        <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 28 }}>
          <div
            style={{
              width: 440,
              height: 112,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 999,
              background: isSubscribed
                ? 'linear-gradient(180deg, #334155 0%, #1E293B 100%)'
                : 'linear-gradient(180deg, #FF2E2E 0%, #CC0000 100%)',
              border: '6px solid #FFFFFF',
              boxSizing: 'border-box',
              boxShadow: isSubscribed
                ? '0 12px 28px rgba(0,0,0,0.45)'
                : '0 0 38px rgba(255, 46, 46, 0.8), 0 14px 30px rgba(0,0,0,0.45)',
              transform: `scale(${btnHeartbeat * subTapScale})`,
            }}
          >
            <span
              style={{
                fontFamily: HEADER_FONT,
                fontSize: 50,
                color: '#FFFFFF',
                letterSpacing: 2,
              }}
            >
              {isSubscribed ? 'SUBSCRIBED!' : 'SUBSCRIBE'}
            </span>
          </div>

          {/* Heart-Shaped Like Icon (No background circle; empty -> fills red on tap) */}
          <div
            style={{
              width: 110,
              height: 110,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${heartBtnTapScale * 1.28})`,
            }}
          >
            <AnimatedHeartIcon
              fillProgress={heartFillProgress}
              pulseScale={heartPulseScale}
            />
          </div>

          {/* Hand Cursor Tapping Subscribe once, then Heart once */}
          {handOpacity > 0 && (
            <div
              style={{
                position: 'absolute',
                left: handX,
                top: handY,
                opacity: handOpacity,
                pointerEvents: 'none',
                zIndex: 50,
              }}
            >
              <CartoonTapHand tapScale={handTapSquish} />
            </div>
          )}
        </div>

        {/* Larger Continuously Animated Comment Score CTA */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '7px solid #0E1F5C',
            borderRadius: 34,
            padding: '22px 50px',
            boxShadow: '0 12px 28px rgba(0,0,0,0.38)',
            transform: `scale(${commentPulse})`,
          }}
        >
          <span
            style={{
              fontFamily: HEADER_FONT,
              fontSize: 48,
              color: '#0E1F5C',
              letterSpacing: 1.5,
            }}
          >
            COMMENT YOUR SCORE! 👇
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const PandaPopShortsOddEmoji: React.FC = () => {
  const frame = useCurrentFrame();

  const q1Start = 0;
  const t1Start = q1Start + SHORTS_QUIZ_FRAMES; // 420
  const q2Start = t1Start + SHORTS_TRANSITION_FRAMES; // 450
  const t2Start = q2Start + SHORTS_QUIZ_FRAMES; // 870
  const q3Start = t2Start + SHORTS_TRANSITION_FRAMES; // 900
  const outroStart = q3Start + SHORTS_QUIZ_FRAMES; // 1320

  const bgmVolume =
    frame > SHORTS_TOTAL_FRAMES - 24
      ? interpolate(
          frame,
          [SHORTS_TOTAL_FRAMES - 24, SHORTS_TOTAL_FRAMES],
          [0.18, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 0.18;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0E1F5C' }}>
      {/* Famous BGM Track from Music/ folder (Patrick Patrikios - Nothing On Me) */}
      <Audio
        src={staticFile('music/bgm_01_patrick_patrikios_nothing_on_me.mp3')}
        volume={bgmVolume}
      />

      {/* Quiz 01: EASY (7.00s) */}
      <Sequence from={q1Start} durationInFrames={SHORTS_QUIZ_FRAMES} name="Quiz 01 - EASY">
        <ShortsQuizScene quiz={SHORTS_ODD_EMOJI_QUIZZES[0]} />
      </Sequence>

      {/* Transition 1 -> 2 (0.50s) */}
      <Sequence from={t1Start} durationInFrames={SHORTS_TRANSITION_FRAMES} name="Transition 0.5s (1->2)">
        <ShortsFastTransition
          nextQuizNumber={2}
          nextDifficulty="hard"
          nextDifficultyLabel="HARD"
          nextPalette="purple"
        />
      </Sequence>

      {/* Quiz 02: HARD (7.00s) */}
      <Sequence from={q2Start} durationInFrames={SHORTS_QUIZ_FRAMES} name="Quiz 02 - HARD">
        <ShortsQuizScene quiz={SHORTS_ODD_EMOJI_QUIZZES[1]} />
      </Sequence>

      {/* Transition 2 -> 3 (0.50s) */}
      <Sequence from={t2Start} durationInFrames={SHORTS_TRANSITION_FRAMES} name="Transition 0.5s (2->3)">
        <ShortsFastTransition
          nextQuizNumber={3}
          nextDifficulty="impossible"
          nextDifficultyLabel="IMPOSSIBLE"
          nextPalette="crimson"
        />
      </Sequence>

      {/* Quiz 03: IMPOSSIBLE (7.00s) */}
      <Sequence from={q3Start} durationInFrames={SHORTS_QUIZ_FRAMES} name="Quiz 03 - IMPOSSIBLE">
        <ShortsQuizScene quiz={SHORTS_ODD_EMOJI_QUIZZES[2]} />
      </Sequence>

      {/* Subscribe Conversion Outro (2.50s) */}
      <Sequence from={outroStart} durationInFrames={SHORTS_OUTRO_FRAMES} name="Subscribe Outro">
        <ShortsSubscribeOutro />
      </Sequence>
    </AbsoluteFill>
  );
};

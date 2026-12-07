// Copied from the Aristotle repo (tutor/apps/web/v2/ui/primitives/AristotleAnimated),
// with next/image swapped for a plain <img>.
import Image from "./Image";
import {
	memo,
	type AnimationEvent,
	type CSSProperties,
	type RefObject,
	useCallback,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";

import styles from "./AristotleAnimated.module.css";

// Single-eye SVG paths (sclera + centered pupil), copied from ./eye.svg.
// The .svg is the design source of truth — open it in Figma to redraw the
// eye, then paste the new `d` strings here. The .svg file isn't loaded at
// runtime; we need programmatic access to the path coords for the pupil
// translate + sclera clip math, so the strings live as constants instead.
const SCLERA_PATH =
	"M0.000763532 295.057C0.000763532 481.802 98.9334 590.115 220.973 590.115C343.013 590.115 441.945 485.537 441.945 295.057C441.945 104.577 343.013 0 220.973 0C98.9334 0 0.000763532 108.312 0.000763532 295.057Z";
const PUPIL_PATH =
	"M220.693 133C145.752 133 85.0002 205.564 85 295.077C85 384.59 145.752 457.155 220.693 457.155C295.635 457.155 356.387 384.59 356.387 295.077C356.387 205.564 295.634 133 220.693 133Z";

// Body/leaf PNGs (no eyes — they're drawn as an SVG overlay on top). Rendered
// via next/image rather than SVG <image> so they go through the image pipeline
// and reliably paint — embedding rasters in SVG tripped a WebKit repaint bug
// that left the apple blank on cold (uncached) loads.
const APPLE_BODY_IMAGE = "/brand/aristotle-animated/AppleBody.png";
const LEAF_IMAGE = "/brand/aristotle-animated/Leaf.png";
const MARKER_IMAGE = "/brand/aristotle-animated/Marker.svg";
const PENCIL_IMAGE = "/brand/aristotle-animated/Pencil.svg";
const BOOK_IMAGE = "/brand/aristotle-animated/Book.svg";
const Z_IMAGE = "/brand/aristotle-animated/Z.svg";
const APPLE_W = 1655;
const APPLE_H = 1874;
const APPLE_BODY_W = 1645;
const APPLE_BODY_H = 1493;
const LEAF_W = 742;
const LEAF_H = 453;
const MARKER_W = 302;
const MARKER_H = 726;
const PENCIL_W = 660;
const PENCIL_H = 1068;
const BOOK_W = 1256;
const BOOK_H = 706;
const Z_W = 92;
const Z_H = 95;

// Eye coords match the source eye.svg's natural viewBox. Two eyes placed
// side by side with an 85-unit gap → the eyes region is 969 wide.
const EYE_W = 442;
const EYE_H = 591;
const EYES_W = 969;
const RIGHT_EYE_X = 527;

// Where the eyes sit on the apple, as 0..1 fractions.
const PLACEMENT = { x: 0.21, y: 0.41, w: 0.59, h: 0.32 };

// Pupil rim reach, as fractions of a single eye's dimensions. Max inside the
// sclera is roughly (0.19, 0.22); these values push slightly past so the
// pupil edge crops on the sclera.
const PUPIL_REACH = { x: 0.21, y: 0.24 };

// "Sleeping": no sclera/pupil at all, just a straight tilted-down line per
// eye (one instance, drawn twice — once as-is, once mirrored with scaleX(-1)
// so the two lines tilt away from each other rather than the same
// direction). SLEEPING_EYE_GAP_EXTRA widens the gap between the two beyond
// the real eyes' own spacing, pushing each line outward from its normal
// position.
const SLEEPING_EYE_LINE = `M ${EYE_W * 0.2} ${EYE_H * 0.57} Q ${EYE_W * 0.5} ${EYE_H * 0.58} ${EYE_W * 0.8} ${EYE_H * 0.45}`;
const SLEEPING_EYE_GAP_EXTRA = 14;

// Resting pupil angle (no cursor). π/4 points equally down and right.
const DEFAULT_ANGLE = Math.PI / 4;

// "Thinking": glances top-left, pauses, top-right, pauses, repeat.
const THINKING_TOP_LEFT_ANGLE = -Math.PI * 0.75;
const THINKING_TOP_RIGHT_ANGLE = -Math.PI * 0.25;
const THINKING_LOOK_HOLD_MS = 2200;
const THINKING_PHASES: Array<{ angle: number; holdMs: number }> = [
	{ angle: THINKING_TOP_LEFT_ANGLE, holdMs: THINKING_LOOK_HOLD_MS },
	{ angle: THINKING_TOP_RIGHT_ANGLE, holdMs: THINKING_LOOK_HOLD_MS },
];
// Slow glide rather than the default cursor-tracking snap.
const THINKING_ANGLE_EASING = 0.045;

// "Drawing": fixed gaze on the floating marker (.marker — right: -18%, top: 38%).
const DRAWING_ANGLE = Math.PI * 0.028;

// "Writing": glances between two spots near the pencil (.pen — right: -4%,
// top: 62%, width: 30%), slower than reading/thinking and not tied to the
// pencil's own stroke animation.
const WRITING_ANGLE_HIGH = Math.PI * 0.27;
const WRITING_ANGLE_LOW = Math.PI * 0.55;
const WRITING_HOLD_MS = 1300;
const WRITING_PHASES: Array<{ angle: number; holdMs: number }> = [
	{ angle: WRITING_ANGLE_HIGH, holdMs: WRITING_HOLD_MS },
	{ angle: WRITING_ANGLE_LOW, holdMs: WRITING_HOLD_MS },
];

// "Reading": left-to-right sweep along a downward gaze, like scanning a line.
const READING_BASE_ANGLE = Math.PI / 2;
const READING_SWEEP = Math.PI * 0.13;
const READING_LEFT_ANGLE = READING_BASE_ANGLE + READING_SWEEP;
const READING_MID_ANGLE = READING_BASE_ANGLE;
const READING_RIGHT_ANGLE = READING_BASE_ANGLE - READING_SWEEP;
const READING_SCAN_HOLD_MS = 550;
const READING_LINE_END_HOLD_MS = 1000;
const READING_PHASES: Array<{ angle: number; holdMs: number }> = [
	{ angle: READING_LEFT_ANGLE, holdMs: READING_SCAN_HOLD_MS },
	{ angle: READING_MID_ANGLE, holdMs: READING_SCAN_HOLD_MS },
	{ angle: READING_RIGHT_ANGLE, holdMs: READING_LINE_END_HOLD_MS },
];
const READING_ANGLE_EASING = 0.1;

// Thought bubble shapes, copied from ./thoughtBubble.svg — kept as separate
// elements (not one flattened image) since each pops in on its own timer.
const THOUGHT_BUBBLE_W = 896;
const THOUGHT_BUBBLE_H = 979;

// "Celebrating": a held happy squint — reuses eyelidCompoundPath but
// mirrored vertically (see the clip's transform below) so the lid rises
// from the bottom instead of coming down from the top, with a deeper curve
// than a normal blink's LID_CURVE_DEPTH so it reads as a smile-shaped arc.
const CELEBRATE_EYE_SQUINT = 0.3;
const CELEBRATE_EYE_CURVE_DEPTH = 190;

// "Celebrating": a handful of small CSS pieces twinkling in the air behind
// the head, each on its own delay so they don't all pop at once. Plain CSS,
// not the canvas-confetti library used elsewhere (TutorSessionGoalCelebration)
// — this is a small looping decoration, not a one-shot celebration burst.
// x/y are left/top percentages of the whole mascot box (see .confetti),
// spread wide and lower on the apple (roughly its middle-to-lower area)
// rather than clustered above the head. Colors are var(--palette-*) tokens
// from the design system (apps/web/v2/ui/theme/tokens.css), not the hex
// values TutorSessionGoalCelebration uses.
const CELEBRATE_PIECES_DATA: Array<{
	id: string;
	color: string;
	x: number;
	y: number;
	rotationDeg: number;
	delayMs: number;
}> = [
	{ id: "a", color: "var(--palette-apricot)", x: -18, y: 45, rotationDeg: 0, delayMs: 0 },
	{ id: "b", color: "var(--palette-leaf-700)", x: -2, y: 15, rotationDeg: 60, delayMs: 130 },
	{ id: "c", color: "var(--palette-mango)", x: 18, y: 32, rotationDeg: 120, delayMs: 260 },
	{ id: "d", color: "var(--palette-blueberry)", x: 40, y: 8, rotationDeg: 200, delayMs: 390 },
	{ id: "e", color: "var(--palette-fuji-500)", x: 58, y: 24, rotationDeg: 280, delayMs: 520 },
	{ id: "f", color: "var(--palette-lime)", x: 76, y: 10, rotationDeg: 40, delayMs: 650 },
	{ id: "g", color: "var(--palette-fig)", x: 94, y: 30, rotationDeg: 160, delayMs: 780 },
	{ id: "h", color: "var(--palette-blue-raspberry)", x: 112, y: 12, rotationDeg: 240, delayMs: 910 },
	{ id: "i", color: "var(--palette-watermelon)", x: 118, y: 42, rotationDeg: 320, delayMs: 1040 },
];
// Style objects built once at module scope (not per-render): every piece's
// position/color/delay is static, but the component re-renders on every
// requestAnimationFrame tick of the pupil-tracking angle while celebrating,
// so building these inline in JSX would reallocate 9 objects every frame.
const CELEBRATE_PIECES: Array<{ id: string; style: CSSProperties }> =
	CELEBRATE_PIECES_DATA.map((piece) => ({
		id: piece.id,
		style: {
			"--piece-color": piece.color,
			"--piece-x": `${piece.x}%`,
			"--piece-y": `${piece.y}%`,
			"--piece-rotation": `${piece.rotationDeg}deg`,
			"--piece-delay": `${piece.delayMs}ms`,
		} as CSSProperties,
	}));

// Blink timing.
const BLINK_DURATION_MS = 220;
const BLINK_CLOSE_END = 0.42;
const BLINK_HOLD_END = 0.5;

// Auto-blink interval (~15–20 blinks/min).
const AUTO_BLINK_MIN_MS = 6000;
const AUTO_BLINK_MAX_MS = 10000;

let appleBodyImageLoaded = false;
let leafImageLoaded = false;

// How long a pose's prop takes to fade out before the next one comes in.
const PROP_FADE_MS = 260;

// === Types ===================================================================

/** Prototype-only pose states — see AristotleAnimated.stories.tsx. */
export type AristotleState =
	| "default"
	| "thinking"
	| "drawing"
	| "reading"
	| "writing"
	| "sleeping"
	| "celebrating";

export type AristotleAnimatedProps = {
	width?: number | string;
	className?: string;
	trackCursor?: boolean;
	autoBlink?: boolean;
	/** Runs the persistent body/leaf breathing loop. */
	breathe?: boolean;
	/** Plays the apple's bottom-pivoted wobble while true. */
	wobble?: boolean;
	/** Called when a controlled wobble animation finishes. */
	onWobbleEnd?: () => void;
	/**
	 * Render the built-in ground shadow. Turn off when a parent owns the shadow
	 * (e.g. the mascot stage couples shadow scale/opacity to a bounce).
	 */
	showShadow?: boolean;
	/** Hint to next/image for above-the-fold renders. */
	priority?: boolean;
	/** Fired once the apple layers have loaded and the full mascot can paint. */
	onLoad?: () => void;
	/** Prototype-only: pose state, see AristotleState. */
	state?: AristotleState;
};

type Vec2 = { x: number; y: number };

// === Component ===============================================================

export const AristotleAnimated = memo(function AristotleAnimated({
	width = 320,
	className,
	trackCursor = true,
	autoBlink = false,
	breathe = true,
	wobble = false,
	onWobbleEnd,
	showShadow = true,
	priority = false,
	onLoad,
	state = "default",
}: AristotleAnimatedProps) {
	const sleeping = state === "sleeping";
	// The pose's props (thought bubble, book, pencil, marker) follow `state`
	// a beat behind: when the pose changes, the old prop fades out first, then
	// the new one fades in, instead of swapping on the same frame.
	const [propState, setPropState] = useState(state);
	const [propLeaving, setPropLeaving] = useState(false);
	useEffect(() => {
		if (state === propState) {
			setPropLeaving(false);
			return;
		}
		setPropLeaving(true);
		const timer = window.setTimeout(() => {
			setPropState(state);
			setPropLeaving(false);
		}, PROP_FADE_MS);
		return () => window.clearTimeout(timer);
	}, [state, propState]);
	const thinking = propState === "thinking";
	const celebrating = state === "celebrating";
	const svgRef = useRef<SVGSVGElement>(null);
	const pupilPoseMode: PupilPoseMode =
		state === "thinking"
			? "thinking"
			: state === "drawing"
				? "drawing"
				: state === "reading"
					? "reading"
					: state === "writing"
						? "writing"
						: "cursor";
	const pupilAngle = useRimAngle(svgRef, trackCursor, pupilPoseMode);
	const blinkPhase = useBlinkPhase(BLINK_DURATION_MS);
	const ids = useEyelidIds();
	const [wobbling, setWobbling] = useState(false);
	const [bodyLoaded, setBodyLoaded] = useState(appleBodyImageLoaded);
	const [leafLoaded, setLeafLoaded] = useState(leafImageLoaded);
	const appleLoaded = bodyLoaded && leafLoaded;
	const didNotifyLoad = useRef(false);

	useAutoBlink(blinkPhase.trigger, autoBlink && !sleeping);

	useEffect(() => {
		if (!appleLoaded || didNotifyLoad.current) return;
		didNotifyLoad.current = true;
		onLoad?.();
	}, [appleLoaded, onLoad]);

	const pupilOffset = {
		x: Math.cos(pupilAngle) * PUPIL_REACH.x * EYE_W,
		y: Math.sin(pupilAngle) * PUPIL_REACH.y * EYE_H,
	};

	const handleClick = () => {
		blinkPhase.trigger();
		setWobbling(true);
	};

	const handleWobbleEnd = (event: AnimationEvent<HTMLDivElement>) => {
		if (event.currentTarget !== event.target) return;
		setWobbling(false);
		if (wobble) onWobbleEnd?.();
	};

	const handleLeafLoad = useCallback(() => {
		leafImageLoaded = true;
		setLeafLoaded(true);
	}, []);

	const handleBodyLoad = useCallback(() => {
		appleBodyImageLoaded = true;
		setBodyLoaded(true);
	}, []);

	const isWobbling = wobbling || wobble;

	return (
		<div
			className={className}
			style={{
				position: "relative",
				display: "inline-block",
				width,
			}}
		>
			{/* Ground shadow — stays put while the apple wobbles above it. Disabled
          when a parent (e.g. the mascot stage) supplies a bounce-coupled one. */}
			{showShadow ? (
				<div
					className={`${styles.shadow} ${styles.hiddenUntilLoaded}`}
					data-loaded={appleLoaded}
				/>
			) : null}
			<div
				className={
					isWobbling
						? `${styles.wobbleWrapper} ${styles.wobble}`
						: styles.wobbleWrapper
				}
				data-wobbling={isWobbling || undefined}
				data-celebrating={celebrating || undefined}
				onClick={handleClick}
				onAnimationEnd={handleWobbleEnd}
			>
				{/* The apple and the eyes overlay both fade in together once the PNG
            has loaded, so the mascot never shows floating eyes over a blank
            apple on a cold load. */}
				<div
					className={`${styles.mascotCanvas} ${styles.hiddenUntilLoaded}`}
					data-loaded={appleLoaded}
					data-breathing={breathe}
					data-sleeping={sleeping || undefined}
					role="img"
					aria-label="Aristotle apple"
				>
					<Image
						src={LEAF_IMAGE}
						alt=""
						width={LEAF_W}
						height={LEAF_H}
						priority={priority}
						onLoad={handleLeafLoad}
						className={styles.leaf}
						aria-hidden="true"
					/>
					<Image
						src={APPLE_BODY_IMAGE}
						alt=""
						width={APPLE_BODY_W}
						height={APPLE_BODY_H}
						priority={priority}
						onLoad={handleBodyLoad}
						className={styles.appleBody}
						aria-hidden="true"
					/>
				</div>

				{/* Eyes-only overlay, sized to exactly cover the apple. Same aspect
            ratio + xMidYMid meet as the image, so the placement fractions land
            the eyes identically to before. Kept mounted (not gated) so svgRef
            and the cursor-tracking effect stay alive; visibility is opacity. */}
				<svg
					ref={svgRef}
					className={`${styles.eyes} ${styles.hiddenUntilLoaded}`}
					data-loaded={appleLoaded}
					viewBox={`0 0 ${APPLE_W} ${APPLE_H}`}
					preserveAspectRatio="xMidYMid meet"
					aria-hidden="true"
				>
					<svg
						x={PLACEMENT.x * APPLE_W}
						y={PLACEMENT.y * APPLE_H}
						width={PLACEMENT.w * APPLE_W}
						height={PLACEMENT.h * APPLE_H}
						viewBox={`0 0 ${EYES_W} ${EYE_H}`}
						preserveAspectRatio="xMidYMid meet"
						overflow="visible"
					>
						<defs>
							{/* Sclera at the eye's natural origin. Each Eye references this
                  from inside its translate(x) group so the clip follows. */}
							<clipPath id={ids.sclera} clipPathUnits="userSpaceOnUse">
								<path d={SCLERA_PATH} />
							</clipPath>
							<clipPath id={ids.blink} clipPathUnits="userSpaceOnUse">
								<path
									d={eyelidCompoundPath(blinkPhase.value)}
									clipRule="evenodd"
								/>
							</clipPath>
							<clipPath id={ids.celebrate} clipPathUnits="userSpaceOnUse">
								<path
									d={eyelidCompoundPath(
										CELEBRATE_EYE_SQUINT,
										CELEBRATE_EYE_CURVE_DEPTH,
									)}
									clipRule="evenodd"
									transform={`translate(0, ${EYE_H}) scale(1, -1)`}
								/>
							</clipPath>
						</defs>

						{sleeping ? (
							<>
								<path
									d={SLEEPING_EYE_LINE}
									transform={`translate(${-SLEEPING_EYE_GAP_EXTRA}, 0)`}
									stroke="#312424"
									strokeWidth={26}
									strokeLinecap="round"
									fill="none"
								/>
								<path
									d={SLEEPING_EYE_LINE}
									transform={`translate(${RIGHT_EYE_X + SLEEPING_EYE_GAP_EXTRA + EYE_W}, 0) scale(-1, 1)`}
									stroke="#312424"
									strokeWidth={26}
									strokeLinecap="round"
									fill="none"
								/>
							</>
						) : (
							<g
								clipPath={`url(#${celebrating ? ids.celebrate : ids.blink})`}
							>
								<Eye x={0} pupilOffset={pupilOffset} scleraClipId={ids.sclera} />
								<Eye
									x={RIGHT_EYE_X}
									pupilOffset={pupilOffset}
									scleraClipId={ids.sclera}
								/>
							</g>
						)}
					</svg>
				</svg>
				{thinking ? (
					<svg
						className={`${styles.thoughtBubble} ${styles.prop}`}
						data-leaving={propLeaving || undefined}
						viewBox={`0 0 ${THOUGHT_BUBBLE_W} ${THOUGHT_BUBBLE_H}`}
						overflow="visible"
						aria-hidden="true"
					>
						<defs>
							<radialGradient
								id={ids.thoughtDotSmallGradient}
								cx={0}
								cy={0}
								r={1}
								gradientTransform="matrix(41.0864 76.2499 -94.0116 28.3272 79.7917 33.3039)"
								gradientUnits="userSpaceOnUse"
							>
								<stop offset={0.530055} stopColor="#f9f1e8" />
								<stop offset={1} stopColor="#e7d7c8" />
							</radialGradient>
							<radialGradient
								id={ids.thoughtDotMediumGradient}
								cx={0}
								cy={0}
								r={1}
								gradientTransform="matrix(48.4609 89.8486 -110.886 33.3792 94.1133 39.2434)"
								gradientUnits="userSpaceOnUse"
							>
								<stop offset={0.530055} stopColor="#f9f1e8" />
								<stop offset={1} stopColor="#e7d7c8" />
							</radialGradient>
							<radialGradient
								id={ids.thoughtCloudGradient}
								cx={0}
								cy={0}
								r={1}
								gradientTransform="matrix(256 433.216 -585.765 160.942 497.164 189.217)"
								gradientUnits="userSpaceOnUse"
							>
								<stop offset={0.530055} stopColor="#f9f1e8" />
								<stop offset={1} stopColor="#e7d7c8" />
							</radialGradient>
						</defs>
						{/* Position (the source SVG's matrix transform) and the pop/fade
						    animation both want to drive `transform` on the same element,
						    and a CSS animation's transform overrides an SVG presentation
						    transform attribute rather than composing with it — so the
						    matrix has to live on an outer, unanimated <g> and the
						    animation on an inner one. */}
						<g transform="matrix(-1 0 0 1 423.829 863)">
							<g className={styles.thoughtDotSmall}>
								<ellipse
									cx={71.9144}
									cy={57.9003}
									rx={71.9144}
									ry={57.9003}
									fill={`url(#${ids.thoughtDotSmallGradient})`}
								/>
							</g>
						</g>
						<g transform="matrix(-1 0 0 1 542.645 692)">
							<g className={styles.thoughtDotMedium}>
								<ellipse
									cx={84.8221}
									cy={68.2265}
									rx={84.8221}
									ry={68.2265}
									fill={`url(#${ids.thoughtDotMediumGradient})`}
								/>
							</g>
						</g>
						<path
							className={styles.thoughtCloud}
							d="M474.497 0C589.646 0 686.173 55.6505 711.885 130.521C717.138 130.056 722.461 129.814 727.843 129.814C820.804 129.814 896.164 200.745 896.164 288.241C896.164 341.866 867.855 389.265 824.539 417.93C844.349 441.729 855.74 469.577 855.74 499.344C855.74 586.925 757.151 657.925 635.536 657.925C573.197 657.925 516.909 639.266 476.848 609.285C436.786 639.266 380.499 657.925 318.16 657.925C196.545 657.925 97.9561 586.925 97.9561 499.344C97.9561 486.252 100.159 473.531 104.312 461.362C43.0978 437.654 0.000152432 380.962 0 314.795C0 227.298 75.3595 156.368 168.32 156.368C190.256 156.368 211.21 160.319 230.427 167.503C232.629 74.7316 341.059 5.07092e-05 474.497 0Z"
							fill={`url(#${ids.thoughtCloudGradient})`}
						/>
						{/* "Typing…" indicator in place of a static "?" — three dots that
						    bounce one after another, like waiting on a text reply. The
						    outer <g> pops in/out with the cloud; each dot's bounce is its
						    own always-running infinite animation on a different property
						    (translateY vs the group's scale) so the two don't collide. */}
						<g className={styles.thoughtTypingDots}>
							<circle className={styles.typingDot} cx={350} cy={329} r={26} fill="#5c001c" />
							<circle className={styles.typingDot} cx={447.5} cy={329} r={26} fill="#5c001c" />
							<circle className={styles.typingDot} cx={545} cy={329} r={26} fill="#5c001c" />
						</g>
					</svg>
				) : null}
				{propState === "drawing" ? (
					<Image
						src={MARKER_IMAGE}
						alt=""
						width={MARKER_W}
						height={MARKER_H}
						className={`${styles.marker} ${styles.prop}`}
						data-leaving={propLeaving || undefined}
						aria-hidden="true"
					/>
				) : null}
				{propState === "writing" ? (
					<Image
						src={PENCIL_IMAGE}
						alt=""
						width={PENCIL_W}
						height={PENCIL_H}
						className={`${styles.pen} ${styles.prop}`}
						data-leaving={propLeaving || undefined}
						aria-hidden="true"
					/>
				) : null}
				{propState === "reading" ? (
					<Image
						src={BOOK_IMAGE}
						alt=""
						width={BOOK_W}
						height={BOOK_H}
						className={`${styles.book} ${styles.prop}`}
						data-leaving={propLeaving || undefined}
						aria-hidden="true"
					/>
				) : null}
				{sleeping ? (
					<div className={styles.zzz} aria-hidden="true">
						<Image
							src={Z_IMAGE}
							alt=""
							width={Z_W}
							height={Z_H}
							className={`${styles.zzzShape} ${styles.zzzBig}`}
						/>
						<Image
							src={Z_IMAGE}
							alt=""
							width={Z_W}
							height={Z_H}
							className={`${styles.zzzShape} ${styles.zzzSmall}`}
						/>
					</div>
				) : null}
			</div>
			{/* Sibling of .wobbleWrapper, not a child — so the confetti hangs
			    in the air independently instead of bouncing in lockstep with
			    the apple's own celebrateBounce transform. */}
			{celebrating ? (
				<div className={styles.confetti} aria-hidden="true">
					{CELEBRATE_PIECES.map((piece) => (
						<span
							key={piece.id}
							className={styles.confettiPiece}
							style={piece.style}
						/>
					))}
				</div>
			) : null}
		</div>
	);
});

function Eye({
	x,
	pupilOffset,
	scleraClipId,
}: {
	x: number;
	pupilOffset: Vec2;
	scleraClipId: string;
}) {
	return (
		<g transform={`translate(${x}, 0)`}>
			<path d={SCLERA_PATH} fill="#fff" />
			<g clipPath={`url(#${scleraClipId})`}>
				<g
					style={{
						transform: `translate(${pupilOffset.x}px, ${pupilOffset.y}px)`,
						transformBox: "view-box",
					}}
				>
					<path d={PUPIL_PATH} fill="#312424" />
				</g>
			</g>
		</g>
	);
}

// === Helpers =================================================================

// Outer rect minus a single lid shape: a rectangle from above the eye whose
// bottom edge is a shallow downward arc. The lid translates down with
// blinkPhase so the arc's lowest point traces from y=0 (eye top) to y=EYE_H
// (eye bottom). Drawn with clip-rule="evenodd".
const LID_CURVE_DEPTH = 50;
const LID_PAD = 200;

function eyelidCompoundPath(
	blinkPhase: number,
	curveDepth: number = LID_CURVE_DEPTH,
): string {
	const lidTopEdge = -curveDepth + blinkPhase * EYE_H;
	const xL = -LID_PAD;
	const xR = EYES_W + LID_PAD;
	const arcRx = (xR - xL) / 2;
	return (
		`M ${xL} ${-LID_PAD} H ${xR} V ${EYE_H + LID_PAD} H ${xL} Z ` +
		`M ${xL} ${-LID_PAD} H ${xR} V ${lidTopEdge} ` +
		`A ${arcRx} ${curveDepth} 0 0 1 ${xL} ${lidTopEdge} Z`
	);
}

// Blink phase as a function of normalized time t in [0, 1]. Returns 0..1..0
// with a brief plateau at 1: cubic ease-in close, hold, cubic ease-out open.
function blinkEase(t: number): number {
	if (t < BLINK_CLOSE_END) {
		const local = t / BLINK_CLOSE_END;
		return local * local * local;
	}
	if (t < BLINK_HOLD_END) {
		return 1;
	}
	const local = (t - BLINK_HOLD_END) / (1 - BLINK_HOLD_END);
	const inv = 1 - local;
	return inv * inv * inv;
}

// Normalize an angle delta to [-π, π] so the pupil takes the shortest arc.
function normalizeAngle(diff: number): number {
	while (diff > Math.PI) diff -= 2 * Math.PI;
	while (diff < -Math.PI) diff += 2 * Math.PI;
	return diff;
}

// === Hooks ===================================================================

function useEyelidIds() {
	const prefix = useId().replace(/[:]/g, "");
	return {
		sclera: `${prefix}-sclera`,
		blink: `${prefix}-blink`,
		celebrate: `${prefix}-celebrate`,
		thoughtDotSmallGradient: `${prefix}-thought-dot-small-gradient`,
		thoughtDotMediumGradient: `${prefix}-thought-dot-medium-gradient`,
		thoughtCloudGradient: `${prefix}-thought-cloud-gradient`,
	};
}

// Drives the pupil angle. While trackCursor is true, eases toward the cursor
// direction (relative to face center) along the shortest arc. While false,
// eases back to the default resting angle.

// The face's screen position is cached on layout changes and refreshed on
// pointer movement too. Ancestor transform animations do not notify a
// ResizeObserver, so the live read keeps the pupils anchored while the mascot
// glides between narrative poses.

type PupilPoseMode =
	| "cursor"
	| "thinking"
	| "drawing"
	| "reading"
	| "writing";

const PHASE_LISTS: Partial<
	Record<PupilPoseMode, Array<{ angle: number; holdMs: number }>>
> = {
	thinking: THINKING_PHASES,
	reading: READING_PHASES,
	writing: WRITING_PHASES,
};

function useRimAngle(
	svgRef: RefObject<SVGSVGElement | null>,
	trackCursor: boolean,
	mode: PupilPoseMode = "cursor",
): number {
	const [angle, setAngle] = useState(DEFAULT_ANGLE);
	const angleRef = useRef(DEFAULT_ANGLE);
	const targetAngleRef = useRef(DEFAULT_ANGLE);
	const faceCenterRef = useRef<Vec2 | null>(null);
	const refreshFaceCenter = useCallback(() => {
		const svg = svgRef.current;
		if (!svg) return;
		const rect = svg.getBoundingClientRect();
		if (rect.width === 0 || rect.height === 0) return;
		faceCenterRef.current = {
			x: rect.left + (PLACEMENT.x + PLACEMENT.w / 2) * rect.width,
			y: rect.top + (PLACEMENT.y + PLACEMENT.h / 2) * rect.height,
		};
	}, [svgRef]);

	// Cache ordinary layout changes; pointer movement also refreshes it because
	// transformed ancestors can move the SVG without notifying ResizeObserver.
	useEffect(() => {
		const svg = svgRef.current;
		if (!svg) return;

		refreshFaceCenter();
		const observer = new ResizeObserver(refreshFaceCenter);
		observer.observe(svg);
		window.addEventListener("resize", refreshFaceCenter);

		return () => {
			observer.disconnect();
			window.removeEventListener("resize", refreshFaceCenter);
		};
	}, [svgRef, refreshFaceCenter]);

	useEffect(() => {
		const easing =
			mode === "reading"
				? READING_ANGLE_EASING
				: mode === "thinking" || mode === "drawing" || mode === "writing"
					? THINKING_ANGLE_EASING
					: 0.25;
		let rafId: number | null = null;

		const tick = () => {
			const diff = normalizeAngle(targetAngleRef.current - angleRef.current);
			if (Math.abs(diff) < 0.005) {
				angleRef.current = targetAngleRef.current;
				setAngle(targetAngleRef.current);
				rafId = null;
				return;
			}
			angleRef.current += diff * easing;
			setAngle(angleRef.current);
			rafId = requestAnimationFrame(tick);
		};

		const startTick = () => {
			if (rafId === null) rafId = requestAnimationFrame(tick);
		};

		const phases = PHASE_LISTS[mode];
		if (phases) {
			let timer = 0;
			let phaseIndex = 0;
			const runPhase = () => {
				const phase = phases[phaseIndex % phases.length]!;
				targetAngleRef.current = phase.angle;
				startTick();
				phaseIndex += 1;
				timer = window.setTimeout(runPhase, phase.holdMs);
			};
			runPhase();
			return () => {
				window.clearTimeout(timer);
				if (rafId !== null) cancelAnimationFrame(rafId);
			};
		}

		if (mode === "drawing") {
			targetAngleRef.current = DRAWING_ANGLE;
			startTick();
			return () => {
				if (rafId !== null) cancelAnimationFrame(rafId);
			};
		}

		if (!trackCursor) {
			targetAngleRef.current = DEFAULT_ANGLE;
			startTick();
			return () => {
				if (rafId !== null) cancelAnimationFrame(rafId);
			};
		}

		const handleMouseMove = (event: MouseEvent) => {
			refreshFaceCenter();
			const face = faceCenterRef.current;
			if (!face) return;
			const dx = event.clientX - face.x;
			const dy = event.clientY - face.y;
			if (dx === 0 && dy === 0) return;
			targetAngleRef.current = Math.atan2(dy, dx);
			startTick();
		};

		window.addEventListener("mousemove", handleMouseMove);
		return () => {
			window.removeEventListener("mousemove", handleMouseMove);
			if (rafId !== null) cancelAnimationFrame(rafId);
		};
	}, [trackCursor, mode, refreshFaceCenter]);

	return angle;
}

// Drives the blink phase 0..1..0 over `durationMs` when `trigger` is called.
function useBlinkPhase(durationMs: number) {
	const [value, setValue] = useState(0);
	const rafRef = useRef<number | null>(null);
	const startRef = useRef<number>(0);

	const trigger = useCallback(() => {
		if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
		startRef.current = performance.now();

		const tick = (now: number) => {
			const t = (now - startRef.current) / durationMs;
			if (t >= 1) {
				setValue(0);
				rafRef.current = null;
				return;
			}
			setValue(blinkEase(t));
			rafRef.current = requestAnimationFrame(tick);
		};
		rafRef.current = requestAnimationFrame(tick);
	}, [durationMs]);

	useEffect(() => {
		return () => {
			if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
		};
	}, []);

	return { value, trigger };
}

// When enabled, calls `trigger` at a random interval in [AUTO_BLINK_MIN_MS,
// AUTO_BLINK_MAX_MS]. Pauses while the tab is hidden.
function useAutoBlink(trigger: () => void, enabled: boolean): void {
	useEffect(() => {
		if (!enabled) return;
		let timer = 0;

		const cancel = () => {
			if (timer) {
				window.clearTimeout(timer);
				timer = 0;
			}
		};

		const scheduleNext = () => {
			cancel();
			const delay =
				AUTO_BLINK_MIN_MS +
				Math.random() * (AUTO_BLINK_MAX_MS - AUTO_BLINK_MIN_MS);
			timer = window.setTimeout(() => {
				trigger();
				scheduleNext();
			}, delay);
		};

		const handleVisibilityChange = () => {
			if (document.hidden) cancel();
			else scheduleNext();
		};

		if (!document.hidden) scheduleNext();
		document.addEventListener("visibilitychange", handleVisibilityChange);

		return () => {
			cancel();
			document.removeEventListener("visibilitychange", handleVisibilityChange);
		};
	}, [enabled, trigger]);
}

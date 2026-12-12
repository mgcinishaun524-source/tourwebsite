/**
 * Drifting spray over the Victoria Falls hero photo.
 *
 * The layer copies the photo's own cover-crop (same aspect ratio, centred),
 * so the mist stays over the plume at any screen size. Two blurred copies of
 * the plume rise and fade out of phase, two layers of a seamless cloud
 * texture roll upwards through the spray, and soft haze puffs lift off the
 * lip of the falls. Streaks of white water also run down the curtain of the
 * falls itself. Only transform and opacity animate. Disabled for
 * prefers-reduced-motion (see .falls-mist rules in index.css).
 */
interface FallsMistProps {
  /** The hero photo; used as the texture for the drifting plume layers. */
  src: string;
  /** Width / height of the photo. */
  aspect: number;
}

/**
 * Outline of the falling-water curtain, in % of the photo (x, y), traced from
 * hero_victoria_falls. Feathered with a blur so the edges never show.
 */
const CURTAIN = '46,39 55,43.5 62,47.5 68,51.5 73,56.5 78,62 82,66 86,70.5 86.5,78 83.5,85 80.5,88.5 76,86.5 71,81.5 66,74 61,65.5 56.5,58.5 52,54 46,49.5';
const CURTAIN_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><filter id='f'><feGaussianBlur stdDeviation='0.7'/></filter><polygon points='${CURTAIN}' fill='white' filter='url(#f)'/></svg>`,
)}")`;

const PUFFS = [
  { left: '38%', top: '30%', size: '22%', delay: '0s', dur: '14s' },
  { left: '45%', top: '34%', size: '18%', delay: '-4s', dur: '12s' },
  { left: '31%', top: '24%', size: '20%', delay: '-8s', dur: '16s' },
  { left: '52%', top: '38%', size: '14%', delay: '-2s', dur: '11s' },
  { left: '42%', top: '18%', size: '24%', delay: '-10s', dur: '18s' },
];

export function FallsMist({ src, aspect }: FallsMistProps) {
  // Seamless cloud texture kept beside the hero photo.
  const texture = src.replace(/[^/]+$/, 'mist-texture.png');
  const water = src.replace(/[^/]+$/, 'water-texture.png');
  return (
    <div aria-hidden="true" className="falls-mist">
      <div className="falls-mist__frame" style={{ ['--ar' as string]: aspect }}>
        <div className="falls-water" style={{ maskImage: CURTAIN_MASK, WebkitMaskImage: CURTAIN_MASK }}>
          <i className="falls-water__sheet falls-water__sheet--a" style={{ backgroundImage: `url(${water})` }} />
          <i className="falls-water__sheet falls-water__sheet--b" style={{ backgroundImage: `url(${water})` }} />
        </div>
        <div className="falls-mist__plume falls-mist__plume--a" style={{ backgroundImage: `url(${src})` }} />
        <div className="falls-mist__plume falls-mist__plume--b" style={{ backgroundImage: `url(${src})` }} />
        <div className="falls-mist__clouds">
          <i className="falls-mist__cloud falls-mist__cloud--a" style={{ backgroundImage: `url(${texture})` }} />
          <i className="falls-mist__cloud falls-mist__cloud--b" style={{ backgroundImage: `url(${texture})` }} />
        </div>
        {PUFFS.map((p, i) => (
          <span
            key={i}
            className="falls-mist__puff"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              animationDelay: p.delay,
              animationDuration: p.dur,
            }}
          />
        ))}
      </div>
    </div>
  );
}

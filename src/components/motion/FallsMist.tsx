/**
 * Drifting spray over the Victoria Falls hero photo.
 *
 * The layer copies the photo's own cover-crop (same aspect ratio, centred),
 * so the mist stays over the plume at any screen size. Two blurred copies of
 * the plume rise and fade out of phase, two layers of a seamless cloud
 * texture roll upwards through the spray, and soft haze puffs lift off the
 * lip of the falls. Only transform and opacity animate. Disabled for
 * prefers-reduced-motion (see .falls-mist rules in index.css).
 */
interface FallsMistProps {
  /** The hero photo; used as the texture for the drifting plume layers. */
  src: string;
  /** Width / height of the photo. */
  aspect: number;
}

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
  return (
    <div aria-hidden="true" className="falls-mist">
      <div className="falls-mist__frame" style={{ ['--ar' as string]: aspect }}>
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

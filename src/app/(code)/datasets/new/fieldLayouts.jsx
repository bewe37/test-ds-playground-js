// Each sport's field, as a dataset's Location coding draws on it: its size in metres (so it's drawn to
// scale), its surface colour, and its markings. The Basics step draws it small, in colour, as a picture
// of the choice (FieldPreview); the coding page's Location block draws the markings alone, in the theme's
// quiet lines, to tap on.

const line = 'rgb(255 255 255 / 0.4)';
const faint = 'rgb(255 255 255 / 0.22)';

/** Each layout: its size in metres, the surface colour, and its markings. */
export const fieldLayouts = {
  // 100m between the try lines, 10m in-goals, 70m wide.
  rugby: {
    width: 120,
    height: 70,
    surface: '#233e2a',
    draw: () => (
      <>
        {[10, 110, 32, 88, 60].map((x) => (
          <line key={x} x1={x} y1={0} x2={x} y2={70} stroke={line} />
        ))}
        {[15, 50, 70, 105].map((x) => (
          <line key={x} x1={x} y1={0} x2={x} y2={70} stroke={faint} strokeDasharray="3 3" />
        ))}
        {[5, 15, 55, 65].map((y) => (
          <line key={y} x1={10} y1={y} x2={110} y2={y} stroke={faint} strokeDasharray="3 3" />
        ))}
        {[10, 110].map((x) => [32.2, 37.8].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={0.7} fill={line} />))}
      </>
    ),
  },
  soccer: {
    width: 105,
    height: 68,
    surface: '#233e2a',
    draw: () => (
      <>
        <line x1={52.5} y1={0} x2={52.5} y2={68} stroke={line} />
        <circle cx={52.5} cy={34} r={9.15} fill="none" stroke={line} />
        {[0, 105].map((x) => {
          const dir = x === 0 ? 1 : -1;
          return (
            <g key={x}>
              <rect x={x === 0 ? 0 : 105 - 16.5} y={13.85} width={16.5} height={40.3} fill="none" stroke={line} />
              <rect x={x === 0 ? 0 : 105 - 5.5} y={24.85} width={5.5} height={18.3} fill="none" stroke={line} />
              <circle cx={x + dir * 11} cy={34} r={0.6} fill={line} />
            </g>
          );
        })}
      </>
    ),
  },
  basketball: {
    width: 28,
    height: 15,
    surface: '#4a3b2c',
    draw: () => (
      <>
        <line x1={14} y1={0} x2={14} y2={15} stroke={line} />
        <circle cx={14} cy={7.5} r={1.8} fill="none" stroke={line} />
        {[0, 28].map((x) => {
          const dir = x === 0 ? 1 : -1;
          return (
            <g key={x}>
              <rect x={x === 0 ? 0 : 28 - 5.8} y={5.05} width={5.8} height={4.9} fill="none" stroke={line} />
              <path d={`M${x} 0.9 H${x + dir * 2.99} A6.75 6.75 0 0 ${dir === 1 ? 1 : 0} ${x + dir * 2.99} 14.1 H${x}`} fill="none" stroke={line} />
            </g>
          );
        })}
      </>
    ),
  },
  hockey: {
    width: 60,
    height: 26,
    surface: '#2c3c45',
    draw: () => (
      <>
        <line x1={30} y1={0} x2={30} y2={26} stroke="rgb(229 72 77 / 0.6)" />
        {[22.5, 37.5].map((x) => (
          <line key={x} x1={x} y1={0} x2={x} y2={26} stroke="rgb(91 141 239 / 0.6)" />
        ))}
        {[4, 56].map((x) => (
          <line key={x} x1={x} y1={0} x2={x} y2={26} stroke="rgb(229 72 77 / 0.45)" />
        ))}
        <circle cx={30} cy={13} r={4.5} fill="none" stroke={line} />
        {[10, 50].map((x) => [6.5, 19.5].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={4.5} fill="none" stroke={faint} />))}
      </>
    ),
  },
  tennis: {
    width: 36.6,
    height: 18,
    surface: '#2b3a52',
    // A doubles court (23.77 × 10.97m) with its singles sidelines, service lines 6.4m from the net, and the net.
    draw: () => (
      <>
        <rect x={6.415} y={3.515} width={23.77} height={10.97} fill="none" stroke={line} />
        <line x1={6.415} y1={4.885} x2={30.185} y2={4.885} stroke={line} />
        <line x1={6.415} y1={13.115} x2={30.185} y2={13.115} stroke={line} />
        <line x1={11.9} y1={4.885} x2={11.9} y2={13.115} stroke={line} />
        <line x1={24.7} y1={4.885} x2={24.7} y2={13.115} stroke={line} />
        <line x1={11.9} y1={9} x2={24.7} y2={9} stroke={line} />
        <line x1={18.3} y1={2.6} x2={18.3} y2={15.4} stroke="rgb(255 255 255 / 0.6)" />
      </>
    ),
  },
};

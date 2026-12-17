import { useMemo } from 'react';
import mug from '../art/props/mug.svg';
import candle from '../art/props/candle.svg';
import flame from '../art/props/flame.svg';
import plant from '../art/props/plant.svg';
import pencil from '../art/props/pencil.svg';
import cake from '../art/props/cake.svg';
import fir from '../art/props/fir.svg';

const PARTY = ['#ffd45c', '#e0574c', '#7fc4d6', '#f0a3ae', '#8fc46a'];
const SNOW = ['#fff8e8'];

// Purely decorative... everything here is hidden from screen readers.
export default function Scene({ occasion }) {
  const party = occasion === 'birthday';
  const bits = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        left: `${(i * 37) % 100}%`,
        size: 4 + (i % 3) * 2,
        delay: `${-((i * 1.7) % 14)}s`,
        duration: `${9 + (i % 7) * 1.4}s`,
      })),
    [],
  );
  const colors = party ? PARTY : SNOW;

  return (
    <>
      {/* light and weather stay with the screen */}
      <div className="scene" aria-hidden="true">
        <div className="lamp" />
        <div className="sky">
          {bits.map((b, i) => (
            <i key={i} style={{ left: b.left, width: b.size, height: b.size, background: colors[i % colors.length], animationDelay: b.delay, animationDuration: b.duration }} />
          ))}
        </div>
      </div>
      {/* everything lying on the table scrolls with the table */}
      <div className="tabletop" aria-hidden="true">
        <div className={party ? 'garland bunting' : 'garland lights'}>
          {Array.from({ length: 40 }, (_, i) => (
            <i key={i} style={{ '--c': PARTY[i % PARTY.length], '--i': i }} />
          ))}
        </div>
        <div className="prop mug">
          <img src={mug} alt="" />
          <b /><b /><b />
        </div>
        <div className="prop candle">
          <img src={candle} alt="" />
          <img className="flame" src={flame} alt="" />
        </div>
        <img className="prop plant" src={plant} alt="" />
        <img className="prop pencil" src={pencil} alt="" />
        <img className="prop season" src={party ? cake : fir} alt="" />
      </div>
    </>
  );
}

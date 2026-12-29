import type { Hazard } from '@/domain/campaign';
import hurricane from './art/hurricane.svg';
import cyclone from './art/cyclone.svg';
import tornado from './art/tornado.svg';
import flood from './art/flood.svg';
import tsunami from './art/tsunami.svg';
import wildfire from './art/wildfire.svg';
import volcano from './art/volcano.svg';
import earthquake from './art/earthquake.svg';
import drought from './art/drought.svg';
import landslide from './art/landslide.svg';
import mudslide from './art/mudslide.svg';
import blizzard from './art/blizzard.svg';
import icestorm from './art/icestorm.svg';
import hailstorm from './art/hailstorm.svg';
import avalanche from './art/avalanche.svg';

/** One scene per hazard. A new hazard won't compile until it has its own. */
const SCENES: Record<Hazard, string> = {
  hurricane,
  cyclone,
  tornado,
  flood,
  tsunami,
  wildfire,
  volcano,
  earthquake,
  drought,
  landslide,
  mudslide,
  blizzard,
  icestorm,
  hailstorm,
  avalanche,
};

/** Decorative: the title beside it already names the disaster. */
export function HazardArt({ hazard }: { hazard: Hazard }) {
  return <img src={SCENES[hazard]} alt="" width={800} height={400} loading="lazy" decoding="async" className="aspect-[2/1] w-full object-cover" />;
}

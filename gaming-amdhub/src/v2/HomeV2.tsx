import './v2.css';
import { CreatorBuilds } from './CreatorBuilds';
import { DoorsV2 } from './DoorsV2';
import { Explainers } from './Explainers';
import { FindSeller } from './FindSeller';
import { GameCheck } from './GameCheck';
import { ChipStory } from './ChipStory';
import { CompareV2 } from './CompareV2';
import { RadeonZoom } from './RadeonZoom';
import { Usps } from './Usps';
import { PhoneActionBar } from './PhoneActionBar';
import { PresenceBand } from './PresenceBand';

/** NEW_HOME_V2 · merged hero (replaces the original hero while the flag is on). */
export function HomeV2Hero() {
  return (
    <div className="v2" data-layer="home-v2">
      <ChipStory />
    </div>
  );
}

/** NEW_HOME_V2 · story and first step: presence, merged doors, game check, explainers, creators. */
export function HomeV2Lead() {
  return (
    <div className="v2" data-layer="home-v2">
      <RadeonZoom />
      <Usps />
      <PresenceBand />
      <DoorsV2 />
      <GameCheck />
    </div>
  );
}

/** NEW_HOME_V2 · after the locked strip / FPS / build journey: explainers, creator builds, compare. */
export function HomeV2Mid() {
  return (
    <div className="v2" data-layer="home-v2">
      <Explainers />
      <CreatorBuilds />
      <CompareV2 />
    </div>
  );
}

/** NEW_HOME_V2 · merged seller section (replaces the original Sellers) + phone bar. */
export function HomeV2Tail() {
  return (
    <div className="v2" data-layer="home-v2">
      <FindSeller />
      <PhoneActionBar />
    </div>
  );
}

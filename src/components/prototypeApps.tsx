import type { DeviceApp } from './DeviceFrame';
import HomeTimelineApp, { HomeTimelineIcon } from './housing-app/HomeTimelineApp';
import MtaApp, { MtaIcon } from './mta-app/MtaApp';

export const HOUSING_FIGMA =
  'https://www.figma.com/proto/tT7ysdhmstk0xfFosfKxIR/Student-Housing_TimelineV2?node-id=1-3&starting-point-node-id=1%3A3';
export const PULLBACK_LIVE = 'https://ryanyu0410.github.io/pullback/';

export const housingApp: DeviceApp = {
  name: 'HomeTimeline',
  icon: <HomeTimelineIcon />,
  wallpaper: 'linear-gradient(165deg, #7E9799 0%, #B8B3A6 52%, #E6D9C7 100%)',
  render: () => <HomeTimelineApp />,
};

const pullIcon = (
    <span className="flex h-full w-full items-center justify-center" style={{ background: '#F6F4F0' }}>
      <svg width="46" height="60" viewBox="0 0 46 60" aria-hidden>
        <path d="M23 2v24" stroke="#2F4A3A" strokeWidth="3" strokeLinecap="round" />
        <path d="M23 24c9 0 14 9 14 18 0 8-6 14-14 14S9 50 9 42c0-9 5-18 14-18Z" fill="#2F4A3A" />
        <circle cx="23" cy="44" r="4" fill="#F6F4F0" />
      </svg>
    </span>
);

/* MTA Live Arrivals: a coded version of the TrainUI phone app with simulated live data. */
export const mtaApp: DeviceApp = {
  name: 'MTA Live',
  icon: <MtaIcon />,
  wallpaper: 'linear-gradient(165deg, #1B2A1F 0%, #2F4A2A 45%, #6CBE45 100%)',
  darkStatus: true,
  render: () => <MtaApp />,
};

/* The live PullBack web app, running inside the phone. It only loads once the app is opened. */
export const pullbackApp: DeviceApp = {
  name: 'Pull It',
  icon: pullIcon,
  wallpaper: 'linear-gradient(165deg, #3E5A45 0%, #9FB083 50%, #F1E6CF 100%)',
  render: () => (
    /* An embedded page can't read the phone's safe areas, so the frame pads it:
       the status bar on top, and whatever the home bar needs beyond the app's own 22px nav padding. */
    <div className="absolute inset-0" style={{ background: '#FFF8EE', paddingTop: 'var(--status-pad, 47px)', paddingBottom: 'var(--home-pad, 0px)' }}>
      <iframe src={PULLBACK_LIVE} title="Pull It, the PullBack study app" className="block h-full w-full border-0" allow="fullscreen" />
    </div>
  ),
};

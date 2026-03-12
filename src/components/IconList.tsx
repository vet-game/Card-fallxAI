'use client';

import { icon, click } from './utils/assetPaths';

interface IconListProps {
  setShowLevelEffectModal: (v: boolean) => void;
  setShowLogModal: (v: boolean) => void;
  setShowSettingsModal: (v: boolean) => void;
  setShowHelpModal: (v: boolean) => void;
  playAudio: (src: string) => void;
}

const IconList: React.FC<IconListProps> = ({
  setShowLevelEffectModal, setShowLogModal, setShowSettingsModal, setShowHelpModal, playAudio,
}) => {
  const handleClick = (setter: (v: boolean) => void) => () => {
    setter(true);
    playAudio(click);
  };

  return (
    <div className="flex justify-end">
      <div className="inline-block px-1 rounded bg-white/20">
        <div className="flex m-2 gap-3">
          <img src={icon.effect} className="cursor-pointer w-6 h-6" alt="effect" title="Level effect" onClick={handleClick(setShowLevelEffectModal)} />
          <img src={icon.log} className="cursor-pointer w-6 h-6" alt="log" title="Battle log" onClick={handleClick(setShowLogModal)} />
          <img src={icon.settings} className="cursor-pointer w-6 h-6" alt="settings" title="Settings" onClick={handleClick(setShowSettingsModal)} />
          <img src={icon.help} className="cursor-pointer w-6 h-6" alt="help" title="Help" onClick={handleClick(setShowHelpModal)} />
        </div>
      </div>
    </div>
  );
};

export default IconList;

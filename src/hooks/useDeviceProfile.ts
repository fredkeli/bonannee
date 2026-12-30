import { useEffect, useState } from 'react';

export type DeviceKind = 'mobile' | 'tablet' | 'desktop';
export type QualityTier = 'eco' | 'balanced' | 'high';

export interface DeviceProfile {
  kind: DeviceKind;
  isTouch: boolean;
  isPortrait: boolean;
  isLandscape: boolean;
  recommendedQuality: QualityTier;
  width: number;
  height: number;
}

function detectProfile(): DeviceProfile {
  if (typeof window === 'undefined') {
    return {
      kind: 'desktop',
      isTouch: false,
      isPortrait: false,
      isLandscape: true,
      recommendedQuality: 'high',
      width: 1280,
      height: 720,
    };
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const minDim = Math.min(w, h);
  const maxDim = Math.max(w, h);
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const hasTouch = coarse || navigator.maxTouchPoints > 0 || 'ontouchstart' in window;

  let kind: DeviceKind = 'desktop';
  if (hasTouch) {
    // Smartphones usually have shortest side < 600px or max side < 960px
    kind = minDim < 600 || (maxDim < 920 && w <= 920) ? 'mobile' : 'tablet';
  } else if (w < 680) {
    kind = 'mobile';
  } else if (w < 1024) {
    kind = 'tablet';
  }

  // Smart performance tier heuristic for mid-range phones & battery life
  const nav = navigator as Navigator & { deviceMemory?: number };
  const mem = nav.deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  let recommendedQuality: QualityTier = 'high';
  if (kind === 'mobile') {
    recommendedQuality = mem <= 3 || cores <= 4 ? 'eco' : 'balanced';
  } else if (kind === 'tablet') {
    recommendedQuality = 'balanced';
  } else if (mem <= 4 && cores <= 4) {
    recommendedQuality = 'balanced';
  }

  return {
    kind,
    isTouch: hasTouch || kind !== 'desktop',
    isPortrait: h >= w,
    isLandscape: w > h,
    recommendedQuality,
    width: w,
    height: h,
  };
}

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(detectProfile);

  useEffect(() => {
    const update = () => setProfile(detectProfile());
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    const mq = window.matchMedia?.('(pointer: coarse)');
    mq?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      mq?.removeEventListener?.('change', update);
    };
  }, []);

  return profile;
}

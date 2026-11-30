import type { Landmark } from '@/services/tracking/types'

export function isFingerExtended(
    landmarks: Landmark[],
    tipIndex: number,
    pipIndex: number
): boolean {

    const tipY = landmarks[tipIndex].y;
    const pipY = landmarks[pipIndex].y;

    return tipY < pipY - 0.04;
}

export function getFingerStates(landmarks: Landmark[], handedness:'Left'|'Right') {

    return {
        thumb: isThumbExtended(landmarks, handedness),
        index: isFingerExtended(landmarks, 8, 6),
        middle: isFingerExtended(landmarks, 12, 10),
        ring: isFingerExtended(landmarks, 16, 14),
        pinky: isFingerExtended(landmarks, 20, 18),
    };

    
}

export function isThumbExtended(
  landmarks: Landmark[],
  handedness: 'Left' | 'Right'
): boolean {
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];

  if (handedness === 'Right') {
    return thumbTip.x < thumbIp.x - 0.02;
  }

  return thumbTip.x > thumbIp.x + 0.02;
}


export function isGestureMatched(
  current: ReturnType<typeof getFingerStates>,
  target: ReturnType<typeof getFingerStates>
): boolean {
  return (
    current.thumb === target.thumb &&
    current.index === target.index &&
    current.middle === target.middle &&
    current.ring === target.ring &&
    current.pinky === target.pinky
  );
}


export const targetGestures = [
  {
    name: 'Index Finger',
    fingers: {
      thumb: false,
      index: true,
      middle: false,
      ring: false,
      pinky: false,
    },
  },
  {
    name: 'Open Hand',
    fingers: {
      thumb: true,
      index: true,
      middle: true,
      ring: true,
      pinky: true,
    },
  },
  {
    name: 'Fist',
    fingers: {
      thumb: false,
      index: false,
      middle: false,
      ring: false,
      pinky: false,
    },
  },
];
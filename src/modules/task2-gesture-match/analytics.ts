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

export function isThumbUp(landmarks: Landmark[],fingers:ReturnType<typeof getFingerStates>): boolean{
  const thumbTip = landmarks[4]
  const thumbIp = landmarks[3]

  const thumbPointingUp =  thumbTip.y < thumbIp.y - 0.04

  return (
    thumbPointingUp && 
    !fingers.index &&
    !fingers.middle &&
    !fingers.ring &&
    !fingers.pinky
  );

}

export function getThumbIndexDistance(landmarks: Landmark[]): number{
  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];

  const dx = thumbTip.x - indexTip.x
  const dy = thumbTip.y - indexTip.y

  return Math.sqrt(dx*dx + dy*dy)
}

export function isOkSign(landmarks: Landmark[]): boolean{
  return getThumbIndexDistance(landmarks) < 0.04;
}

export function detectGesture(landmarks: Landmark[],handedness: 'Left'|'Right'): string|null{

  const fingers = getFingerStates(landmarks, handedness)

  
  const thumbIndexDistance = getThumbIndexDistance(landmarks)

   if (
    isThumbUp(landmarks, fingers)
  ) {
    return 'Thumbs Up';
  }

  
  if (
    fingers.index &&
    fingers.middle &&
    !fingers.ring &&
    !fingers.pinky
  ) {
    return 'Victory';
  }

  
  if (
    fingers.index &&
    !fingers.middle &&
    !fingers.ring &&
    !fingers.pinky
  ) {
    return 'Index Finger';
  }

  
  if (
    fingers.thumb &&
    fingers.index &&
    fingers.middle &&
    fingers.ring &&
    fingers.pinky
  ) {
    return 'Open Hand';
  }


  if (
    thumbIndexDistance < 0.04 &&
    fingers.middle &&
    fingers.ring &&
    fingers.pinky
  ) {
    return 'OK Sign';
  }
  if (
    !fingers.index &&
    !fingers.middle &&
    !fingers.ring &&
    !fingers.pinky &&
    !isThumbUp(landmarks, fingers)
  ) {
    return 'Fist'
  }

  return null;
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
  { name: 'Thumbs Up' },
  { name: 'Victory' },
  { name: 'Index Finger' },
  { name: 'Open Hand' },
  { name: 'OK Sign' },
  { name: 'Fist' },
];
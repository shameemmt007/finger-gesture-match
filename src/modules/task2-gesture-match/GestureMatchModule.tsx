
import { useRef } from 'react';
import { CameraView } from '@/components/camera/CameraView';
import { useCamera } from '@/hooks/useCamera';
import { useTracker } from '@/hooks/useTracker';

import { getFingerStates, isGestureMatched } from './analytics';

function GestureMatchModule() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const camera = useCamera(videoRef);
  const cameraActive = camera.status === 'active';

  const tracker = useTracker({
    kind: 'hands',
    videoRef,
    canvasRef,
    enabled: cameraActive,
  });

  const hand = tracker.frame?.hands?.[0];

  const fingerStates = hand
    ? getFingerStates(hand.landmarks,hand.handedness)
    : null;

  const targetGesture = {
    thumb: true,
    index: true,
    middle: true,
    ring: true,
    pinky: true,
  };

  const isMatched = fingerStates
    ? isGestureMatched(fingerStates, targetGesture): false;

  return (
    <div>
      <h1>Finger Gesture Match</h1>

      <CameraView
        videoRef={videoRef}
        canvasRef={canvasRef}
        live={cameraActive}
      />

      <button
        onClick={() => void camera.start(camera.deviceId)}
        disabled={cameraActive || camera.status === 'starting'}
      >
        Start Camera
      </button>

      <button onClick={camera.stop} disabled={!cameraActive}>
        Stop Camera
      </button>

      <p>Camera status: {camera.status}</p>
      <p>Tracking status: {tracker.status}</p>

      <h2>Finger Detection</h2>

      {fingerStates ? (
        <pre>{JSON.stringify(fingerStates, null, 2)}</pre>
      ) : (
        <p>Show your hand to the camera.</p>
      )}

      <h2>Gesture Match</h2>
        <p>{isMatched ? 'Gesture Matched!' : 'Keep Trying!'}</p>

      {tracker.error && <p>{tracker.error.message}</p>}
    </div>
  );
}

export default GestureMatchModule;

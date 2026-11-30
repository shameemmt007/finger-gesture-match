import './gestureMatch.css'

import { useEffect, useRef, useState } from 'react';
import { CameraView } from '@/components/camera/CameraView';
import { useCamera } from '@/hooks/useCamera';
import { useTracker } from '@/hooks/useTracker';

import { getFingerStates, isGestureMatched, targetGestures } from './analytics';



function GestureMatchModule() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const camera = useCamera(videoRef);
  const cameraActive = camera.status === 'active';


  const [currentChallenge, setCurrentChallenge] = useState(0);
  const targetGesture = targetGestures[currentChallenge];

  const [score, setScore] = useState(0);
  const scoredChallenges = useRef<number[]>([]);

  const [completedChallenges, setCompletedChallenges] = useState<number[]>([])

  const allChallengesCompleted = completedChallenges.length === targetGestures.length;


  const handlePlayAgain = () =>{
    setCurrentChallenge(0)
    setScore(0)
    setCompletedChallenges([])
    scoredChallenges.current = ([])
  }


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


  const isMatched = fingerStates
    ? isGestureMatched(fingerStates, targetGesture.fingers): false;

    useEffect(()=>{
      if (isMatched && !scoredChallenges.current.includes(currentChallenge)) {
        setScore((previous)=>previous+10);
        scoredChallenges.current.push(currentChallenge)

        setCompletedChallenges((previous)=>[
          ...previous,currentChallenge
        ])
      }
    },[isMatched, currentChallenge])



  return (
    <div>
      <h1>Finger Gesture Match</h1>

      <h2>score{score}</h2>

      <h2>Challenge Progress</h2>

      <p>compleated: {completedChallenges.length} / {targetGestures.length}</p>
      <progress value={completedChallenges.length} max={targetGestures.length} />

      <h2>Target Gesture: {targetGesture.name}</h2>

      {Object.entries(targetGesture.fingers).map(([finger, extended])=>(
        <p key={finger}>{finger}: {extended ? "Extended":"Folded"}</p>
      ))}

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

      <button
        onClick={() =>
          setCurrentChallenge((previous) =>
            (previous + 1) % targetGestures.length)
          }
        >
          Next Challenge
      </button>

      {allChallengesCompleted && (
        <div className="completion-screen">
          <h2>🎉 Congratulations!</h2>
          <p>You completed all challenges!</p>
          <h3>Final Score: {score}</h3>
          <p>
            Completed: {completedChallenges.length} / {targetGestures.length}
          </p>
        </div>
      )}

      <button onClick={handlePlayAgain}>PlayAgain</button>

      {tracker.error && <p>{tracker.error.message}</p>}
    </div>
  );
}

export default GestureMatchModule;

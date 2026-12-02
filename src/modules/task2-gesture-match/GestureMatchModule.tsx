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

  const isCurrentChallengesCompleated = completedChallenges.includes(currentChallenge)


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

  const gestureIcons: Record<string, string> = {
    "Index Finger": "☝️",
    "Open Hand": "🖐️",
    "Fist": "✊",
  };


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

    <main className='game-screen'>
      <div className='camera-hidden' aria-hidden = 'true'>
        <CameraView
          videoRef={videoRef}
          canvasRef={canvasRef}
          live={cameraActive}
        />
      </div>

      <header className='game-header'>
        <div className='game-logo'>✨ Finger Adventure</div>

        <div className='game-score'>⭐ {score} Points</div>
      </header>

      <section className='game-world'>
        <div className='game-level'>
          LEVEL{currentChallenge+1}
        </div>

        <div className='game-character'>
          🧙‍♂️
        </div>

        <h1>Ready for an Adventure?</h1>

        <p className='game-description'>
          Help our little wizard compleate the finger challenges!
        </p>


        <div className='gesture-display'>
          <div className='gesture-icon'>
            {gestureIcons[targetGesture.name]}
          </div>

          <h2>{targetGesture.name}</h2>
          <p>Show this hand gesture to complete your mission!</p>

        </div>



        <div className='game-status'>
          {cameraActive ? '🟢 Camera tracking active': '📷 Camera needs permission to start'}
        </div>


        {!cameraActive && !allChallengesCompleted && (
          <button className='game-button'
            onClick={()=> void camera.start(camera.deviceId)}
            disabled={camera.status === 'starting'}
          >{camera.status === 'starting' ? 'starting Camera...' : '🚀 Start Adventure'}</button>
        )}

        {cameraActive && !allChallengesCompleted && (
          <>
            <div className="game-feedback">
              {isMatched
                ? '🎉 Amazing! You matched the gesture!'
                : '💪 Try the gesture to earn a star!'}
            </div>

            <button
              className="game-button"
              onClick={() =>
                setCurrentChallenge((previous) =>
                  (previous + 1) % targetGestures.length
                )
              }
              disabled={!isCurrentChallengesCompleated}
            >
              Next Challenge ➜
            </button>
          </>
        )}


        <div className='game-progress'>
          <div className='progress-label'>
            <span>Adventure Progress</span>
            <span>
              {completedChallenges.length}/{targetGestures.length}
            </span>
          </div>

          <progress
            value={completedChallenges.length}
            max={targetGestures.length}
          />
        </div>

        {allChallengesCompleted && (
          <div className='completion-screen'>
            <h2>🏆 You Did It!</h2>
            <p>You completed every challenge!</p>
            <h3>⭐ Final Score: {score}</h3>

            <button
              className="game-button"
              onClick={handlePlayAgain}
            >
              Play Again 🔄
            </button>
          </div>
        )}

        {tracker.error && (
          <p className="game-error">
            {tracker.error.message}
          </p>
        )}

      </section>

    </main>
  );
}

export default GestureMatchModule;

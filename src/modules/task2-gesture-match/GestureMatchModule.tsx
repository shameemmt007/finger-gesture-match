import './gestureMatch.css'
import confetti from 'canvas-confetti';

import { useEffect, useRef, useState } from 'react';
import { CameraView } from '@/components/camera/CameraView';
import { useCamera } from '@/hooks/useCamera';
import { useTracker } from '@/hooks/useTracker';

import { targetGestures, detectGesture } from './analytics';



function GestureMatchModule() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const camera = useCamera(videoRef);
  const cameraActive = camera.status === 'active';


  const [currentChallenge, setCurrentChallenge] = useState(0);
  const targetGesture = targetGestures[currentChallenge];

  const [score, setScore] = useState(0);
  const scoredChallenges = useRef<number[]>([]);

  const[holdProgress, setHoldProgress] = useState(0)
  const holdStartTime = useRef<number | null>(null);

  const [completedChallenges, setCompletedChallenges] = useState<number[]>([])

  const allChallengesCompleted = completedChallenges.length === targetGestures.length;


  const [showCamera, setShowCamera] = useState(false)


  const [timeLeft, setTimeLeft] = useState(60)
  const [gameStarted, setGameStarted] = useState(false)
  const [gameOver, setGameOver] = useState(false)

  const showResult = allChallengesCompleted || gameOver;
  const isWinner = allChallengesCompleted;


 

  const handleStartGame = () => {
  setTimeLeft(60);
  setScore(0);
  setCurrentChallenge(0);
  setCompletedChallenges([]);
  scoredChallenges.current = [];
  setHoldProgress(0);
  holdStartTime.current = null;
  setGameOver(false);
  setGameStarted(true);
};


  const tracker = useTracker({
    kind: 'hands',
    videoRef,
    canvasRef,
    enabled: cameraActive,
  });

  const hand = tracker.frame?.hands?.[0];

  const detectedGesture = hand
  ? detectGesture(hand.landmarks, hand.handedness)
  : null;

  const gestureIcons: Record<string, string> = {
  'Index Finger': '☝️',
  'Open Hand': '🖐️',
  'Fist': '✊',
  'Thumbs Up': '👍',
  'Victory': '✌️',
  'OK Sign': '👌',
};


  const isMatched = detectedGesture === targetGesture.name;

  useEffect(() => {
    if (!isMatched || scoredChallenges.current.includes(currentChallenge)) {
      holdStartTime.current = null;
      setHoldProgress(0);
      return;
    }

    holdStartTime.current = Date.now();

    const interval = setInterval(() => {
      const elapsed =
        (Date.now() - holdStartTime.current!) / 1000;

      setHoldProgress(Math.min(elapsed, 1.5));

      if (elapsed >= 1.5) {
        clearInterval(interval);
      }
    }, 50);

  return () => clearInterval(interval);
  }, [isMatched]);


    useEffect(()=>{
      if (holdProgress >= 1.5 && isMatched && !scoredChallenges.current.includes(currentChallenge)
          && gameStarted && !gameOver) {
        setScore((previous)=>previous+10);

        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
        const successSound = new Audio('/sounds/success.mp3');
        successSound.play().catch((error) => {
        console.error('Sound playback failed:', error);
        });


        scoredChallenges.current.push(currentChallenge)

        setCompletedChallenges((previous)=>[
          ...previous,currentChallenge
        ])

        setTimeout(() => {
          if (currentChallenge < targetGestures.length -1) {
            setCurrentChallenge(previous => previous+1);
            setHoldProgress(0);
            holdStartTime.current = null
          }
        },1000);
      }
    },[holdProgress,isMatched, currentChallenge,gameStarted,gameOver])

    useEffect(()=> {
      if (!gameStarted || gameOver) return

      if (timeLeft <= 0) {
        setGameOver(true);
        setGameStarted(false);
        return;
      }

      const timer = setInterval(() => {
        setTimeLeft((previous)=> previous-1)
      },1000);

      return ()=> clearInterval(timer);
    },[gameStarted, gameOver, timeLeft])

  return (

    <main className='game-screen'>
      <div className={showCamera ? 'camera-preview' : 'camera-hidden'} >
        <CameraView
          videoRef={videoRef}
          canvasRef={canvasRef}
          live={cameraActive}
        />
      </div>

      <header className='game-header'>
        <div className='game-logo'>✨ Finger Adventure</div>
        <div className="game-timer">
          ⏱️ {timeLeft}s
        </div>

        <button
          className={showCamera ? "non-camera-toggle" : "camera-toggle" }
          onClick={() => setShowCamera((previous) => !previous)}
        >
          {showCamera ? '📷 Hide Camera' : '📷 Show Camera'}
        </button>

        <div className='game-score'>⭐ {score} Points</div>
      </header>

      <section className='game-world'>
        <div className='game-level'>
          LEVEL{completedChallenges.length+1}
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
            onClick={ async ()=> {
              try {
                await camera.start(camera.deviceId);
                handleStartGame();

              } catch (error) {
                console.log('camera failed to start')
              }
            }}
            disabled = {camera.status === 'starting'}
          
          >
            {camera.status === 'starting' ? 'starting Camera...' : '🚀 Start Adventure'}
          </button>
        )}

        {cameraActive && !allChallengesCompleted && (
          <>
            <div className="game-feedback">
              {isMatched
                ? '🎉 Amazing! You matched the gesture! please hold 1.5s'
                : '💪 Try the gesture to earn a star!'}
            </div>

            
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

        {showResult && (
          <div className="result-overlay">
            <div className={`result-modal ${isWinner ? 'win-screen' : 'lose-screen'}`}>

              <div className="result-icon">
                {isWinner ? '🏆' : '💔'}
              </div>

              <h2>{isWinner ? 'COMPLETED!' : 'GAME OVER!'}</h2>

              <h3>⭐ {score} Points</h3>

              <p>
                {completedChallenges.length} / {targetGestures.length} Missions completed
              </p>

              <button className="game-button" onClick={handleStartGame}>
                🔄 Play Again
              </button>
            </div>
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

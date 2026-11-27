import { lazy } from 'react';
import { defineModule } from '@/core/types/module';

export default defineModule({
  id: 'gesture-match',                // e.g. 'reach-and-grasp'
  title: 'Finger Gesture Match',          // e.g. 'Reach & Grasp Exercise'
  summary: 'Match individual finger extension gestures.',
  categoryId: 'hand-fine-motor',      // category ID specified in your task doc
  activityId: 'individual-finger-extension',// activity slug specified in your task doc
  status: 'demo',
  requiresCamera: true,
  tracking: ['hands'],                 // 'hands' or 'pose'
  component: lazy(() => import('./GestureMatchModule')),
});
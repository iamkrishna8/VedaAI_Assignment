import { Router } from 'express';
import {
  createAssignment,
  deleteAssignment,
  getAllAssignments,
  getAssignment,
  enrichAssignmentAnswers,
  getAssignmentStatus,
  startGeneration,
  downloadAssignmentPdf,
  updateAssignment,
} from '../controllers/assignment.controller';

const router = Router();

router.route('/').get(getAllAssignments).post(createAssignment);

router.get('/:id/status', getAssignmentStatus);
router.post('/:id/generate', startGeneration);
router.post('/:id/pdf', downloadAssignmentPdf);
router.post('/:id/enrich-answers', enrichAssignmentAnswers);

router.route('/:id').get(getAssignment).patch(updateAssignment).delete(deleteAssignment);

export default router;

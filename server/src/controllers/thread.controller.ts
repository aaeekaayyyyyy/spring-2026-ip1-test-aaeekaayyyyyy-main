import { type ThreadInfo, type ThreadSummary, withAuth, zCreateThreadMessage } from '@gamenite/shared';
import { checkAuth } from '../services/auth.service.ts';
import {
  addCommentToThread,
  createThread,
  getThreadById,
  getThreadSummaries,
} from '../services/thread.service.ts';
import { type RestAPI } from '../types.ts';
import { z } from 'zod';

/**
 * Handle POST requests to `/api/thread/create` by creating a thread.
 */
export const postCreate: RestAPI<ThreadInfo> = (req, res) => {
  const body = withAuth(zCreateThreadMessage).safeParse(req.body);
  if (!body.success) {
    res.status(400).send({ error: 'Poorly-formed request' });
    return;
  }

  const user = checkAuth(body.data.auth);
  if (!user) {
    res.status(403).send({ error: 'Invalid credentials' });
    return;
  }

  const thread = createThread(user, body.data.payload, new Date());
  res.send(thread);
};

/**
 * Handle GET requests to `/api/thread/list` by returning information about all
 * threads, sorted in reverse chronological order by creation.
 */
export const getList: RestAPI<ThreadSummary[]> = (req, res) => {
  res.send(getThreadSummaries());
};

/**
 * Handle GET requests to `/api/thread/:id`. Returns either 404 or a thread info
 * object.
 */
export const getById: RestAPI<ThreadInfo, { id: string }> = (req, res) => {
  const thread = getThreadById(req.params.id);
  if (!thread) {
    res.status(404).send({ error: 'Thread not found' });
    return;
  }

  res.send(thread);
};

/**
 * Handle POST requests to `/api/thread/:id/comment` by adding a comment to a thread.
 */
export const postByIdComment: RestAPI<ThreadInfo, { id: string }> = (req, res) => {
  const body = withAuth(z.string()).safeParse(req.body);
  if (!body.success) {
    res.status(400).send({ error: 'Poorly-formed request' });
    return;
  }

  const user = checkAuth(body.data.auth);
  if (!user) {
    res.status(403).send({ error: 'Invalid credentials' });
    return;
  }

  const thread = addCommentToThread(req.params.id, user, body.data.payload, new Date());
  if (!thread) {
    res.status(404).send({ error: 'Thread not found' });
    return;
  }

  res.send(thread);
};

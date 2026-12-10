// @polsia:user-owned
import { z } from 'zod';

export const GuideFeedbackVote = z.enum(['yes', 'no']);

export const GuideFeedbackVoteRequest = z.object({ vote: GuideFeedbackVote }).strict();

export const GuideFeedbackVoteResponse = z.object({ accepted: z.literal(true) });

export const GuideFeedbackAdminItem = z.object({
  guideSlug: z.string(),
  title: z.string(),
  helpfulCount: z.number().int().nonnegative(),
  notHelpfulCount: z.number().int().nonnegative(),
});

export const GuideFeedbackAdminList = z.object({
  items: z.array(GuideFeedbackAdminItem),
});

export type GuideFeedbackVoteValue = z.infer<typeof GuideFeedbackVote>;
export type GuideFeedbackAdminItemValue = z.infer<typeof GuideFeedbackAdminItem>;

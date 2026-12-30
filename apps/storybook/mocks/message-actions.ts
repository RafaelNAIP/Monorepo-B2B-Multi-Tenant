import type { ActionState } from "@/lib/shared/action-state";

export type MessageActionState = ActionState & { threadToken?: string };

const success: MessageActionState = { success: true, error: null, fieldErrors: {} };

type MessageAction = (prev: MessageActionState, formData: FormData) => Promise<MessageActionState>;

export const sendMessageAction: MessageAction = async () => success;
export const submitFeedbackAction: MessageAction = async () => success;
export const createThreadAccessAction: MessageAction = async () => ({
  ...success,
  threadToken: "token-de-exemplo",
});

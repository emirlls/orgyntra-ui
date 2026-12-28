import axios from 'axios';
import i18n from '@/shared/i18n';

interface ApiError {
  code: string | null;
  message: string;
  validationErrors: { message: string }[] | null;
}

const answerOf = (error: unknown) =>
  axios.isAxiosError<{ error?: ApiError }>(error) ? error.response?.data?.error : undefined;

export const statusOf = (error: unknown) => (axios.isAxiosError(error) ? error.response?.status : undefined);

/** What to tell the person: the API's own sentence where it wrote one for them, ours for everything else. */
export const errorText = (error: unknown): string => {
  const status = statusOf(error);
  const answer = answerOf(error);
  if (axios.isAxiosError(error) && !error.response) return i18n.t('errors.offline');
  if (answer?.code) return answer.message;
  if (status === 400 && answer) return answer.validationErrors?.map((e) => e.message).join(' ') || answer.message;
  if (status === 403) return i18n.t('errors.forbiddenText');
  if (status === 404) return i18n.t('errors.gone');
  if (status === 409) return i18n.t('errors.conflict');
  if (status === 429) return i18n.t('errors.tooMany');
  return i18n.t('errors.unexpected');
};

import { toast } from 'react-toastify';
import { messageOf } from './api.js';

export function notify(res) {
  const s = res.status;
  const text = messageOf(res);
  const options = { toastId: `${s}-${text}` }; 
  if (s >= 200 && s < 300) toast.success(text, options);
  else if (s === 400 || s === 409) toast.warning(text, options);
  else toast.error(text, options);
}

export const useNotify = () => notify;

import { useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { addToast } from '../store/toastSlice';

export function useToast() {
  const dispatch = useDispatch();

  const notify = useCallback(
    (payload) => {
      dispatch(addToast(payload));
    },
    [dispatch]
  );

  return useMemo(
    () => ({
      notify,
      success: (title, description) => notify({ title, description, variant: 'success' }),
      warning: (title, description) => notify({ title, description, variant: 'warning' }),
      error: (title, description) => notify({ title, description, variant: 'error' }),
      info: (title, description) => notify({ title, description, variant: 'info' }),
    }),
    [notify]
  );
}

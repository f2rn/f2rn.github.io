import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_URL, increaseViews, viewsKey } from '../api/view';

export const useIncreaseViews = (slug: string) => {
  const client = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: increaseViews,
    onSuccess: async (views, postedSlug) => {
      await client.cancelQueries({ queryKey: viewsKey(postedSlug) });
      client.setQueryData(viewsKey(postedSlug), views);
    },
  });

  const counted = React.useRef('');

  React.useEffect(() => {
    if (!API_URL || counted.current === slug) return;
    counted.current = slug;
    mutate(slug);
  }, [slug, mutate]);
};

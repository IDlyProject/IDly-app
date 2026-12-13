import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { useApp } from '@/data/app';

/** 에이전트가 돌려보낸 링크(idly.app/r/코드, idly://r/코드). 일을 끝낸 것으로 바꾸고 후기로 보낸다 */
export default function Return() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const entry = useApp((s) => s.started.find((x) => x.code === code));
  const alreadyReviewed = useApp((s) => !!entry?.task.serviceId && s.reviewed.includes(entry.task.serviceId));
  const [done, setDone] = useState(false);

  useEffect(() => {
    useApp.getState().completeTask(code);
    setDone(true);
  }, [code]);

  if (!done) return null;
  if (!entry?.task.serviceId || alreadyReviewed) return <Redirect href="/tasks" />;
  return <Redirect href={{ pathname: '/tasks/review', params: { code } }} />;
}

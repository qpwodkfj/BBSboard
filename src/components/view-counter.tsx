"use client";

import { useEffect, useRef } from "react";
import { incrementViews } from "@/app/actions/posts";

/** 글을 열 때 한 번만 조회수를 올립니다. (같은 탭에서 새로고침·댓글 작성 시 중복 집계 방지) */
export function ViewCounter({ postId }: { postId: number }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const key = `viewed:${postId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    void incrementViews(postId);
  }, [postId]);
  return null;
}

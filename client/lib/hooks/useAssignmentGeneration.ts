"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { assignmentsApi } from "@/lib/api/assignments";
import type {
  AssignmentStatus,
  AssignmentUpdatePayload,
  GeneratedPaper,
} from "@/lib/types/assignment";

const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL?.replace(/\/$/, "") ?? "http://localhost:4000";

function applyPayload(
  data: AssignmentUpdatePayload,
  setPayload: (p: AssignmentUpdatePayload) => void,
  setError: (e: string | null) => void,
  setIsGenerating: (v: boolean) => void
) {
  setPayload(data);
  setIsGenerating(["queued", "processing"].includes(data.status));
  if (data.status === "failed") {
    setError(data.errorMessage ?? "Generation failed");
    setIsGenerating(false);
  }
  if (data.status === "completed") {
    setError(null);
    setIsGenerating(false);
  }
}

export function useAssignmentGeneration(assignmentId: string | null) {
  const socketRef = useRef<Socket | null>(null);
  const [payload, setPayload] = useState<AssignmentUpdatePayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [displayProgress, setDisplayProgress] = useState(0);
  const generationActive = useRef(false);
  const statusRef = useRef<AssignmentStatus | string>("pending");

  const serverProgress = payload?.progress ?? 0;
  const status: AssignmentStatus | string = payload?.status ?? "pending";

  statusRef.current = status;

  useEffect(() => {
    if (!assignmentId) {
      setPayload(null);
      setDisplayProgress(0);
      generationActive.current = false;
      return;
    }

    let cancelled = false;

    const syncFromApi = () =>
      assignmentsApi.get(assignmentId).then((res) => {
        if (cancelled) return;
        const a = res.data.assignment;
        applyPayload(
          {
            assignmentId: a._id,
            status: a.status,
            progress: a.progress ?? 0,
            jobId: a.jobId,
            errorMessage: a.errorMessage,
            hasGeneratedPaper: Boolean(a.generatedPaper?.sections?.length),
            generatedPaper: a.generatedPaper ?? null,
          },
          setPayload,
          setError,
          setIsGenerating
        );
      });

    void syncFromApi();

    const socket = io(WS_URL, { transports: ["websocket", "polling"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("subscribe:assignment", { assignmentId });
    });

    socket.on("assignment:update", (data: AssignmentUpdatePayload) => {
      applyPayload(data, setPayload, setError, setIsGenerating);
      if (data.status === "completed") {
        socket.emit("unsubscribe:assignment", { assignmentId });
      }
    });

    socket.on("assignment:error", (err: { message: string }) => {
      setError(err.message);
      setIsGenerating(false);
      generationActive.current = false;
    });

    const pollId = window.setInterval(() => {
      if (cancelled) return;
      if (statusRef.current === "completed" || statusRef.current === "failed") {
        return;
      }
      void syncFromApi();
    }, 2000);

    return () => {
      cancelled = true;
      window.clearInterval(pollId);
      socket.emit("unsubscribe:assignment", { assignmentId });
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- poll uses latest via syncFromApi
  }, [assignmentId]);

  useEffect(() => {
    if (!assignmentId || !generationActive.current) return;

    if (status === "completed") {
      setDisplayProgress(100);
      return;
    }

    if (status === "failed") {
      return;
    }

    setDisplayProgress((prev) => Math.max(prev, serverProgress, 8));

    const tick = window.setInterval(() => {
      setDisplayProgress((prev) => {
        const floor = Math.max(serverProgress, 8);
        if (status === "completed") return 100;

        const target = Math.max(floor, serverProgress);
        if (prev < target) {
          return Math.min(prev + 4, target);
        }
        if (prev < 92) {
          return prev + 1;
        }
        return prev;
      });
    }, 350);

    return () => window.clearInterval(tick);
  }, [assignmentId, status, serverProgress]);

  const startGeneration = useCallback(async () => {
    if (!assignmentId) return;
    setError(null);
    setIsGenerating(true);
    generationActive.current = true;
    setDisplayProgress(10);
    setPayload((prev) =>
      prev
        ? { ...prev, status: "queued", progress: 10 }
        : {
            assignmentId,
            status: "queued",
            progress: 10,
            hasGeneratedPaper: false,
          }
    );

    try {
      await assignmentsApi.generate(assignmentId);
    } catch (e) {
      setIsGenerating(false);
      generationActive.current = false;
      setError(e instanceof Error ? e.message : "Failed to start generation");
      throw e;
    }
  }, [assignmentId]);

  const beginProgress = useCallback(() => {
    generationActive.current = true;
    setDisplayProgress(8);
  }, []);

  const paper: GeneratedPaper | null =
    payload?.status === "completed"
      ? (payload.generatedPaper ?? null)
      : null;

  return {
    status,
    progress: displayProgress,
    serverProgress,
    paper,
    error,
    isGenerating,
    startGeneration,
    beginProgress,
    payload,
  };
}

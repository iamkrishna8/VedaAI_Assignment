import type {
  ApiSuccess,
  Assignment,
  CreateAssignmentBody,
} from "@/lib/types/assignment";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000";
const BASE = `${API_URL}/api/v1/assignments`;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (json as { message?: string }).message ?? `Request failed (${res.status})`
    );
  }
  return json as T;
}

export const assignmentsApi = {
  list: () =>
    request<ApiSuccess<{ assignments: Assignment[] }>>(""),

  get: (id: string) =>
    request<ApiSuccess<{ assignment: Assignment }>>(`/${id}`),

  create: (body: CreateAssignmentBody) =>
    request<ApiSuccess<{ assignment: Assignment }>>("", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  update: (id: string, body: Partial<CreateAssignmentBody>) =>
    request<ApiSuccess<{ assignment: Assignment }>>(`/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  delete: async (id: string) => {
    const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) {
      const json = await res.json().catch(() => ({}));
      throw new Error(
        (json as { message?: string }).message ?? `Delete failed (${res.status})`
      );
    }
  },

  generate: (id: string) =>
    request<
      ApiSuccess<{ assignmentId: string; jobId: string; status: string }>
    >(`/${id}/generate`, { method: "POST" }),

  enrichAnswers: (id: string) =>
    request<ApiSuccess<{ assignment: Assignment }>>(`/${id}/enrich-answers`, {
      method: "POST",
    }),

  downloadPdf: async (id: string) => {
    const res = await fetch(`${BASE}/${id}/pdf`, { method: "POST" });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(
        text || `Failed to download PDF (${res.status} ${res.statusText})`
      );
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `assignment-${id}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
  },
};

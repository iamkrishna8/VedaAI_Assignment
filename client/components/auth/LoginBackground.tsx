"use client";

export function LoginBackground() {
  return (
    <div className="login-bg pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <div className="login-bg-gradient" />
      <div className="login-bg-grid" />
      <div className="login-bg-blob login-bg-blob-1" />
      <div className="login-bg-blob login-bg-blob-2" />
      <div className="login-bg-blob login-bg-blob-3" />
      <div className="login-bg-shine" />
    </div>
  );
}

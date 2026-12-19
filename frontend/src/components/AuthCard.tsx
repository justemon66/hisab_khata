import type { ReactNode } from "react";

type AuthCardProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="app-shell flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#2f6a48] bg-[rgba(0,178,75,0.12)] text-lg font-extrabold text-[#7de3a7]">
            HK
          </div>
          <p className="text-sm font-semibold tracking-[0.18em] text-[#8fd8ad] uppercase">Hisab Khata</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#f0f2f5]">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-[#9aa1b1]">{subtitle}</p>
        </div>

        <div className="card-surface p-6 shadow-[0_18px_50px_rgba(0,0,0,0.28)] sm:p-7">
          {children}
        </div>

        {footer ? <div className="mt-5 text-center text-sm text-[#9aa1b1]">{footer}</div> : null}
      </div>
    </div>
  );
}

'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import { button, input } from '@/components/ui';

export function UploadForm() {
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<{ busy: boolean; error?: string }>({ busy: false });
  return (
    <form
      className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      ref={ref}
      onSubmit={async (e) => {
        e.preventDefault();
        setState({ busy: true });
        const res = await fetch('/api/panel-uploads', { method: 'POST', body: new FormData(e.currentTarget) });
        const json = (await res.json().catch(() => ({ ok: false, error: 'Error al subir' }))) as { ok: boolean; error?: string };
        if (json.ok) {
          ref.current?.reset();
          setState({ busy: false });
          router.refresh();
        } else setState({ busy: false, error: json.error });
      }}
    >
      <label className="text-sm">
        Foto
        <input accept="image/jpeg,image/png,image/webp" className={input} name="file" required type="file" />
      </label>
      <label className="text-sm">
        Descripción corta
        <input className={input} maxLength={120} name="alt" placeholder="Café con leche en la barra" />
      </label>
      <button className={button.primary} disabled={state.busy} type="submit">
        {state.busy ? 'Subiendo…' : 'Subir foto'}
      </button>
      {state.error && <p className="text-sm text-red-600 sm:col-span-3">{state.error}</p>}
    </form>
  );
}

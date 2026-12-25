import { Bookmark } from 'lucide-react';
import type { Service } from '../data/types.ts';
import { store, useStore } from '../lib/store.ts';
import { toast } from '../lib/ui.ts';

export function toggleSaved(service: Service) {
  const before = store.get().saved;
  if (store.toggleSaved(service.id)) toast(`${service.name} saved`);
  else toast(`${service.name} removed`, { label: 'Undo', run: () => store.setSaved(before) });
}

export function SaveButton({ service, wide = false }: { service: Service; wide?: boolean }) {
  const saved = useStore((s) => s.saved.includes(service.id));
  return (
    <button
      type="button"
      className={wide ? 'btn btn-quiet save' : 'icon-btn save'}
      aria-pressed={saved}
      aria-label={wide ? undefined : `Save ${service.name}`}
      onClick={() => toggleSaved(service)}
    >
      <Bookmark size={18} aria-hidden="true" />
      {wide && (saved ? 'Saved' : 'Save')}
    </button>
  );
}

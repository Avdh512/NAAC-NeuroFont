import { useEffect, useRef } from 'react';
import { Accessibility, RotateCcw, Sun, Moon, X } from 'lucide-react';
import { usePreferences } from '../context/preferences-context';
import { Slider } from './ui/Slider';
import { Segmented, Switch } from './ui/Switch';
import { Button } from './ui/Button';
import type { ThemeMode } from '../core/preferences';

export function A11yPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { preferences, setPreference, resetPreferences } = usePreferences();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) dialog.showModal();
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="a11y-panel-title"
      onClose={onClose}
      onCancel={onClose}
      className="rounded-xl border border-line bg-surface text-ink shadow-lift"
    >
      <div className="max-h-[85vh] overflow-y-auto p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <Accessibility className="h-4 w-4" aria-hidden="true" />
              Reading comfort
            </p>
            <h2 id="a11y-panel-title" className="mt-1 text-xl">
              Make the interface yours
            </h2>
            <p className="mt-1 text-sm text-muted">
              These settings apply to the whole app and are saved in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="icon-btn shrink-0"
            aria-label="Close accessibility settings"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <Segmented<ThemeMode>
            label="Colour theme"
            value={preferences.theme}
            onChange={(value) => setPreference('theme', value)}
            options={[
              { value: 'system', label: 'System' },
              {
                value: 'light',
                label: (
                  <>
                    <Sun className="h-4 w-4" aria-hidden="true" /> Light
                  </>
                ),
              },
              {
                value: 'dark',
                label: (
                  <>
                    <Moon className="h-4 w-4" aria-hidden="true" /> Dark
                  </>
                ),
              },
            ]}
          />

          <Slider
            id="a11y-font-scale"
            label="Interface text size"
            value={preferences.fontScale}
            min={0.9}
            max={1.3}
            step={0.05}
            onChange={(value) => setPreference('fontScale', value)}
            format={(value) => `${Math.round(value * 100)}%`}
            hint="Scales labels, navigation and body copy across the app."
          />

          <Switch
            id="a11y-high-contrast"
            label="High contrast"
            description="Pure black canvas, white ink and yellow highlights. No shadows or gradients."
            checked={preferences.highContrast}
            onChange={(checked) => setPreference('highContrast', checked)}
          />

          <Switch
            id="a11y-reduced-motion"
            label="Reduce motion"
            description="Turns off fades and transitions. The app also follows your system setting."
            checked={preferences.reducedMotion}
            onChange={(checked) => setPreference('reducedMotion', checked)}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-xs text-muted">Nothing leaves this browser.</p>
            <Button variant="secondary" size="sm" onClick={resetPreferences}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset settings
            </Button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

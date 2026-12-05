import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Download,
  FileJson,
  Pencil,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
} from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { Button, LinkButton } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Field';
import { Slider } from '../components/ui/Slider';
import { Segmented, Switch } from '../components/ui/Switch';
import { useReading } from '../context/reading-context';
import { usePreferences } from '../context/preferences-context';
import { useToast } from '../context/toast-context';
import { ProfileImportError, type Profile } from '../core/profiles';
import { getFont, presetToCss } from '../core/typography';
import { contrastRatio } from '../core/contrast';
import { auditReadingEnvironment } from '../core/accessibility';
import { PREFERENCES_STORAGE_KEY, type ThemeMode } from '../core/preferences';
import { PROFILES_STORAGE_KEY, PRESET_STORAGE_KEY } from '../core/profiles';
import { DRAFT_KEY } from '../lib/draft';
import { downloadText } from '../lib/download';
import { storage } from '../lib/storage';

function ProfileRow({
  profile,
  active,
  onApply,
  onRename,
  onDelete,
}: {
  profile: Profile;
  active: boolean;
  onApply: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [confirming, setConfirming] = useState(false);

  return (
    <li className="py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-xl font-semibold text-ink">{profile.name}</p>
            {active ? (
              <Badge tone="success">
                <Check className="h-3 w-3" aria-hidden="true" /> Active
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.08em] text-muted">
            {getFont(profile.preset.fontId).name} · {profile.preset.sizePx}px ·{' '}
            {profile.preset.lineHeight} lh · {profile.preset.measureCh}ch
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={active ? 'secondary' : 'primary'} onClick={onApply}>
            {active ? 'Re-apply' : 'Apply'}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-label={`Rename ${profile.name}`}
            onClick={() => {
              setEditing((value) => !value);
              setName(profile.name);
            }}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-label={`Delete ${profile.name}`}
            onClick={() => setConfirming(true)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {editing ? (
        <form
          className="mt-3 flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            onRename(name);
            setEditing(false);
          }}
        >
          <label htmlFor={`rename-${profile.id}`} className="sr-only">
            New name for {profile.name}
          </label>
          <Input
            id={`rename-${profile.id}`}
            value={name}
            maxLength={60}
            onChange={(event) => setName(event.target.value)}
          />
          <div className="flex gap-2">
            <Button size="sm" type="submit" disabled={!name.trim()}>
              Save name
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      {confirming ? (
        <div
          className="mt-3 flex flex-wrap items-center gap-2 border-l-2 border-danger bg-danger/5 p-3"
          role="group"
          aria-label={`Confirm deleting ${profile.name}`}
        >
          <p className="flex-1 text-xs text-ink">Delete “{profile.name}”? This cannot be undone.</p>
          <Button size="sm" variant="danger" onClick={onDelete}>
            Delete
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </div>
      ) : null}
    </li>
  );
}

export function SettingsPage() {
  const {
    preset,
    profiles,
    activeProfileId,
    saveAsProfile,
    applyProfile,
    renameProfile,
    removeProfile,
    importProfiles,
    exportProfiles,
  } = useReading();
  const { preferences, setPreference, resetPreferences } = usePreferences();
  const { notify } = useToast();
  const [newName, setNewName] = useState('');
  const [pasteJson, setPasteJson] = useState('');
  const [importError, setImportError] = useState<string | undefined>();
  const [confirmClear, setConfirmClear] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const audit = auditReadingEnvironment({ preset, text: '' });
  const ratio = contrastRatio(preset.inkColor, preset.paperColor);

  const handleImport = (json: string) => {
    try {
      const count = importProfiles(json);
      setImportError(undefined);
      setPasteJson('');
      notify(`Imported ${count} profile${count === 1 ? '' : 's'}.`, 'success');
    } catch (error) {
      const message =
        error instanceof ProfileImportError ? error.message : 'That file could not be imported.';
      setImportError(message);
      notify(message, 'error');
    }
  };

  const clearAll = () => {
    for (const key of [
      PROFILES_STORAGE_KEY,
      PRESET_STORAGE_KEY,
      PREFERENCES_STORAGE_KEY,
      DRAFT_KEY,
    ]) {
      storage.removeItem(key);
    }
    window.location.reload();
  };

  return (
    <PageShell
      eyebrow="Profiles & settings"
      title="Keep what works. Export it when you move."
      description="Profiles store the full reading setup: typeface, size, line height, tracking, measure and colours. They live in localStorage and travel as plain JSON."
      actions={
        <>
          <Badge tone="neutral">{profiles.length} saved</Badge>
          <LinkButton to="/playground" variant="secondary" size="sm">
            Open playground
          </LinkButton>
        </>
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-[1.15fr,0.85fr]">
        <div className="space-y-6">
          <section className="card" aria-labelledby="profiles-heading">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
              <h2 id="profiles-heading" className="flex items-center gap-2 text-base">
                <UserRound className="h-4 w-4 text-brand" aria-hidden="true" /> 01 / Saved profiles
              </h2>
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.1em] text-muted">
                Max 50 · local
              </span>
            </div>
            <div className="p-5">
              {profiles.length === 0 ? (
                <EmptyState
                  className="mt-4"
                  title="No profiles yet"
                  description="Build a setup in the playground and save it with a name. Empty states are a feature, not a failure."
                  icon={<UserRound className="h-8 w-8" aria-hidden="true" />}
                  action={
                    <LinkButton to="/playground" size="sm">
                      Create the first profile
                    </LinkButton>
                  }
                />
              ) : (
                <ul className="mt-2 divide-y divide-line">
                  {profiles.map((profile) => (
                    <ProfileRow
                      key={profile.id}
                      profile={profile}
                      active={profile.id === activeProfileId}
                      onApply={() => {
                        applyProfile(profile.id);
                        notify(`Applied “${profile.name}”.`, 'success');
                      }}
                      onRename={(name) => {
                        renameProfile(profile.id, name);
                        notify('Profile renamed.', 'success');
                      }}
                      onDelete={() => {
                        removeProfile(profile.id);
                        notify(`Deleted “${profile.name}”.`, 'info');
                      }}
                    />
                  ))}
                </ul>
              )}

              <form
                className="mt-5 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!newName.trim()) return;
                  try {
                    saveAsProfile(newName);
                    notify(`Saved “${newName.trim()}”.`, 'success');
                    setNewName('');
                  } catch (error) {
                    notify(
                      error instanceof Error ? error.message : 'Could not save that profile.',
                      'error',
                    );
                  }
                }}
              >
                <div className="flex-1">
                  <label htmlFor="new-profile-name" className="sr-only">
                    Name for the current preset
                  </label>
                  <Input
                    id="new-profile-name"
                    placeholder="Name the current preset"
                    value={newName}
                    maxLength={60}
                    onChange={(event) => setNewName(event.target.value)}
                  />
                </div>
                <Button type="submit" disabled={!newName.trim()}>
                  <Save className="h-4 w-4" aria-hidden="true" /> Save current preset
                </Button>
              </form>
            </div>
          </section>

          <section className="card" aria-labelledby="transfer-heading">
            <div className="border-b border-line px-5 py-3">
              <h2 id="transfer-heading" className="flex items-center gap-2 text-base">
                <FileJson className="h-4 w-4 text-brand" aria-hidden="true" /> 02 / Import &amp;
                export
              </h2>
            </div>
            <div className="p-5">
              <p className="text-sm text-muted">
                The export is a versioned JSON envelope. Import merges by id, so re-importing your
                own file does not duplicate profiles.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (profiles.length === 0) {
                      notify('There are no profiles to export yet.', 'info');
                      return;
                    }
                    downloadText('neurofont-profiles.json', exportProfiles(), 'application/json');
                    notify('Profiles exported as neurofont-profiles.json.', 'success');
                  }}
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> Export all
                </Button>
                <input
                  ref={fileRef}
                  id="import-file"
                  type="file"
                  accept="application/json,.json"
                  className="peer sr-only"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    handleImport(await file.text());
                    event.target.value = '';
                  }}
                />
                <label
                  htmlFor="import-file"
                  className="btn btn-secondary btn-sm cursor-pointer peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" /> Import file
                </label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    downloadText('neurofont-preset.css', presetToCss(preset), 'text/css');
                    notify('Current preset exported as CSS.', 'success');
                  }}
                >
                  <FileJson className="h-4 w-4" aria-hidden="true" /> Export CSS
                </Button>
              </div>

              <details className="mt-4 border border-line p-3">
                <summary className="cursor-pointer font-mono text-[0.6rem] font-bold uppercase tracking-[0.1em] text-ink">
                  Paste JSON instead
                </summary>
                <label htmlFor="paste-profiles" className="hint mt-2 block">
                  Profile export JSON
                </label>
                <textarea
                  id="paste-profiles"
                  value={pasteJson}
                  onChange={(event) => setPasteJson(event.target.value)}
                  className="input mt-1 min-h-[6rem] font-mono text-xs"
                  placeholder='{"schemaVersion":1,"profiles":[…]}'
                  aria-describedby={importError ? 'paste-profiles-error' : undefined}
                  aria-invalid={importError ? true : undefined}
                />
                {importError ? (
                  <p
                    id="paste-profiles-error"
                    className="mt-1 text-xs font-semibold text-danger"
                    role="alert"
                  >
                    {importError}
                  </p>
                ) : null}
                <Button
                  size="sm"
                  className="mt-2"
                  onClick={() => handleImport(pasteJson)}
                  disabled={!pasteJson.trim()}
                >
                  <Upload className="h-4 w-4" aria-hidden="true" /> Import pasted JSON
                </Button>
              </details>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="card" aria-labelledby="current-preset-heading">
            <div className="border-b border-line px-5 py-3">
              <h2 id="current-preset-heading" className="text-base">
                03 / Current preset
              </h2>
            </div>
            <div className="p-5">
              <dl className="divide-y divide-line border-y border-line text-sm">
                {[
                  ['Typeface', getFont(preset.fontId).name],
                  ['Size', `${preset.sizePx}px`],
                  ['Line height', preset.lineHeight.toFixed(2)],
                  ['Letter spacing', `${preset.letterSpacingEm.toFixed(3)}em`],
                  ['Measure', `${preset.measureCh}ch`],
                  ['Contrast', `${ratio.toFixed(2)}:1`],
                  ['Setup grade', audit.grade],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-3 py-2.5">
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-mono text-[0.68rem] font-semibold text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <LinkButton to="/playground" size="sm" variant="secondary">
                  Edit in playground
                </LinkButton>
                <LinkButton to="/analyzer#checks" size="sm" variant="ghost">
                  See the checks
                </LinkButton>
              </div>
            </div>
          </section>

          <section className="card" aria-labelledby="appearance-heading">
            <div className="border-b border-line px-5 py-3">
              <h2 id="appearance-heading" className="text-base">
                04 / Interface preferences
              </h2>
            </div>
            <div className="space-y-5 p-5">
              <Segmented<ThemeMode>
                label="Theme"
                value={preferences.theme}
                onChange={(value) => setPreference('theme', value)}
                options={[
                  { value: 'system', label: 'System' },
                  { value: 'light', label: 'Light' },
                  { value: 'dark', label: 'Dark' },
                ]}
              />
              <Slider
                id="settings-font-scale"
                label="Interface text size"
                value={preferences.fontScale}
                min={0.9}
                max={1.3}
                step={0.05}
                onChange={(value) => setPreference('fontScale', value)}
                format={(value) => `${Math.round(value * 100)}%`}
              />
              <Switch
                id="settings-high-contrast"
                label="High contrast"
                description="Black canvas, white ink, yellow focus."
                checked={preferences.highContrast}
                onChange={(value) => setPreference('highContrast', value)}
              />
              <Switch
                id="settings-reduced-motion"
                label="Reduce motion"
                description="Disable fades and transitions across the app."
                checked={preferences.reducedMotion}
                onChange={(value) => setPreference('reducedMotion', value)}
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  resetPreferences();
                  notify('Interface preferences reset.', 'info');
                }}
              >
                Reset interface settings
              </Button>
            </div>
          </section>

          <section className="card" aria-labelledby="privacy-heading">
            <div className="border-b border-line px-5 py-3">
              <h2 id="privacy-heading" className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-brand" aria-hidden="true" /> 05 / Local data
              </h2>
            </div>
            <div className="p-5">
              <p className="text-sm leading-relaxed text-muted">
                Profiles, preferences and the editor draft live in localStorage. There is no
                account, analytics or sync. Clearing this browser’s storage removes everything.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="danger" size="sm" onClick={() => setConfirmClear(true)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear local data
                </Button>
              </div>
              {confirmClear ? (
                <div
                  className="mt-4 border-l-2 border-danger bg-danger/5 p-3"
                  role="group"
                  aria-label="Confirm clearing local data"
                >
                  <p className="text-xs text-ink">
                    Remove all profiles, preferences and the draft, then reload? This cannot be
                    undone.
                  </p>
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" variant="danger" onClick={clearAll}>
                      Yes, clear everything
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setConfirmClear(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : null}
              <p className="mt-3 text-xs text-muted">
                The analyzer can send text to the local API only when you press “Run via API”. See{' '}
                <Link
                  className="font-semibold text-brand underline underline-offset-2"
                  to="/docs#accessibility"
                >
                  the accessibility &amp; privacy notes
                </Link>
                .
              </p>
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}

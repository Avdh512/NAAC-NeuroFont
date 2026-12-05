import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyText } from '../lib/download';
import { useToast } from '../context/toast-context';
import { Button, type ButtonSize, type ButtonVariant } from './ui/Button';

export function CopyButton({
  text,
  label = 'Copy',
  copiedLabel = 'Copied',
  variant = 'secondary',
  size = 'sm',
  filename,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  filename?: string;
}) {
  const [copied, setCopied] = useState(false);
  const { notify } = useToast();

  return (
    <Button
      variant={variant}
      size={size}
      onClick={async () => {
        const ok = await copyText(text);
        if (!ok) {
          notify(
            `Could not copy${filename ? ` ${filename}` : ''}. Select the text and copy it manually.`,
            'error',
          );
          return;
        }
        setCopied(true);
        notify(`${filename ?? label} copied to the clipboard.`, 'success');
        window.setTimeout(() => setCopied(false), 2000);
      }}
      aria-label={copied ? copiedLabel : label}
    >
      {copied ? (
        <Check className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4" aria-hidden="true" />
      )}
      {copied ? copiedLabel : label}
    </Button>
  );
}

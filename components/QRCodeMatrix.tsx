import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export interface QRCodeMatrixProps {
  value: string;
  size?: number;
}

type QRState = 'generating' | 'ready' | 'failed';

const wait = (milliseconds: number) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

export const QRCodeMatrix: React.FC<QRCodeMatrixProps> = ({ value, size = 148 }) => {
  const [dataUrl, setDataUrl] = useState('');
  const [state, setState] = useState<QRState>('generating');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    setDataUrl('');
    setState('generating');

    const generate = async () => {
      if (!value?.trim()) {
        setState('failed');
        return;
      }

      const delays = [0, 350, 900];
      for (const delay of delays) {
        if (delay) await wait(delay);
        if (!active) return;
        try {
          const url = await QRCode.toDataURL(value, {
            width: size * 2,
            margin: 2,
            color: { dark: '#050506', light: '#D8D2C5' },
            errorCorrectionLevel: 'M',
          });
          if (active) {
            setDataUrl(url);
            setState('ready');
          }
          return;
        } catch {
          // Retry automatically before asking the participant to revisit.
        }
      }

      if (active) setState('failed');
    };

    void generate();
    return () => {
      active = false;
    };
  }, [value, size, retryKey]);

  return (
    <div
      style={{
        display: 'inline-flex',
        padding: '8px',
        background: 'rgba(48, 0, 9, 0.75)',
        border: '1px solid rgba(225, 29, 56, 0.65)',
        boxShadow: '0 0 24px rgba(181, 18, 42, 0.35)',
        clipPath: 'polygon(0 8px, 8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%)',
      }}
    >
      {state === 'ready' && dataUrl ? (
        <img
          src={dataUrl}
          alt="Participant Entry QR Code"
          width={size}
          height={size}
          style={{ display: 'block', borderRadius: '2px' }}
        />
      ) : (
        <div
          role={state === 'failed' ? 'alert' : 'status'}
          style={{
            width: size,
            height: size,
            display: 'grid',
            placeContent: 'center',
            justifyItems: 'center',
            gap: '10px',
            padding: '12px',
            boxSizing: 'border-box',
            background: '#D8D2C5',
            color: '#050506',
            fontSize: '0.62rem',
            fontWeight: 700,
            lineHeight: 1.6,
            textAlign: 'center',
          }}
        >
          {state === 'generating' ? (
            <>GENERATING QR...</>
          ) : (
            <>
              <span>QR IS STILL GENERATING. PLEASE TRY VISITING AGAIN SHORTLY.</span>
              <button
                type="button"
                onClick={() => setRetryKey((current) => current + 1)}
                style={{
                  padding: '7px 9px',
                  border: '1px solid #241317',
                  background: 'transparent',
                  color: '#241317',
                  font: 'inherit',
                  cursor: 'pointer',
                }}
              >
                TRY AGAIN
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

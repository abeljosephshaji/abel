import React, { useEffect, useMemo, useState } from 'react';
import { resolveMediaInput } from '../../utils/mediaValidation';
import { ImageIcon, SparkIcon, VideoIcon } from './icons';

export function MediaUrlModal({ open, mode, mediaType, initialUrl, onClose, onConfirm }) {
    const [url, setUrl] = useState(initialUrl || '');
    const [status, setStatus] = useState('idle');
    const [result, setResult] = useState(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        setUrl(initialUrl || '');
        setResult(null);
        setStatus(initialUrl ? 'loading' : 'idle');
    }, [initialUrl, open]);

    useEffect(() => {
        if (!open || !url.trim()) {
            setResult(null);
            setStatus(url.trim() ? 'idle' : 'idle');
            return;
        }

        let isCurrent = true;
        setStatus('loading');

        const timer = window.setTimeout(async () => {
            const nextResult = await resolveMediaInput(mediaType, url);
            if (!isCurrent) {
                return;
            }
            setResult(nextResult);
            setStatus(nextResult.ok ? 'ready' : 'error');
        }, 240);

        return () => {
            isCurrent = false;
            window.clearTimeout(timer);
        };
    }, [mediaType, open, url]);

    const icon = useMemo(() => (mediaType === 'video' ? <VideoIcon /> : <ImageIcon />), [mediaType]);

    if (!open) {
        return null;
    }

    const heading = `${mode === 'edit' ? 'Update' : 'Add'} ${mediaType === 'video' ? 'video' : 'image'}`;
    const helperText = mediaType === 'video'
        ? 'Paste a YouTube, Vimeo, or hosted video file URL.'
        : 'Paste a direct image URL to create a polished media block.';

    return (
        <div className="media-modal-backdrop" role="presentation" onMouseDown={onClose}>
            <div
                className="media-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="media-modal-title"
                onMouseDown={(event) => event.stopPropagation()}
            >
                <div className="media-modal-header">
                    <span className="media-modal-icon">
                        {icon}
                    </span>
                    <div>
                        <p className="media-modal-kicker">Media block</p>
                        <h2 id="media-modal-title">{heading}</h2>
                    </div>
                </div>

                <p className="media-modal-copy">{helperText}</p>

                <label className="media-modal-field">
                    <span>URL</span>
                    <input
                        type="url"
                        value={url}
                        onChange={(event) => setUrl(event.target.value)}
                        placeholder={mediaType === 'video' ? 'https://youtube.com/watch?v=...' : 'https://images.example.com/cover.jpg'}
                        autoFocus
                    />
                </label>

                <div className={`media-modal-preview ${status === 'error' ? 'has-error' : ''}`}>
                    {status === 'idle' && (
                        <div className="media-modal-preview-empty">
                            <SparkIcon />
                            <span>Paste a URL to validate and preview it instantly.</span>
                        </div>
                    )}

                    {status === 'loading' && (
                        <div className="media-modal-preview-loading">
                            <span className="media-loading-dot" />
                            <span>Validating and preparing preview...</span>
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="media-modal-preview-error">
                            <strong>That link needs attention.</strong>
                            <span>{result?.error}</span>
                        </div>
                    )}

                    {status === 'ready' && result?.ok && (
                        <MediaPreview mediaType={mediaType} result={result} />
                    )}
                </div>

                <div className="media-modal-actions">
                    <button type="button" className="secondary-btn" onClick={onClose}>
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="primary-btn"
                        onClick={() => result?.ok && onConfirm(result)}
                        disabled={!result?.ok}
                    >
                        {mode === 'edit' ? 'Update media' : 'Insert media'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function MediaPreview({ mediaType, result }) {
    if (mediaType === 'image') {
        return (
            <div className="media-modal-preview-frame">
                <img src={result.previewUrl} alt="Validated media preview" />
            </div>
        );
    }

    if (result.embedUrl) {
        return (
            <div className="media-modal-preview-frame video">
                <iframe
                    src={result.embedUrl}
                    title="Validated video preview"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                />
            </div>
        );
    }

    return (
        <div className="media-modal-preview-frame video">
            <video controls preload="metadata">
                <source src={result.previewUrl} />
                Your browser does not support video playback.
            </video>
        </div>
    );
}

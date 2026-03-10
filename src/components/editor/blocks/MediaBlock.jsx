import React, { useMemo, useState } from 'react';
import { getMediaPreviewLabel } from '../../../utils/mediaValidation';
import { ImageIcon, SparkIcon, VideoIcon } from '../icons';

export function MediaBlock({ block, isSelected, onSelect, onRequestEdit }) {
    const [hasError, setHasError] = useState(false);
    const isVideo = block.type === 'video';
    const statusLabel = useMemo(() => {
        if (hasError) {
            return isVideo ? 'Video unavailable' : 'Image unavailable';
        }

        return getMediaPreviewLabel(block);
    }, [block, hasError, isVideo]);

    return (
        <div
            className={`media-block ${isSelected ? 'is-selected' : ''}`}
            onMouseDown={(event) => {
                event.stopPropagation();
                onSelect(block.id);
            }}
        >
            <div className="media-block-topline">
                <span className="media-block-status">{statusLabel}</span>
                <button
                    type="button"
                    className="media-block-edit"
                    onClick={() => onRequestEdit(block)}
                >
                    <SparkIcon />
                    {block.url ? 'Swap media' : 'Add media'}
                </button>
            </div>

            <div className={`media-block-frame ${hasError ? 'has-error' : ''}`}>
                {isVideo ? (
                    <VideoFrame block={block} onError={() => setHasError(true)} />
                ) : (
                    <ImageFrame block={block} onError={() => setHasError(true)} />
                )}
            </div>

            {(block.caption || block.alt || block.title) && (
                <p className="media-block-caption">{block.caption || block.alt || block.title}</p>
            )}
        </div>
    );
}

function ImageFrame({ block, onError }) {
    if (!block.url) {
        return (
            <div className="media-block-empty">
                <span className="media-block-empty-icon">
                    <ImageIcon />
                </span>
                <strong>Add an image URL</strong>
                <span>Use a direct link to a high-quality asset.</span>
            </div>
        );
    }

    return (
        <img
            src={block.url}
            alt={block.alt || 'Editorial image'}
            loading="lazy"
            onError={onError}
        />
    );
}

function VideoFrame({ block, onError }) {
    if (!block.url) {
        return (
            <div className="media-block-empty">
                <span className="media-block-empty-icon">
                    <VideoIcon />
                </span>
                <strong>Add a video URL</strong>
                <span>YouTube, Vimeo, or direct hosted video links are supported.</span>
            </div>
        );
    }

    if (block.embedUrl) {
        return (
            <iframe
                src={block.embedUrl}
                title={block.title || 'Embedded video'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                onError={onError}
            />
        );
    }

    return (
        <video controls preload="metadata" onError={onError}>
            <source src={block.url} />
            Your browser does not support the video tag.
        </video>
    );
}

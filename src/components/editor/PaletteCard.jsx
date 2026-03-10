import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import {
    HeadingIcon,
    ImageIcon,
    ListIcon,
    PlusIcon,
    VideoIcon,
} from './icons';

const ICONS = {
    heading: HeadingIcon,
    list: ListIcon,
    image: ImageIcon,
    video: VideoIcon,
};

export function PaletteCard({ item, onInsert }) {
    const Icon = ICONS[item.type] || PlusIcon;
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        isDragging,
    } = useDraggable({
        id: `palette:${item.type}`,
        data: {
            source: 'palette',
            blockType: item.type,
            label: item.label,
        },
    });

    const style = transform
        ? {
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        }
        : undefined;

    return (
        <div
            ref={setNodeRef}
            className={`palette-card ${isDragging ? 'is-dragging' : ''}`}
            style={{
                ...style,
                '--palette-accent': item.accent,
            }}
        >
            <button
                type="button"
                className="palette-card-main"
                onClick={() => onInsert(item.type)}
            >
                <span className="palette-card-icon">
                    <Icon />
                </span>
                <span className="palette-card-copy">
                    <strong>{item.label}</strong>
                    <span>{item.description}</span>
                </span>
                <span className="palette-card-add">
                    <PlusIcon />
                </span>
            </button>

            <button
                type="button"
                className="palette-card-drag"
                {...attributes}
                {...listeners}
                aria-label={`Drag ${item.label} block into the editor`}
                title={`Drag ${item.label} into the canvas`}
            >
                Drag into canvas
            </button>
        </div>
    );
}

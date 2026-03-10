import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getBlockLabel } from '../../utils/blockFactory';
import { MediaBlock } from './blocks/MediaBlock';
import { RichTextBlockEditor } from './blocks/RichTextBlockEditor';
import { DragDotsIcon, DuplicateIcon, PlusIcon, TrashIcon } from './icons';

export function EditorBlockCard({
    block,
    index,
    isSelected,
    onSelect,
    onUpdateBlock,
    onDeleteBlock,
    onDuplicateBlock,
    onInsertAfter,
    onRequestEditMedia,
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
        isOver,
    } = useSortable({
        id: block.id,
        data: {
            source: 'canvas',
            blockId: block.id,
            index,
        },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.72 : 1,
    };

    return (
        <article
            ref={setNodeRef}
            style={style}
            className={`editor-block-card ${isSelected ? 'is-selected' : ''} ${isDragging ? 'is-dragging' : ''} ${isOver ? 'is-over' : ''}`}
            onClick={(event) => {
                event.stopPropagation();
                onSelect(block.id);
            }}
        >
            <div className="editor-block-chrome">
                <div className="editor-block-meta">
                    <button
                        type="button"
                        className="editor-block-handle"
                        {...attributes}
                        {...listeners}
                        aria-label={`Drag ${getBlockLabel(block.type)} block`}
                    >
                        <DragDotsIcon />
                    </button>
                    <span className="editor-block-tag">{getBlockLabel(block.type)}</span>
                </div>

                <div className="editor-block-actions">
                    <button
                        type="button"
                        className="editor-block-icon-btn"
                        onClick={(event) => {
                            event.stopPropagation();
                            onInsertAfter(index);
                        }}
                        title="Insert block after this"
                    >
                        <PlusIcon />
                    </button>
                    <button
                        type="button"
                        className="editor-block-icon-btn"
                        onClick={(event) => {
                            event.stopPropagation();
                            onDuplicateBlock(block.id);
                        }}
                        title="Duplicate block"
                    >
                        <DuplicateIcon />
                    </button>
                    <button
                        type="button"
                        className="editor-block-icon-btn danger"
                        onClick={(event) => {
                            event.stopPropagation();
                            onDeleteBlock(block.id);
                        }}
                        title="Delete block"
                    >
                        <TrashIcon />
                    </button>
                </div>
            </div>

            {block.type === 'image' || block.type === 'video' ? (
                <MediaBlock
                    block={block}
                    isSelected={isSelected}
                    onSelect={onSelect}
                    onRequestEdit={onRequestEditMedia}
                />
            ) : (
                <RichTextBlockEditor
                    block={block}
                    isSelected={isSelected}
                    onSelect={onSelect}
                    onUpdateBlock={onUpdateBlock}
                />
            )}
        </article>
    );
}

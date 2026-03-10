import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { EditorBlockCard } from './editor/EditorBlockCard';
import { HeadingIcon, ImageIcon, ListIcon, PlusIcon, SparkIcon, VideoIcon } from './editor/icons';

const QUICK_INSERTS = [
    { type: 'heading', label: 'Heading', icon: HeadingIcon },
    { type: 'list', label: 'List', icon: ListIcon },
    { type: 'image', label: 'Image', icon: ImageIcon },
    { type: 'video', label: 'Video', icon: VideoIcon },
];

export function Builder({
    blocks,
    selectedBlockId,
    onSelectBlock,
    onUpdateBlock,
    onDeleteBlock,
    onDuplicateBlock,
    onInsertBlock,
    onRequestEditMedia,
}) {
    const { setNodeRef, isOver } = useDroppable({
        id: 'canvas-root',
        data: {
            source: 'canvas-root',
        },
    });

    return (
        <main className="builder-canvas">
            <div className="builder-hero">
                <div>
                    <p className="builder-eyebrow">MyStree Soul Editor</p>
                    <h1>Compose rich stories with premium drag-and-drop blocks.</h1>
                    <p>
                        Drop structured blocks into the canvas, refine them inline, and keep the
                        whole editing flow warm, polished, and production-ready.
                    </p>
                </div>

                <div className="builder-hero-card">
                    <SparkIcon />
                    <div>
                        <strong>Flagship editor mode</strong>
                        <span>Heading, list, image, and video blocks are ready to ship.</span>
                    </div>
                </div>
            </div>

            <section className="canvas-shell">
                <div className="canvas-toolbar">
                    <div>
                        <p className="canvas-toolbar-title">Editor canvas</p>
                        <span className="canvas-toolbar-subtitle">Drag from the left rail or tap to insert instantly.</span>
                    </div>

                    <div className="canvas-quick-insert">
                        {QUICK_INSERTS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <button
                                    key={item.type}
                                    type="button"
                                    className="canvas-insert-chip"
                                    onClick={() => onInsertBlock(item.type, blocks.length)}
                                >
                                    <Icon />
                                    {item.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div
                    ref={setNodeRef}
                    className={`page-container ${isOver ? 'is-drop-target' : ''}`}
                    onClick={() => onSelectBlock(null)}
                >
                    {blocks.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-orb" />
                            <p className="empty-state-title">Your story starts with a single block.</p>
                            <p className="empty-state-copy">
                                Drag a block into the canvas or choose one below to start composing.
                            </p>
                            <div className="empty-state-actions">
                                {QUICK_INSERTS.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <button
                                            key={item.type}
                                            type="button"
                                            className="empty-state-btn"
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                onInsertBlock(item.type, 0);
                                            }}
                                        >
                                            <Icon />
                                            {item.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <>
                            <SortableContext items={blocks.map((block) => block.id)} strategy={verticalListSortingStrategy}>
                                <div className="canvas-stack">
                                    {blocks.map((block, index) => (
                                        <EditorBlockCard
                                            key={block.id}
                                            block={block}
                                            index={index}
                                            isSelected={selectedBlockId === block.id}
                                            onSelect={onSelectBlock}
                                            onUpdateBlock={onUpdateBlock}
                                            onDeleteBlock={onDeleteBlock}
                                            onDuplicateBlock={onDuplicateBlock}
                                            onInsertAfter={(currentIndex) => onInsertBlock('heading', currentIndex + 1)}
                                            onRequestEditMedia={onRequestEditMedia}
                                        />
                                    ))}
                                </div>
                            </SortableContext>

                            <CanvasDropEnd onInsertBlock={onInsertBlock} />
                        </>
                    )}
                </div>
            </section>
        </main>
    );
}

function CanvasDropEnd({ onInsertBlock }) {
    const { setNodeRef, isOver } = useDroppable({
        id: 'canvas-end',
        data: {
            source: 'canvas-end',
        },
    });

    return (
        <div ref={setNodeRef} className={`canvas-drop-end ${isOver ? 'is-over' : ''}`}>
            <div className="canvas-drop-line" />
            <button type="button" className="canvas-drop-action" onClick={() => onInsertBlock('heading')}>
                <PlusIcon />
                Add another block
            </button>
        </div>
    );
}

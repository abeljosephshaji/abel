import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { EditorBlockCard } from './editor/EditorBlockCard';
import { PlusIcon } from './editor/icons';

export function Builder({
    blocks,
    selectedBlockId,
    onSelectBlock,
    onUpdateBlock,
    onDeleteBlock,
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
            <div className="builder-header">
                <h1>web page builder</h1>
                <p>Create and reorder heading, list, image, and video blocks.</p>
            </div>

            <div
                ref={setNodeRef}
                className={`page-container ${isOver ? 'is-drop-target' : ''}`}
                onClick={() => onSelectBlock(null)}
            >
                {blocks.length === 0 ? (
                    <div className="empty-state">
                        <p className="empty-state-title">Drag a block here to start.</p>
                        <p className="empty-state-copy">
                            Image and video blocks will ask for a URL as soon as you insert them.
                        </p>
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
                                        onRequestEditMedia={onRequestEditMedia}
                                    />
                                ))}
                            </div>
                        </SortableContext>

                        <CanvasDropEnd />
                    </>
                )}
            </div>
        </main>
    );
}

function CanvasDropEnd() {
    const { setNodeRef, isOver } = useDroppable({
        id: 'canvas-end',
        data: {
            source: 'canvas-end',
        },
    });

    return (
        <div ref={setNodeRef} className={`canvas-drop-end ${isOver ? 'is-over' : ''}`}>
            <div className="canvas-drop-line" />
            <div className="canvas-drop-action muted">
                <PlusIcon />
                Drop here to place at the end
            </div>
        </div>
    );
}

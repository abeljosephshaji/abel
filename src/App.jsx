import React, { useState } from 'react';
import {
    closestCenter,
    DndContext,
    DragOverlay,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Sidebar } from './components/Sidebar';
import { Builder } from './components/Builder';
import { MediaUrlModal } from './components/editor/MediaUrlModal';
import { useLocalStorage } from './hooks/useLocalStorage';
import { BLOCK_LIBRARY, createBlock, getBlockLabel, getDefaultDocument, syncHeadingLevelContent, syncListOrderingContent } from './utils/blockFactory';
import './index.css';

const LOCAL_STORAGE_KEY = 'web-page-builder-rich-editor-data';

function App() {
    const [blocks, setBlocks] = useLocalStorage(LOCAL_STORAGE_KEY, getDefaultDocument());
    const [selectedBlockId, setSelectedBlockId] = useState(blocks[0]?.id || null);
    const [activeDrag, setActiveDrag] = useState(null);
    const [mediaModalState, setMediaModalState] = useState({
        open: false,
        mediaType: 'image',
        mode: 'insert',
        initialUrl: '',
        insertionIndex: null,
        blockId: null,
    });

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 6 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    function insertBlockAt(type, index = blocks.length, overrides = {}) {
        const nextBlock = createBlock(type, overrides);
        setBlocks((previous) => {
            const next = [...previous];
            const safeIndex = Math.max(0, Math.min(index, next.length));
            next.splice(safeIndex, 0, nextBlock);
            return next;
        });
        setSelectedBlockId(nextBlock.id);
    }

    function openMediaModal(type, options = {}) {
        setMediaModalState({
            open: true,
            mediaType: type,
            mode: options.mode || 'insert',
            initialUrl: options.initialUrl || '',
            insertionIndex: options.insertionIndex ?? blocks.length,
            blockId: options.blockId || null,
        });
    }

    function handleInsertRequest(type, insertionIndex = blocks.length) {
        if (type === 'image' || type === 'video') {
            openMediaModal(type, {
                mode: 'insert',
                insertionIndex,
            });
            return;
        }

        insertBlockAt(type, insertionIndex);
    }

    function handleUpdateBlock(id, updates) {
        setBlocks((previous) =>
            previous.map((block) => {
                if (block.id !== id) {
                    return block;
                }

                const nextBlock = { ...block, ...updates };

                if (typeof updates.level === 'number' && block.type === 'heading') {
                    nextBlock.content = syncHeadingLevelContent(block.content, updates.level);
                }

                if (typeof updates.ordered === 'boolean' && block.type === 'list') {
                    nextBlock.content = syncListOrderingContent(block.content, updates.ordered);
                }

                return nextBlock;
            })
        );
    }

    function handleDeleteBlock(id) {
        setBlocks((previous) => previous.filter((block) => block.id !== id));
        if (selectedBlockId === id) {
            setSelectedBlockId(null);
        }
    }

    function handleConfirmMedia(result) {
        if (mediaModalState.mode === 'edit' && mediaModalState.blockId) {
            handleUpdateBlock(mediaModalState.blockId, {
                url: result.url,
                embedUrl: result.embedUrl || '',
                provider: result.provider || 'external',
                title: result.title || '',
            });
            setMediaModalState((current) => ({ ...current, open: false }));
            return;
        }

        insertBlockAt(mediaModalState.mediaType, mediaModalState.insertionIndex, {
            url: result.url,
            embedUrl: result.embedUrl || '',
            provider: result.provider || 'external',
            title: result.title || '',
        });
        setMediaModalState((current) => ({ ...current, open: false }));
    }

    function resolveDropIndex(over) {
        if (!over) {
            return null;
        }

        if (over.id === 'canvas-root' || over.id === 'canvas-end') {
            return blocks.length;
        }

        const index = blocks.findIndex((block) => block.id === over.id);
        return index === -1 ? blocks.length : index;
    }

    function handleDragStart(event) {
        const source = event.active.data.current?.source;

        if (source === 'palette') {
            setActiveDrag({
                source,
                type: event.active.data.current.blockType,
                label: event.active.data.current.label,
            });
            return;
        }

        const draggedBlock = blocks.find((block) => block.id === event.active.id);
        if (draggedBlock) {
            setActiveDrag({
                source: 'canvas',
                type: draggedBlock.type,
                label: getBlockLabel(draggedBlock.type),
            });
        }
    }

    function handleDragCancel() {
        setActiveDrag(null);
    }

    function handleDragEnd(event) {
        const { active, over } = event;
        setActiveDrag(null);

        if (!over) {
            return;
        }

        if (active.data.current?.source === 'palette') {
            const insertionIndex = resolveDropIndex(over);
            if (insertionIndex !== null) {
                handleInsertRequest(active.data.current.blockType, insertionIndex);
            }
            return;
        }

        const oldIndex = blocks.findIndex((block) => block.id === active.id);
        if (oldIndex === -1) {
            return;
        }

        let newIndex = resolveDropIndex(over);
        if (newIndex === null) {
            return;
        }

        if (over.id === 'canvas-root' || over.id === 'canvas-end') {
            newIndex = blocks.length - 1;
        }

        if (newIndex === oldIndex) {
            return;
        }

        setBlocks((previous) => arrayMove(previous, oldIndex, newIndex));
        setSelectedBlockId(active.id);
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragCancel={handleDragCancel}
            onDragEnd={handleDragEnd}
        >
            <div className="app-container">
                <Sidebar library={BLOCK_LIBRARY} onInsert={handleInsertRequest} />

                <Builder
                    blocks={blocks}
                    selectedBlockId={selectedBlockId}
                    onSelectBlock={setSelectedBlockId}
                    onUpdateBlock={handleUpdateBlock}
                    onDeleteBlock={handleDeleteBlock}
                    onRequestEditMedia={(block) =>
                        openMediaModal(block.type, {
                            mode: 'edit',
                            initialUrl: block.url,
                            blockId: block.id,
                        })
                    }
                />
            </div>

            <MediaUrlModal
                open={mediaModalState.open}
                mode={mediaModalState.mode}
                mediaType={mediaModalState.mediaType}
                initialUrl={mediaModalState.initialUrl}
                onClose={() => setMediaModalState((current) => ({ ...current, open: false }))}
                onConfirm={handleConfirmMedia}
            />

            <DragOverlay dropAnimation={null}>
                {activeDrag ? (
                    <div className="drag-overlay-card">
                        <span className="drag-overlay-pill">{activeDrag.source === 'palette' ? 'New block' : 'Move block'}</span>
                        <strong>{activeDrag.label}</strong>
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}

export default App;

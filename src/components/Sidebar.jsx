import React, { useRef } from 'react';
import { PaletteCard } from './editor/PaletteCard';
import { DownloadIcon, RedoIcon, SparkIcon, UndoIcon, UploadIcon } from './editor/icons';

export function Sidebar({
    library,
    onInsert,
    onExport,
    onImport,
    canUndo,
    canRedo,
    onUndo,
    onRedo,
    documentStats,
}) {
    const fileInputRef = useRef(null);

    function handleFileChange(event) {
        const file = event.target.files?.[0];
        if (file) {
            onImport(file);
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div className="sidebar-brand-mark">
                    <SparkIcon />
                </div>
                <div>
                    <p className="sidebar-brand-kicker">abel joseph shaji</p>
                    <h2>abel joseph shaji</h2>
                </div>
            </div>

            <p className="sidebar-intro">
                A premium block rail for shaping emotionally warm, media-rich stories with native-feeling speed.
            </p>

            <section className="sidebar-section">
                <div className="sidebar-section-heading">
                    <h3>Insert blocks</h3>
                    <span>Click to add or drag into the canvas</span>
                </div>

                <div className="palette-stack">
                    {library.map((item) => (
                        <PaletteCard key={item.type} item={item} onInsert={onInsert} />
                    ))}
                </div>
            </section>

            <section className="sidebar-section">
                <div className="sidebar-section-heading">
                    <h3>Document pulse</h3>
                    <span>{documentStats.total} blocks in play</span>
                </div>

                <div className="document-stats-grid">
                    <StatCard label="Headings" value={documentStats.headings} />
                    <StatCard label="Lists" value={documentStats.lists} />
                    <StatCard label="Images" value={documentStats.images} />
                    <StatCard label="Videos" value={documentStats.videos} />
                </div>
            </section>

            <div className="sidebar-actions">
                <div className="sidebar-action-row">
                    <button type="button" className="action-btn" onClick={onUndo} disabled={!canUndo}>
                        <UndoIcon />
                        Undo
                    </button>
                    <button type="button" className="action-btn" onClick={onRedo} disabled={!canRedo}>
                        <RedoIcon />
                        Redo
                    </button>
                </div>

                <button type="button" className="action-btn" onClick={onExport}>
                    <DownloadIcon />
                    Export JSON
                </button>

                <button type="button" className="action-btn" onClick={() => fileInputRef.current?.click()}>
                    <UploadIcon />
                    Import JSON
                </button>
                <input
                    ref={fileInputRef}
                    className="hidden-input"
                    type="file"
                    accept="application/json"
                    onChange={handleFileChange}
                />
            </div>
        </aside>
    );
}

function StatCard({ label, value }) {
    return (
        <div className="stat-card">
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );
}

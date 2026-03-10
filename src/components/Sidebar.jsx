import React from 'react';
import { PaletteCard } from './editor/PaletteCard';

export function Sidebar({ library, onInsert }) {
    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div>
                    <p className="sidebar-brand-kicker">web page builder</p>
                    <h2>Drag blocks into the page</h2>
                </div>
            </div>

            <p className="sidebar-intro">
                Use only the core blocks: heading, list, image, and video.
            </p>

            <section className="sidebar-section">
                <div className="sidebar-section-heading">
                    <h3>Blocks</h3>
                    <span>Click or drag to insert</span>
                </div>

                <div className="palette-stack">
                    {library.map((item) => (
                        <PaletteCard key={item.type} item={item} onInsert={onInsert} />
                    ))}
                </div>
            </section>
        </aside>
    );
}

import React from 'react';
import { getBlockLabel } from '../utils/blockFactory';
import { DuplicateIcon, SparkIcon, TrashIcon } from './editor/icons';

export function SettingsPanel({
    selectedBlock,
    onUpdateBlock,
    onDeleteBlock,
    onDuplicateBlock,
    onRequestEditMedia,
    documentStats,
}) {
    return (
        <aside className="settings-panel">
            <div className="settings-panel-header">
                <p className="settings-panel-kicker">Inspector</p>
                <h2>{selectedBlock ? `${getBlockLabel(selectedBlock.type)} block` : 'Nothing selected'}</h2>
                <span>
                    {selectedBlock
                        ? 'Tune the selected block without leaving the canvas.'
                        : 'Select a block to adjust its settings and content behavior.'}
                </span>
            </div>

            {selectedBlock ? (
                <>
                    <div className="inspector-card">
                        <div className="inspector-card-title">
                            <strong>Block settings</strong>
                            <span>ID {selectedBlock.id.slice(0, 8)}</span>
                        </div>

                        {selectedBlock.type === 'heading' && (
                            <label className="setting-group">
                                <span>Heading level</span>
                                <select
                                    value={selectedBlock.level}
                                    onChange={(event) =>
                                        onUpdateBlock(selectedBlock.id, {
                                            level: Number(event.target.value),
                                        })
                                    }
                                >
                                    <option value={1}>Display headline</option>
                                    <option value={2}>Section title</option>
                                    <option value={3}>Support heading</option>
                                </select>
                            </label>
                        )}

                        {selectedBlock.type === 'list' && (
                            <div className="setting-group">
                                <span>List style</span>
                                <div className="segmented-control">
                                    <button
                                        type="button"
                                        className={!selectedBlock.ordered ? 'is-active' : ''}
                                        onClick={() => onUpdateBlock(selectedBlock.id, { ordered: false })}
                                    >
                                        Bulleted
                                    </button>
                                    <button
                                        type="button"
                                        className={selectedBlock.ordered ? 'is-active' : ''}
                                        onClick={() => onUpdateBlock(selectedBlock.id, { ordered: true })}
                                    >
                                        Numbered
                                    </button>
                                </div>
                            </div>
                        )}

                        {(selectedBlock.type === 'image' || selectedBlock.type === 'video') && (
                            <>
                                <label className="setting-group">
                                    <span>Source URL</span>
                                    <input
                                        type="url"
                                        value={selectedBlock.url || ''}
                                        readOnly
                                    />
                                </label>

                                <button
                                    type="button"
                                    className="primary-btn full-width"
                                    onClick={() => onRequestEditMedia(selectedBlock)}
                                >
                                    <SparkIcon />
                                    Update media URL
                                </button>
                            </>
                        )}
                    </div>

                    <div className="inspector-card">
                        <div className="inspector-card-title">
                            <strong>Quick actions</strong>
                            <span>Move faster</span>
                        </div>

                        <button
                            type="button"
                            className="secondary-btn full-width"
                            onClick={() => onDuplicateBlock(selectedBlock.id)}
                        >
                            <DuplicateIcon />
                            Duplicate block
                        </button>

                        <button
                            type="button"
                            className="secondary-btn danger full-width"
                            onClick={() => onDeleteBlock(selectedBlock.id)}
                        >
                            <TrashIcon />
                            Remove block
                        </button>
                    </div>
                </>
            ) : (
                <div className="empty-settings">
                    <div className="empty-settings-glow" />
                    <strong>Select a block to unlock contextual controls.</strong>
                    <span>The inspector adapts to heading, list, image, and video block types.</span>
                </div>
            )}

            <div className="inspector-card">
                <div className="inspector-card-title">
                    <strong>Document summary</strong>
                    <span>Live composition stats</span>
                </div>

                <div className="summary-list">
                    <SummaryItem label="Total blocks" value={documentStats.total} />
                    <SummaryItem label="Headings" value={documentStats.headings} />
                    <SummaryItem label="Lists" value={documentStats.lists} />
                    <SummaryItem label="Images" value={documentStats.images} />
                    <SummaryItem label="Videos" value={documentStats.videos} />
                </div>
            </div>
        </aside>
    );
}

function SummaryItem({ label, value }) {
    return (
        <div className="summary-item">
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );
}

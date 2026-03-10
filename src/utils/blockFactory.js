import { v4 as uuidv4 } from 'uuid';

export const BLOCK_LIBRARY = [
    {
        type: 'heading',
        label: 'Heading',
        description: 'Lead each section with a sharp, confident title.',
        accent: 'var(--accent-sand)',
    },
    {
        type: 'list',
        label: 'List',
        description: 'Outline steps, ideas, or highlights in seconds.',
        accent: 'var(--accent-mint)',
    },
    {
        type: 'image',
        label: 'Image',
        description: 'Drop in visual storytelling with polished framing.',
        accent: 'var(--accent-sky)',
    },
    {
        type: 'video',
        label: 'Video',
        description: 'Embed motion-rich context from a clean media prompt.',
        accent: 'var(--accent-rose)',
    },
];

const DEFAULT_HEADING_LEVEL = 2;

function createHeadingContent(level = DEFAULT_HEADING_LEVEL, text = 'Section heading') {
    return {
        type: 'doc',
        content: [
            {
                type: 'heading',
                attrs: { level },
                content: text ? [{ type: 'text', text }] : [],
            },
        ],
    };
}

function createListContent(ordered = false, items = ['List item']) {
    const listType = ordered ? 'orderedList' : 'bulletList';

    return {
        type: 'doc',
        content: [
            {
                type: listType,
                attrs: ordered ? { start: 1 } : {},
                content: items.map((text) => ({
                    type: 'listItem',
                    content: [
                        {
                            type: 'paragraph',
                            content: text ? [{ type: 'text', text }] : [],
                        },
                    ],
                })),
            },
        ],
    };
}

export function createBlock(type, overrides = {}) {
    const baseBlock = {
        id: typeof overrides.id === 'string' ? overrides.id : uuidv4(),
        type,
    };

    switch (type) {
        case 'heading': {
            const level = overrides.level || DEFAULT_HEADING_LEVEL;
            return {
                ...baseBlock,
                level,
                content: overrides.content || createHeadingContent(level, overrides.text || 'Section heading'),
            };
        }
        case 'list': {
            const ordered = Boolean(overrides.ordered);
            return {
                ...baseBlock,
                ordered,
                content: overrides.content || createListContent(ordered, overrides.items || ['List item']),
            };
        }
        case 'image':
            return {
                ...baseBlock,
                url: overrides.url || '',
                alt: overrides.alt || '',
                caption: overrides.caption || '',
            };
        case 'video':
            return {
                ...baseBlock,
                url: overrides.url || '',
                embedUrl: overrides.embedUrl || '',
                provider: overrides.provider || 'external',
                title: overrides.title || '',
            };
        default:
            return {
                ...baseBlock,
                ...overrides,
            };
    }
}

export function getDefaultDocument() {
    return [
        createBlock('heading', {
            text: 'Start telling your story',
            level: 1,
        }),
        createBlock('list', {
            items: [
                'Drag a block from the left rail into the canvas',
                'Refine it from the inspector on the right',
                'Export the structure for future rendering',
            ],
        }),
    ];
}

export function getBlockLabel(type) {
    return BLOCK_LIBRARY.find((item) => item.type === type)?.label || type;
}

export function syncHeadingLevelContent(content, level) {
    const next = structuredCloneSafe(content) || createHeadingContent(level, '');
    if (!next.content?.[0]) {
        return createHeadingContent(level, '');
    }

    next.content[0].type = 'heading';
    next.content[0].attrs = { ...(next.content[0].attrs || {}), level };
    return next;
}

export function syncListOrderingContent(content, ordered) {
    const next = structuredCloneSafe(content) || createListContent(ordered, ['List item']);
    if (!next.content?.[0]) {
        return createListContent(ordered, ['List item']);
    }

    next.content[0].type = ordered ? 'orderedList' : 'bulletList';
    next.content[0].attrs = ordered ? { start: 1 } : {};
    return next;
}

export function sanitizeImportedBlocks(value) {
    if (!Array.isArray(value)) {
        return null;
    }

    return value
        .map((candidate) => sanitizeBlock(candidate))
        .filter(Boolean);
}

function sanitizeBlock(candidate) {
    if (!candidate || typeof candidate !== 'object' || typeof candidate.type !== 'string') {
        return null;
    }

    switch (candidate.type) {
        case 'heading':
            return createBlock('heading', {
                level: normalizeHeadingLevel(candidate.level),
                content: candidate.content,
                text: extractPlainText(candidate.content) || 'Section heading',
                id: candidate.id,
            });
        case 'list':
            return createBlock('list', {
                ordered: Boolean(candidate.ordered),
                content: candidate.content,
                items: extractListItems(candidate.content),
                id: candidate.id,
            });
        case 'image':
            return {
                ...createBlock('image'),
                id: typeof candidate.id === 'string' ? candidate.id : uuidv4(),
                url: typeof candidate.url === 'string' ? candidate.url : '',
                alt: typeof candidate.alt === 'string' ? candidate.alt : '',
                caption: typeof candidate.caption === 'string' ? candidate.caption : '',
            };
        case 'video':
            return {
                ...createBlock('video'),
                id: typeof candidate.id === 'string' ? candidate.id : uuidv4(),
                url: typeof candidate.url === 'string' ? candidate.url : '',
                embedUrl: typeof candidate.embedUrl === 'string' ? candidate.embedUrl : '',
                provider: typeof candidate.provider === 'string' ? candidate.provider : 'external',
                title: typeof candidate.title === 'string' ? candidate.title : '',
            };
        default:
            return null;
    }
}

function normalizeHeadingLevel(level) {
    return [1, 2, 3].includes(level) ? level : DEFAULT_HEADING_LEVEL;
}

function extractPlainText(doc) {
    if (!doc?.content?.length) {
        return '';
    }

    return doc.content
        .flatMap((node) => node.content || [])
        .map((child) => child.text || '')
        .join(' ')
        .trim();
}

function extractListItems(doc) {
    const listNode = doc?.content?.[0];

    if (!listNode?.content?.length) {
        return ['List item'];
    }

    const items = listNode.content
        .map((item) => item?.content?.[0]?.content?.map((child) => child.text || '').join(' ') || '')
        .filter(Boolean);

    return items.length ? items : ['List item'];
}

function structuredCloneSafe(value) {
    return value ? JSON.parse(JSON.stringify(value)) : null;
}

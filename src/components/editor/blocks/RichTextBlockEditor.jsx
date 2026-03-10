import React, { useEffect, useMemo, useRef } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';

export function RichTextBlockEditor({ block, isSelected, onSelect, onUpdateBlock }) {
    const commitTimeoutRef = useRef(null);
    const lastSerializedRef = useRef(JSON.stringify(block.content));

    const placeholder = useMemo(() => {
        if (block.type === 'heading') {
            return 'Name this section';
        }

        return block.ordered ? 'Add an ordered list' : 'Add a bulleted list';
    }, [block.ordered, block.type]);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                blockquote: false,
                codeBlock: false,
                dropcursor: false,
                gapcursor: false,
                heading: block.type === 'heading' ? { levels: [1, 2, 3] } : false,
                horizontalRule: false,
            }),
            Placeholder.configure({
                emptyEditorClass: 'is-editor-empty',
                placeholder,
            }),
        ],
        editorProps: {
            attributes: {
                class: `rich-block-editor rich-block-editor--${block.type}`,
            },
            handleKeyDown: (_, event) => {
                if (block.type === 'heading' && event.key === 'Enter') {
                    event.preventDefault();
                    return true;
                }

                return false;
            },
        },
        content: block.content,
        onFocus: () => {
            onSelect(block.id);
        },
        onUpdate: ({ editor: nextEditor }) => {
            const nextContent = nextEditor.getJSON();
            const serialized = JSON.stringify(nextContent);

            if (serialized === lastSerializedRef.current) {
                return;
            }

            lastSerializedRef.current = serialized;

            window.clearTimeout(commitTimeoutRef.current);
            commitTimeoutRef.current = window.setTimeout(() => {
                onUpdateBlock(block.id, { content: nextContent });
            }, 180);
        },
    });

    useEffect(() => {
        return () => {
            window.clearTimeout(commitTimeoutRef.current);
        };
    }, []);

    useEffect(() => {
        if (!editor) {
            return;
        }

        const serialized = JSON.stringify(block.content);
        if (serialized !== lastSerializedRef.current) {
            lastSerializedRef.current = serialized;
            editor.commands.setContent(block.content, false);
        }
    }, [block.content, editor]);

    return (
        <div
            className={`rich-block-shell ${isSelected ? 'is-selected' : ''}`}
            onMouseDown={(event) => {
                event.stopPropagation();
                onSelect(block.id);
            }}
        >
            <EditorContent editor={editor} />
        </div>
    );
}

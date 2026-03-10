const IMAGE_PATTERN = /\.(avif|gif|jpe?g|png|svg|webp)(\?.*)?$/i;
const VIDEO_PATTERN = /\.(mp4|m4v|mov|ogg|ogv|webm)(\?.*)?$/i;

export async function resolveMediaInput(type, value) {
    const url = normalizeUrl(value);

    if (!url) {
        return {
            ok: false,
            error: 'Enter a valid http or https URL.',
        };
    }

    if (type === 'image') {
        if (!IMAGE_PATTERN.test(url) && !looksLikeGenericAssetUrl(url)) {
            return {
                ok: false,
                error: 'Use a direct image URL ending in jpg, png, webp, svg, or gif.',
            };
        }

        try {
            await loadImage(url);
            return {
                ok: true,
                mediaType: 'image',
                url,
                previewUrl: url,
            };
        } catch (error) {
            return {
                ok: false,
                error: 'That image could not be loaded. Try another URL.',
            };
        }
    }

    const youtube = getYouTubeEmbed(url);
    if (youtube) {
        return {
            ok: true,
            mediaType: 'video',
            url,
            previewUrl: youtube.embedUrl,
            embedUrl: youtube.embedUrl,
            provider: 'youtube',
            title: 'YouTube video',
        };
    }

    const vimeo = getVimeoEmbed(url);
    if (vimeo) {
        return {
            ok: true,
            mediaType: 'video',
            url,
            previewUrl: vimeo.embedUrl,
            embedUrl: vimeo.embedUrl,
            provider: 'vimeo',
            title: 'Vimeo video',
        };
    }

    if (!VIDEO_PATTERN.test(url)) {
        return {
            ok: false,
            error: 'Use a YouTube, Vimeo, or direct video file URL.',
        };
    }

    return {
        ok: true,
        mediaType: 'video',
        url,
        previewUrl: url,
        embedUrl: '',
        provider: 'file',
        title: 'Hosted video',
    };
}

export function normalizeUrl(value) {
    try {
        const parsed = new URL(value?.trim());
        if (!['http:', 'https:'].includes(parsed.protocol)) {
            return '';
        }
        return parsed.toString();
    } catch {
        return '';
    }
}

export function getMediaPreviewLabel(block) {
    if (block.type === 'image') {
        return block.url ? 'Image ready' : 'Image missing';
    }

    if (block.provider === 'youtube') {
        return 'YouTube embed';
    }

    if (block.provider === 'vimeo') {
        return 'Vimeo embed';
    }

    if (block.provider === 'file') {
        return 'Hosted video';
    }

    return 'Video embed';
}

function looksLikeGenericAssetUrl(url) {
    return /cdn|image|img|media|assets|photo/i.test(url);
}

function loadImage(url) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(url);
        image.onerror = reject;
        image.src = url;
    });
}

function getYouTubeEmbed(url) {
    try {
        const parsed = new URL(url);
        const host = parsed.hostname.replace('www.', '');

        if (host === 'youtu.be') {
            const id = parsed.pathname.split('/').filter(Boolean)[0];
            return id ? { embedUrl: `https://www.youtube.com/embed/${id}` } : null;
        }

        if (host === 'youtube.com' || host === 'm.youtube.com') {
            const watchId = parsed.searchParams.get('v');
            if (watchId) {
                return { embedUrl: `https://www.youtube.com/embed/${watchId}` };
            }

            const match = parsed.pathname.match(/\/(embed|shorts)\/([^/?]+)/);
            if (match?.[2]) {
                return { embedUrl: `https://www.youtube.com/embed/${match[2]}` };
            }
        }
    } catch {
        return null;
    }

    return null;
}

function getVimeoEmbed(url) {
    try {
        const parsed = new URL(url);
        const host = parsed.hostname.replace('www.', '');

        if (host !== 'vimeo.com' && host !== 'player.vimeo.com') {
            return null;
        }

        const match = parsed.pathname.match(/\/(?:video\/)?(\d+)/);
        if (!match?.[1]) {
            return null;
        }

        return {
            embedUrl: `https://player.vimeo.com/video/${match[1]}`,
        };
    } catch {
        return null;
    }
}

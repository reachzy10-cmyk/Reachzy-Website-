/**
 * Optional paired source / finished video presentation for approved work.
 * Import only when authorized portfolio entries exist:
 * <script type="module" src="/components/paired-portfolio.js"></script>
 * <fathom-video-pair source="/media/source.mp4" edited="/media/edited.mp4"
 *   source-label="Original footage" edited-label="Finished edit"
 *   source-poster="/media/source.webp" edited-poster="/media/edited.webp"></fathom-video-pair>
 * No entry is rendered on the public landing page by default.
 */
class FathomVideoPair extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const source = this.getAttribute('source');
    const edited = this.getAttribute('edited');
    if (!source || !edited) { this.hidden = true; return; }
    const sourceLabel = this.getAttribute('source-label') || 'Original footage';
    const editedLabel = this.getAttribute('edited-label') || 'Finished edit';
    const sourcePoster = this.getAttribute('source-poster');
    const editedPoster = this.getAttribute('edited-poster');
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' +
      ':host{display:block;color:#f1f4fa;font:14px/1.5 ui-sans-serif,system-ui,sans-serif;--pair-line:#293447;--pair-blue:#4b7fff}' +
      '.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}figure{min-width:0;margin:0;border:1px solid var(--pair-line);background:#0d121a}' +
      'figcaption{display:flex;justify-content:space-between;gap:8px;padding:10px 12px;color:#dce4f2;font-size:11px}' +
      'figcaption span{color:#8795ab;font:9px ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}' +
      'video{display:block;width:100%;max-height:70vh;aspect-ratio:16/9;background:#080a0e;object-fit:contain}' +
      'video:focus-visible{outline:2px solid var(--pair-blue);outline-offset:3px}.note{margin:9px 0 0;color:#94a0b3;font-size:10px}' +
      '@media(max-width:650px){.pair{grid-template-columns:1fr}video{max-height:55vh}}' +
      '@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}</style>' +
      '<div class="pair" role="group" aria-label="Source footage and finished edit">' +
      '<figure><figcaption><span>Source</span>' + this.escape(sourceLabel) + '</figcaption><video controls muted playsinline preload="metadata" aria-label="' + this.escape(sourceLabel) + '"></video></figure>' +
      '<figure><figcaption><span>Edited</span>' + this.escape(editedLabel) + '</figcaption><video controls muted playsinline preload="metadata" aria-label="' + this.escape(editedLabel) + '"></video></figure></div>' +
      '<p class="note">Both clips start muted. Use either player’s controls to compare the edit.</p>';
    const videos = [...root.querySelectorAll('video')];
    const [original, final] = videos;
    original.src = source;
    final.src = edited;
    if (sourcePoster) original.poster = sourcePoster;
    if (editedPoster) final.poster = editedPoster;
    let syncing = false;
    const peers = new Map([[original, final], [final, original]]);
    const setPeerTime = (video) => {
      const peer = peers.get(video);
      if (!peer || !Number.isFinite(video.duration) || !Number.isFinite(peer.duration) || peer.duration <= 0) return;
      syncing = true;
      peer.currentTime = Math.min(peer.duration, (video.currentTime / Math.max(video.duration, 0.001)) * peer.duration);
      queueMicrotask(() => { syncing = false; });
    };
    videos.forEach((video) => {
      video.addEventListener('play', () => {
        if (syncing) return;
        const peer = peers.get(video);
        setPeerTime(video);
        peer.play().catch(() => { /* A browser gesture policy can prevent paired playback. */ });
      });
      video.addEventListener('pause', () => { if (!syncing) peers.get(video).pause(); });
      video.addEventListener('seeking', () => { if (!syncing) setPeerTime(video); });
      video.addEventListener('ended', () => { if (!syncing) peers.get(video).pause(); });
    });
  }
  escape(value) {
    return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }
}
if (!customElements.get('fathom-video-pair')) customElements.define('fathom-video-pair', FathomVideoPair);

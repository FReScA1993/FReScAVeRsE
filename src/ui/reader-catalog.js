// Opt-in transport capabilities. The server still authenticates every read.
// Add a title only after its matching transport and artwork are ready.
const FV_PACKED_MANGA = new Map([['master', 24], ['hunter', 20], ['ghoul', 25], ['mahwoos', 25]]);
const FV_CANVAS_NOVELS = new Set(['master', 'hunter', 'ghoul', 'mahwoos']);

function usesPackedManga(id, chapter) {
 return chapter >= 1 && chapter <= FV_PACKED_MANGA.get(id);
}

function usesCanvasNovel(id) {
 return FV_CANVAS_NOVELS.has(id);
}

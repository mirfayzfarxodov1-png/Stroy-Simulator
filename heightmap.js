// THREE.Terrain 3.1.1, src/images.js (MIT).
const TerrainNS = {};
/**
 * Convert an image-based heightmap into vertex-based height data.
 *
 * @param {Float32Array} g
 *   The geometry's z-positions to modify with heightmap data.
 * @param {Object} options
 *   A map of settings that control how the terrain is constructed and
 *   displayed. Valid values are the same as those for the `options` parameter
 *   of {@link THREE.Terrain}().
 */
TerrainNS.fromHeightmap = function (g, options, img) {
  var canvas = document.createElement("canvas"),
    context = canvas.getContext("2d"),
    rows = options.ySegments + 1,
    cols = options.xSegments + 1,
    spread = options.maxHeight - options.minHeight;
  canvas.width = cols;
  canvas.height = rows;

  // Use the provided image or the one from options
  var heightmapImg = img || options.heightmap;
  if (!heightmapImg) {
    console.error("No heightmap image provided");
    return;
  }

  context.drawImage(heightmapImg, 0, 0, canvas.width, canvas.height);
  var data = context.getImageData(0, 0, canvas.width, canvas.height).data;
  for (var row = 0; row < rows; row++) {
    for (var col = 0; col < cols; col++) {
      var i = row * cols + col,
        idx = i * 4;
      g[i] =
        ((data[idx] + data[idx + 1] + data[idx + 2]) / 765) * spread +
        options.minHeight;
    }
  }
};

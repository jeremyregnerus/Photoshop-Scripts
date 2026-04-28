#target photoshop

app.bringToFront();

if (app.documents.length === 0) {
    alert("No document is open.");
} else {
    var doc = app.activeDocument;

    // Store original ruler units
    var oldUnits = app.preferences.rulerUnits;
    app.preferences.rulerUnits = Units.PIXELS;

    // ---- SETTINGS ----
    var bleedMM = 3;
    var overlapPx = 2;

    function mmToPx(mm) {
        return (mm / 25.4) * doc.resolution;
    }

    function px(value) {
        return UnitValue(value, "px");
    }

    function getLayerBounds(layer) {
        var b = layer.bounds;
        return {
            left: b[0].as("px"),
            top: b[1].as("px"),
            right: b[2].as("px"),
            bottom: b[3].as("px")
        };
    }

    function selectTool(toolName) {
        var desc = new ActionDescriptor();
        var ref = new ActionReference();
        ref.putClass(stringIDToTypeID(toolName));
        desc.putReference(charIDToTypeID("null"), ref);
        executeAction(charIDToTypeID("slct"), desc, DialogModes.NO);
    }

    // Unlock the initial PNG layer if it is a Background layer
    try {
        if (doc.activeLayer.isBackgroundLayer) {
            doc.activeLayer.isBackgroundLayer = false;
        }
    } catch (e) {
        // Some PNGs may already be normal layers
    }

    var originalLayer = doc.activeLayer;
    var originalBounds = getLayerBounds(originalLayer);

    var bleedPx = mmToPx(bleedMM);

    // Expand canvas by 3mm on each side
    var oldWidth = doc.width.as("px");
    var oldHeight = doc.height.as("px");

    doc.resizeCanvas(
        px(oldWidth + bleedPx * 2),
        px(oldHeight + bleedPx * 2),
        AnchorPosition.MIDDLECENTER
    );

    /*
        After centered canvas expansion, the original artwork shifts by bleedPx.

        These are the original image boundaries after canvas expansion.
        No guides are created. These values are just stored numerically.
    */
    var imageLeft = originalBounds.left + bleedPx;
    var imageTop = originalBounds.top + bleedPx;
    var imageRight = originalBounds.right + bleedPx;
    var imageBottom = originalBounds.bottom + bleedPx;

    // Save original image boundary data for a later script
    doc.info.instructions =
        "CUT_BOUNDS:" +
        imageLeft + "," +
        imageTop + "," +
        imageRight + "," +
        imageBottom +
        ";BLEED_PX:" + bleedPx;

    /*
        Select slightly INSIDE the original image area,
        then invert the selection.

        Result:
        The selected area is the new 3mm bleed border plus a 2px overlap
        into the original image. This helps prevent a 1px seam after
        Content-Aware Fill.
    */
    doc.selection.select([
        [imageLeft + overlapPx, imageTop + overlapPx],
        [imageRight - overlapPx, imageTop + overlapPx],
        [imageRight - overlapPx, imageBottom - overlapPx],
        [imageLeft + overlapPx, imageBottom - overlapPx]
    ]);

    doc.selection.invert();

    // Activate the Rectangular Marquee Tool
    selectTool("marqueeRectTool");

    // Restore original ruler units
    app.preferences.rulerUnits = oldUnits;
}
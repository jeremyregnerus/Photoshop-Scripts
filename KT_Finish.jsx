#target photoshop

app.bringToFront();

if (app.documents.length === 0) {
    alert("No document is open.");
} else {
    var doc = app.activeDocument;

    var oldUnits = app.preferences.rulerUnits;
    app.preferences.rulerUnits = Units.PIXELS;

    // ---- SETTINGS ----
    var extraCanvasMM = 3;
    var cutLinePx = 4;

    // Length of each cut mark.
    // This defaults to the full 3mm outer border added by this script.
    var cutMarkLengthMM = 3;

    // RGB black
    var cutColor = new SolidColor();
    cutColor.rgb.red = 0;
    cutColor.rgb.green = 0;
    cutColor.rgb.blue = 0;

    function mmToPx(mm) {
        return (mm / 25.4) * doc.resolution;
    }

    function px(value) {
        return UnitValue(value, "px");
    }

    function parseCutBounds() {
        var text = doc.info.instructions;
        var match = text.match(/CUT_BOUNDS:([^;]+)/);

        if (!match) {
            alert("Could not find saved cut-bound data. Run the first script before this one.");
            return null;
        }

        var parts = match[1].split(",");

        return {
            left: parseFloat(parts[0]),
            top: parseFloat(parts[1]),
            right: parseFloat(parts[2]),
            bottom: parseFloat(parts[3])
        };
    }

	function drawRect(x1, y1, x2, y2, color) {
		x1 = Math.round(x1);
		y1 = Math.round(y1);
		x2 = Math.round(x2);
		y2 = Math.round(y2);

		doc.selection.select(
			[
				[x1, y1],
				[x2, y1],
				[x2, y2],
				[x1, y2]
			],
			SelectionType.REPLACE,
			0,
			false
		);

		doc.selection.fill(color, ColorBlendMode.NORMAL, 100, false);
		doc.selection.deselect();
	}

    var bounds = parseCutBounds();

    if (bounds) {
        var extraPx = mmToPx(extraCanvasMM);
        var cutMarkLengthPx = mmToPx(cutMarkLengthMM);

        var oldWidth = doc.width.as("px");
        var oldHeight = doc.height.as("px");

        // Expand canvas by 3mm on each side
        doc.resizeCanvas(
            px(oldWidth + extraPx * 2),
            px(oldHeight + extraPx * 2),
            AnchorPosition.MIDDLECENTER
        );

        /*
            Because the canvas was expanded from the center, all existing artwork
            and saved bounds shift down/right by extraPx.
        */
        bounds.left += extraPx;
        bounds.right += extraPx;
        bounds.top += extraPx;
        bounds.bottom += extraPx;

        /*
            Create the cut line layer.

            IMPORTANT:
            Since the marks need to be visible, this layer should stay ABOVE
            the image/content-aware fill layers, not moved underneath them.
        */
        var cutLayer = doc.artLayers.add();
        cutLayer.name = "Cut Marks";
        doc.activeLayer = cutLayer;

        var t = cutLinePx;
        var halfT = t / 2;
        var mark = cutMarkLengthPx;

        /*
            Coordinate logic:

            bounds.left/top/right/bottom = original image trim boundary.

            The first script added 3mm of content-aware fill outside this boundary.
            The second script adds another 3mm outside that.

            So the cut marks should sit OUTSIDE the content-aware fill area,
            which means they are offset outward by extraPx from the trim boundary.

            Left cut marks:
                from bounds.left - extraPx - mark to bounds.left - extraPx

            Right cut marks:
                from bounds.right + extraPx to bounds.right + extraPx + mark

            Top cut marks:
                from bounds.top - extraPx - mark to bounds.top - extraPx

            Bottom cut marks:
                from bounds.bottom + extraPx to bounds.bottom + extraPx + mark
        */

        var leftOuter = bounds.left - extraPx;
        var rightOuter = bounds.right + extraPx;
        var topOuter = bounds.top - extraPx;
        var bottomOuter = bounds.bottom + extraPx;

        // Top-left horizontal mark
        drawRect(
            leftOuter - mark,
            bounds.top - halfT,
            leftOuter,
            bounds.top + halfT,
            cutColor
        );

        // Top-left vertical mark
        drawRect(
            bounds.left - halfT,
            topOuter - mark,
            bounds.left + halfT,
            topOuter,
            cutColor
        );

        // Top-right horizontal mark
        drawRect(
            rightOuter,
            bounds.top - halfT,
            rightOuter + mark,
            bounds.top + halfT,
            cutColor
        );

        // Top-right vertical mark
        drawRect(
            bounds.right - halfT,
            topOuter - mark,
            bounds.right + halfT,
            topOuter,
            cutColor
        );

        // Bottom-left horizontal mark
        drawRect(
            leftOuter - mark,
            bounds.bottom - halfT,
            leftOuter,
            bounds.bottom + halfT,
            cutColor
        );

        // Bottom-left vertical mark
        drawRect(
            bounds.left - halfT,
            bottomOuter,
            bounds.left + halfT,
            bottomOuter + mark,
            cutColor
        );

        // Bottom-right horizontal mark
        drawRect(
            rightOuter,
            bounds.bottom - halfT,
            rightOuter + mark,
            bounds.bottom + halfT,
            cutColor
        );

        // Bottom-right vertical mark
        drawRect(
            bounds.right - halfT,
            bottomOuter,
            bounds.right + halfT,
            bottomOuter + mark,
            cutColor
        );

        doc.selection.deselect();
    }

    app.preferences.rulerUnits = oldUnits;
	
	// Fit on Screen, same as Ctrl+0
	var fitDesc = new ActionDescriptor();
	var fitRef = new ActionReference();

	fitRef.putEnumerated(
		charIDToTypeID("Mn  "),
		charIDToTypeID("MnIt"),
		charIDToTypeID("FtOn")
	);

	fitDesc.putReference(charIDToTypeID("null"), fitRef);
	executeAction(charIDToTypeID("slct"), fitDesc, DialogModes.NO);
}
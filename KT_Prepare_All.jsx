#target photoshop

app.bringToFront();

if (app.documents.length === 0) {
    alert("No documents are open.");
} else {
    // ---- CHANGE THESE TO MATCH YOUR ACTION ----
    var actionSetName = "Card Editing";
    var actionName = "3mm Bleed";
    // -------------------------------------------

    var docs = [];

    // Store document references first so the list does not shift while processing
    for (var i = 0; i < app.documents.length; i++) {
        docs.push(app.documents[i]);
    }

    var processedCount = 0;
    var skipped = [];

    for (var d = 0; d < docs.length; d++) {
        try {
            app.activeDocument = docs[d];

            // Run your existing Photoshop Action
            app.doAction(actionName, actionSetName);

            processedCount++;
        } catch (e) {
            skipped.push(docs[d].name);
        }
    }

    alert(
        "Action batch complete.\n\n" +
        "Processed: " + processedCount + "\n" +
        "Skipped: " + skipped.length +
        (skipped.length ? "\n\nSkipped documents:\n" + skipped.join("\n") : "")
    );
}
function adjustForceDrawingLabelsAndWidth(svgData) {
    const parser = new DOMParser();
    // Seach for '###.### ##' and replace it with class value in the above <text> tag
    svgData = adjustForceDrawingLabels(svgData);
    // Set width of svg
    let doc = parser.parseFromString(svgData, "image/svg+xml");
    const svg = doc.querySelector("svg");
    svg.setAttribute("width", "90%");
    // Serialize the modified SVG back to a string
    return new XMLSerializer().serializeToString(doc);
}

function adjustForceDrawingLabels(svgData) {
    // Search for '###.### ##' and replace it with class value in the above <text> tag
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgData, "image/svg+xml");
    const elementPlaceHolder = "#E#.### ##";
    const tspans = [...doc.querySelectorAll("tspan")].filter(el => el.textContent.trim() === elementPlaceHolder);
    for (let tspan of tspans) {
        const parentText = tspan.closest("text");
        tspan.textContent = parentText.classList[1]; // Directly set the replacement in DOM, otherwise all occurrences of ###.### ## are overwritten
    }
    // Serialize the modified SVG back to a string
    return new XMLSerializer().serializeToString(doc);
}
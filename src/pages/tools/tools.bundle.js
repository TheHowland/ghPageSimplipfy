// *********************************************************************************************************************
// ************************************* Bundle: src\pages\tools\customCircuits.js *************************************
// *********************************************************************************************************************
class CustomCircuits extends Content{
    selector = new CustomCircuitsSB();

    constructor() {
        let idLangMap = new Map([
            ["custom-circuit-help-btn", () => languageManager.currentLang.toolsPage.helpBtn],
            ["description-label-custom-circuiterator", () => languageManager.currentLang.toolsPage.customCircuitsText],
            ["upload-modal-title", () => languageManager.currentLang.uploadPage.uploadModalTitle],
            ["upload-modal-text", () => languageManager.currentLang.uploadPage.uploadModalText],
            ["upload-modal-close-btn", () => languageManager.currentLang.simplifier.closeBtn],
        ])
        super(idLangMap, "custom-circuit-accordion-item");
    }

    get html(){
        return `
        <h2 class="accordion-header" id="custom-circuit-acc-heading">
            <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#custom-circuit-acc-collapse" aria-expanded="false" aria-controls="custom-circuit-acc-collapse">
                ${languageManager.currentLang.toolsPage.customCircuitsAccHeading}
            </button>
        </h2>
        <div id="custom-circuit-acc-collapse" class="accordion-collapse collapse" aria-labelledby="custom-circuit-acc-heading" data-bs-parent="#tool-accordion">
                <div class="accordion-body">
                    <button class="btn btn-outline-warning mx-auto my-1" style="color: ${colors.currentHeadingsForeground}; cursor: pointer;" id="custom-circuit-help-btn">${languageManager.currentLang.toolsPage.helpBtn}</button>
                    <p id="description-label-custom-circuiterator" >${languageManager.currentLang.toolsPage.customCircuitsText}</p>
                    <input id="zip-dir-upload-input" type="file" accept=".zip" class="form-control mx-auto" style="
                    width: fit-content; max-width: 350px;
                    color: ${colors.currentForeground}; background-color: ${colors.currentBsBackground};"/>
                    <button id="load-custom-circuits-btn" type="button" class="btn btn-warning circuitStartBtn my-3 disabled">
                        <div class="fill-layer"></div>
                        <div class="progress-stripes"></div>    
                        <span class="button-text">${languageManager.currentLang.toolsPage.loadZip}</span>
                    </button>
                </div>
        </div>
        `
    }

    setup() {
        if (this.isSetUp === true) return;

        let accCustomCircuitsItem = document.createElement("div");
        accCustomCircuitsItem.classList.add("accordion-item");
        accCustomCircuitsItem.id = this.mainID;
        accCustomCircuitsItem.innerHTML = this.html;
        this.isSetUp = true;

        return accCustomCircuitsItem;
    }

    updateLang() {
        super.updateLang();
        let svgAccHeading = document.getElementById('custom-circuit-acc-heading');
        svgAccHeading.querySelector("button").innerHTML = languageManager.currentLang.toolsPage.customCircuitsAccHeading;

        //update accordeon in custom circuits if it is shown
        const uploadBtn = document.getElementById('upload-btn');
        if (uploadBtn) {
            uploadBtn.innerHTML = languageManager.currentLang.uploadPage.uploadBtn;
        }

        let usedAccordionHeadings = customFiles?.circuitSets;
        if (usedAccordionHeadings) this.selector.updateLang(usedAccordionHeadings);
    }

    updateColor() {
        updateUploadModalColors();
        updateUploadOverviewModals();

        let whyNote = document.getElementById("custom-circuit-help-btn");
        if (whyNote) {
            whyNote.style.color = colors.currentForeground;
        }

        //update upload accordion
        const uploadAccordion = document.getElementById("upload-accordion");
        const uploadAccordionButtons = uploadAccordion?.getElementsByClassName("accordion-button");
        if (uploadAccordionButtons !== null && uploadAccordionButtons !== undefined) {
            for (const uploadAccordionButton of uploadAccordionButtons) {
                uploadAccordionButton.style.color = colors.currentHeadingsForeground;
                uploadAccordionButton.style.backgroundColor = colors.currentBsBackground;
            }
        }
        const uploadAccordionBodys = uploadAccordion?.getElementsByClassName("accordion-body");
        if (uploadAccordionBodys !== null && uploadAccordionBodys !== undefined) {
            for (const uploadAccordionBody of uploadAccordionBodys) {
                uploadAccordionBody.style.color = colors.currentForeground;
                uploadAccordionBody.style.backgroundColor = colors.currentBsBackground;
            }
        }

        // update upload svgs
        let svgDivs = uploadAccordion?.querySelectorAll(".svg-selector");
        if (svgDivs) {
            for (const svgDiv of svgDivs) {
                let svgData = svgDiv.innerHTML;
                svgData = setSvgColorMode(svgData);
                svgDiv.innerHTML = svgData;
            }
        }
    }

    addEventListeners() {
        let input = document.getElementById("zip-dir-upload-input")
        let btn = document.getElementById("load-custom-circuits-btn")
        let helpBtn = document.getElementById("custom-circuit-help-btn");

        btn.addEventListener("click",  async () => {
            btn.classList.add("disabled");
            await this.#uploadBtnClickedHandler();
            input.value = "";
        })

        input.addEventListener("change", (event) => {
            state.selectedZipDir = event.target.files[0];
            if (state.pyodideReady) {
                btn.classList.remove("disabled");
            }
            document.getElementById("upload-note")?.remove();
        });

        helpBtn.addEventListener("click", () => {
            setTimeout(() => {
                showMessage(languageManager.currentLang.toolsPage.helpTexts.customCircuits, "info", false);
            });
        });
    }

    async #uploadBtnClickedHandler() {
        if (!state.selectedZipDir) {
            setTimeout(() => {
                showMessage(languageManager.currentLang.alerts.noDirSelected, "info");
            }, 0);
            return;
        }

        try {
            // Clear accordion
            let accordion = document.getElementById("upload-accordion");
            if (accordion) {
                accordion.remove();
            }
            // Let default circuits load first to make sure there are no conflicts
            await state.overviewSvgsLoadedPromise;
            customFiles = new CircuitFilesManager();
            await customFiles.initCustomCircuits();

            accordion = this.selector.selectorHtml;
            let uploadInput = document.getElementById("load-custom-circuits-btn");
            uploadInput.insertAdjacentElement("afterend", accordion);

            for (const circuitSet of customFiles.circuitSets) {
                await this.selector.setupSelector(circuitSet);
            }

            this.updateColor();
            this.updateLang();
        } catch (err) {
            console.trace(err)
            console.error(languageManager.currentLang.alerts.errorSettingUpOwnCircuits, err);
        }
    }
}

class CustomCircuitsSB extends SelectorBuilder{
    // get the html code of the custom circuit selector.
    constructor() {
        super("upload-"); // prefix for custom circuit selectors
    }

    get selectorHtml() {
        return this.buildAccordionSelectors("upload-accordion", customFiles.circuitSets);
    }
}


// *********************************************************************************************************************
// ************************************** Bundle: src\pages\tools\descriptions.js **************************************
// *********************************************************************************************************************
class Descriptions extends Content{
    constructor() {
        let idLangMap = new Map([
            ["qr-gen-head-id", () => languageManager.currentLang.toolsPage.descrTexts.qrGenHead],
            ["qr-gen-text-id", () => languageManager.currentLang.toolsPage.descrTexts.qrGenText],
            ["qr-scan-head-id", () => languageManager.currentLang.toolsPage.descrTexts.qrScanHead],
            ["qr-scan-text-id", () => languageManager.currentLang.toolsPage.descrTexts.qrScanText],
            ["track-view-head-id", () => languageManager.currentLang.toolsPage.descrTexts.trackViewerHead],
            ["track-view-text-id", () => languageManager.currentLang.toolsPage.descrTexts.trackViewerText],
            ["live-draw-head-id", () => languageManager.currentLang.toolsPage.descrTexts.liveDrawHead],
            ["live-draw-text-id", () => languageManager.currentLang.toolsPage.descrTexts.liveDrawText],
            ["svg-gen-head-id", () => languageManager.currentLang.toolsPage.descrTexts.svgGenHead],
            ["svg-gen-text-id", () => languageManager.currentLang.toolsPage.descrTexts.svgGenText],
            ["custom-circuit-gen-head-id", () => languageManager.currentLang.toolsPage.descrTexts.customCircuitsHead],
            ["custom-circuit-gen-text-id", () => languageManager.currentLang.toolsPage.descrTexts.customCircuitsText],
        ])

        super(idLangMap, "tool-description");
    }

    setup(){
        if (this.isSetUp === true) return;

        let descriptions = this.#createDescriptionDiv()

        this.isSetUp = true;
        return descriptions;
    }

    updateColor() {
        // Update descriptions
        let content = document.getElementById(this.mainID);
        let headings = content.querySelectorAll("h5")
        for (let heading of headings) {
            heading.style.color = colors.currentHeadingsForeground;
        }
        let texts = content.querySelectorAll("p")
        for (let text of texts) {
            text.style.color = colors.currentForeground;
        }
    }

    #createDescriptionDiv() {
        const descriptionDiv = document.createElement("div");
        descriptionDiv.id = "tool-description";
        descriptionDiv.style.color = colors.currentForeground;
        descriptionDiv.style.padding = "2rem";
        descriptionDiv.style.borderRadius = "12px";
        descriptionDiv.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)";
        descriptionDiv.style.maxWidth = "600px";
        descriptionDiv.style.margin = "2rem auto";
        descriptionDiv.style.lineHeight = "1.6";

        // if uneven number of descriptions call generateGirdToolItem with param divClass:
        // "col-12 d-flex w-50 mx-auto"

        let path = "src/resources/tools/"
        descriptionDiv.innerHTML = `
            <div class="container">
                <div class="row g-4">
                    ${this.#generateGridToolItem("qr-gen", languageManager.currentLang.toolsPage.descrTexts.qrGenHead, languageManager.currentLang.toolsPage.descrTexts.qrGenText, path+"qrIcon.svg")}
                    ${this.#generateGridToolItem("qr-scan", languageManager.currentLang.toolsPage.descrTexts.qrScanHead, languageManager.currentLang.toolsPage.descrTexts.qrScanText, path+"scanQR.svg")}
                    ${this.#generateGridToolItem("track-view", languageManager.currentLang.toolsPage.descrTexts.trackViewerHead, languageManager.currentLang.toolsPage.descrTexts.trackViewerText, path+"teacherLaptop.svg")}
                    ${this.#generateGridToolItem("live-draw", languageManager.currentLang.toolsPage.descrTexts.liveDrawHead, languageManager.currentLang.toolsPage.descrTexts.liveDrawText, path+"keyboard.svg")}
                    ${this.#generateGridToolItem("svg-gen", languageManager.currentLang.toolsPage.descrTexts.svgGenHead, languageManager.currentLang.toolsPage.descrTexts.svgGenText, path+"generate.svg")}
                    ${this.#generateGridToolItem("custom-circuit-gen", languageManager.currentLang.toolsPage.descrTexts.customCircuitsHead, languageManager.currentLang.toolsPage.descrTexts.customCircuitsText, path+"customZipFile.svg")}
                </div>
            </div>
        `;

        //center last col element, remove if tool count is even
        document.getElementById("svg-gen");

        let headings = descriptionDiv.querySelectorAll("h5");
        for (let heading of headings) {
            heading.style.color = colors.currentHeadingsForeground;
        }

        let paragraphs = descriptionDiv.querySelectorAll("p");
        for (let paragraph of paragraphs) {
            paragraph.style.color = colors.currentForeground;
            paragraph.style.fontSize = "1rem";
            paragraph.style.marginBottom = "1rem";
            paragraph.style.marginInline = "auto";
            paragraph.style.textAlign = "center";
        }

        return descriptionDiv;
    }

    #generateGridToolItem(id, heading, text, iconSrc, divClass = "col-12 col-md-6 d-flex") {
        return `<div class="${divClass}">
                <div class="text-center text-light h-100 w-100 d-flex flex-column justify-content-between p-3 rounded">
                    <div>
                        <div class="mb-3">
                            <img src="${iconSrc}" style="height: 40px" alt="${heading}" class="img-fluid">
                        </div>
                        <h5 id="${id}-head-id">${heading}</h5>
                        <p id="${id}-text-id" class="mt-2">${text}</p>
                    </div>
                </div>
            </div>`;
    }

}

// *********************************************************************************************************************
// *************************************** Bundle: src\pages\tools\liveDrawing.js **************************************
// *********************************************************************************************************************
class LiveDrawing extends Content {
    // on page named as Custom Netlist

    editor = null
    checkboxGeneralize = null;
    checkboxOptimizeMobile = null;
    checkboxOptimizeDesktop = null;
    checkboxExample = null;
    checkBoxShownodes = null;

    constructor() {
        let idLangMap = new Map([
            ["label-load-example", () => this.currentLang.toolsPage.example],
            ["label-comments-switch-generalize", () => this.currentLang.toolsPage.generalize],
            ["label-comments-switch-optimize-mobile", () => this.currentLang.toolsPage.optimizeMobile],
            ["label-comments-switch-optimize-desktop", () => this.currentLang.toolsPage.optimizeDesktop],
            ["label-comments-switch-shownodes", () => this.currentLang.toolsPage.showNodes],
        ])
        super(idLangMap, "live-drawing-accordion-item");
    }

    get html(){
        return `
            <h2 class="accordion-header" id="live-drawing-acc-heading">
                <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#live-drawing-acc-collapse" aria-expanded="false" aria-controls="live-drawing-acc-collapse">
                    ${languageManager.currentLang.toolsPage.liveDrawingAccHeading}
                </button>
            </h2>
            <div id="live-drawing-acc-collapse" class="accordion-collapse collapse" aria-labelledby="live-drawing-acc-heading" data-bs-parent="#tool-accordion">
                <div class="accordion-body">
                    <div id="drawing-field-div" class="my-3" style="color: ${colors.currentForeground};">
                        <div class="circuitStartBtn mx-auto" style="height: 10px;">
                            <div class="fill-layer"></div>
                            <div class="progress-stripes"></div>
                        </div>
                    </div>
                    <div id="comments-switch-div" class="d-flex align-items-center mx-auto" style="max-width: 800px;">
                        <!-- Checkboxes aligned in the middle on desktop or listed on mobile -->
                        <div id="checkbox-group" class="d-flex justify-content-center flex-grow-1">
                            <div class="me-4 d-flex mb-2 mb-lg-0">
                                <label id="label-load-example" for="load-example" class="form-label me-2" style="color: ${colors.currentForeground}">${languageManager.currentLang.toolsPage.example}</label>
                                <input type="checkbox" id="load-example" class="form-check-input netlist-comment" disabled>
                            </div>
                            <div class="me-4 d-flex mb-2 mb-lg-0">
                                <label id="label-comments-switch-generalize" for="comments-switch-generalize" class="form-label me-2" style="color: ${colors.currentForeground}">Generalize</label>
                                <input type="checkbox" id="comments-switch-generalize" class="form-check-input netlist-comment" disabled>
                            </div>
                            <div class="me-4 d-flex mb-2 mb-lg-0">
                                <label id="label-comments-switch-optimize-mobile" for="comments-switch-optimize-mobile" class="form-label me-2" style="color: ${colors.currentForeground}">Optimize mobile</label>
                                <input type="checkbox" id="comments-switch-optimize-mobile" class="form-check-input netlist-comment" disabled>
                            </div>
                            <div class="me-4 d-flex mb-2 mb-lg-0">
                                <label id="label-comments-switch-optimize-desktop" for="comments-switch-optimize-desktop" class="form-label me-2" style="color: ${colors.currentForeground}">Optimize desktop</label>
                                <input type="checkbox" id="comments-switch-optimize-desktop" class="form-check-input netlist-comment" disabled>
                            </div>
                            <div class="me-4 d-flex mb-2 mb-lg-0">
                                <label id="label-comments-switch-shownodes" for="comments-switch-shownodes" class="form-label me-2" style="color: ${colors.currentForeground}">Show nodes</label>
                                <input type="checkbox" id="comments-switch-shownodes" class="form-check-input netlist-comment" disabled>
                            </div>
                        </div>
                        <!-- Info Icon to the right -->
                        <div id="question-tooltip" class="d-flex ms-auto" style="color: ${colors.keyYellow}; cursor: pointer;">
                            <b>?</b>
                        </div>
                    </div>
                    <div id="input-live-drawing" class="form-group">
                        <textarea class="form-control" id="live-drawing-input-area" rows="3"></textarea>
                    </div>
                    <ul id="live-drawing-error-list" class="mt-3 p-0"></ul>  
                </div>
            </div>
        `
    }

    setup() {
        if (this.isSetUp === true) return;

        let accLiveDrawItem = document.createElement("div");
        accLiveDrawItem.classList.add("accordion-item");
        accLiveDrawItem.id = this.mainID;
        accLiveDrawItem.innerHTML = this.html;
        this.isSetUp = true;

        return accLiveDrawItem;
    }

    updateLang() {
        let liveDrawingAccHeading = document.getElementById('live-drawing-acc-heading');
        liveDrawingAccHeading.querySelector("button").innerHTML = languageManager.currentLang.toolsPage.liveDrawingAccHeading;
        let tooltip = document.getElementById('question-tooltip');
        if (tooltip) {
            tooltip.setAttribute("data-bs-original-title", languageManager.currentLang.toolsPage.helpTexts.netlistComments);
        }
        let drawingFieldDiv = document.getElementById("drawing-field-div");
        if (drawingFieldDiv && state.pyodideReady) {
            drawingFieldDiv.innerHTML = languageManager.currentLang.toolsPage.startTyping;
        }

    }

    updateColor() {
        const elements = [
            "drawing-field-div",
            "input-live-drawing",
            "comments-switch-div",
            "label-comments-switch-generalize",
            "label-comments-switch-optimize-desktop",
            "label-comments-switch-optimize-mobile",
            "label-load-example",
            "label-comments-switch-shownodes"
        ];
        elements.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.style.color = colors.currentForeground;
                el.style.backgroundColor = colors.currentBsBackground;
            }
        });

        let liveDrawingField = document.getElementById("drawing-field-div");
        let svgData = liveDrawingField?.innerHTML;
        if (svgData) {
            svgData = setSvgColorMode(svgData);
            liveDrawingField.innerHTML = svgData;
        }
        // Editor border
        let editorHtmlElement = document.getElementsByClassName("CodeMirror")[0];
        if (editorHtmlElement) {
            editorHtmlElement.style.border = `1px solid ${colors.currentForeground}`;
        }
    }

    addEventListeners() {
        this.#setupCodeMirrorEditor()

        this.checkboxGeneralize = document.getElementById("comments-switch-generalize");
        this.checkboxOptimizeMobile = document.getElementById("comments-switch-optimize-mobile");
        this.checkboxOptimizeDesktop = document.getElementById("comments-switch-optimize-desktop");
        this.checkboxExample = document.getElementById("load-example");
        this.checkBoxShownodes = document.getElementById("comments-switch-shownodes");

        let editor = this.editor;

        // Generalize toggled
        this.checkboxGeneralize.addEventListener("change", () => {
            if (!this.checkboxGeneralize.checked) {
                // If generalize is turned off, remove both optimize options
                this.checkboxOptimizeMobile.checked = false;
                this.checkboxOptimizeDesktop.checked = false;
            }
            this.#updateOptionLine();
        });

        // Optimize mobile toggled
        this.checkboxOptimizeMobile.addEventListener("change", () => {
            if (this.checkboxOptimizeMobile.checked) {
                this.checkboxGeneralize.checked = true;
                this.checkboxOptimizeDesktop.checked = false; // mutually exclusive
            }
            this.#updateOptionLine();
        });

        // Optimize desktop toggled
        this.checkboxOptimizeDesktop.addEventListener("change", () => {
            if (this.checkboxOptimizeDesktop.checked) {
                this.checkboxGeneralize.checked = true;
                this.checkboxOptimizeMobile.checked = false; // mutually exclusive
            }
            this.#updateOptionLine();
        });

        // Show nodes toggled
        this.checkBoxShownodes.addEventListener("change", () => {
            this.#updateOptionLine();
        });

        // Example toggled
        this.checkboxExample.addEventListener("change", () => {
            let forceDrawingExample =
                "V1 1 0 dc {4}; down\n" +
                "R1 1 2 {2}; right\n" +
                "R2 2 3 {1}; right\n" +
                "R3 2 4 {4}; down\n" +
                "R4 3 5 {3}; down\n" +
                "W 5 4; left\n" +
                "W 4 0; left";
            if (this.checkboxExample.checked) {
                // Load example circuit
                editor.setValue(forceDrawingExample);
            } else {
                // Clear editor
                editor.setValue("");
            }
        });
    }

    #updateOptionLine() {
        const doc = this.editor.getDoc();
        const firstLine = doc.getLine(0);

        const options = [];
        if (this.checkboxGeneralize.checked) options.push("--generalize");
        if (this.checkboxOptimizeMobile.checked) options.push("--optimize-mobile");
        if (this.checkboxOptimizeDesktop.checked) options.push("--optimize-desktop");
        if (this.checkBoxShownodes.checked) options.push("--shownodes-true");

        const newLine = options.length > 0 ? "# " + options.join(" ") : "";

        if (firstLine.startsWith("# --")) {
            // First line in editor already contains options
            if (newLine) {
                doc.replaceRange(newLine, {line: 0, ch: 0}, {line: 0, ch: firstLine.length});
            } else {
                doc.replaceRange("", {line: 0, ch: 0}, {line: 1, ch: 0});
            }
        } else if (newLine) {
            // First line does not contain options, add new line
            doc.replaceRange(newLine + "\n", {line: 0, ch: 0});
        }
    }

    #setupCodeMirrorEditor() {
        // Create code mirror editor from text area, doesn't need to be appended or anything else, replaces textarea
        this.editor = CodeMirror.fromTextArea(document.getElementById("live-drawing-input-area"), {
            lineNumbers: true
        });
        let editor = this.editor;

        setupKeystrokeCounter(editor);

        // Disable editor while pyodide not loaded
        editor.setOption("readOnly", "nocursor");
        let editorHtmlElement = document.getElementsByClassName("CodeMirror")[0];
        editorHtmlElement.style.backgroundColor = "lightgray"; // is set to white on enableNetlistEditor()
        editorHtmlElement.style.border = `1px solid ${colors.currentForeground}`;

        // Additionally to CSS settings
        let codeMirror = document.getElementsByClassName("CodeMirror")[0];
        codeMirror.classList.add("mx-auto");

        let questionTooltip = document.getElementById("question-tooltip");
        questionTooltip.addEventListener("click", () => {
            setTimeout(() => {
                showMessage(languageManager.currentLang.toolsPage.netlistCommentTooltips, "info", false);
            });
        });

        let debounceTimer;
        let timeout = 500;
        // Set eventlistener on editor not textarea!
        editor.on('change', (instance, _) => {
            editor.refresh(); // To adjust codeMirror-rendering when setup while element not visible (hidden in accordion)
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(async () => {
                let input = instance.getValue();
                if (input === "" || input === null || input === undefined) {
                    return;
                }

                // get all lines that start with #
                let lines = input.split("\n");
                // Trim each line
                lines = lines.map(line => line.trim());
                let comments = lines.filter(line => line.startsWith("#"));
                // Error if comments is more than 1, for now
                if (comments.length > 1) {
                    console.error("Too many comments in input");
                    return;
                }
                let optionsString;
                if (comments.length > 0) {
                    optionsString = comments[0].trim();
                    lines = lines.filter(line => !line.trim().startsWith("#"));
                    if (input === "") {
                        // Only comments
                        return;
                    }
                }
                input = lines.join("\n");

                checkNetlistEasterEgg(input); // without comments and trimmed input
                let paramMap = createParamMap();
                if (optionsString === undefined || optionsString === null) {
                    optionsString = "";
                }
                let [isValidSyntax, svgData, errMsgs, warnMsgs] = await state.apis.pyodide.forceDrawing(input, paramMap, optionsString);

                // Split errMsgs and warnMsgs into lines
                let errMsgsList = errMsgs?.split("\n");
                let warnMsgsList = warnMsgs?.split("\n");
                // Add both lists together
                let allMsgs = errMsgsList?.concat(warnMsgsList);
                let errorList = document.getElementById("live-drawing-error-list");
                errorList.innerHTML = "";
                // Make all lines white and after that color the errors
                for (let i = 0; i < editor.lineCount(); i++) {
                    editor.removeLineClass(i, "background", "error-line-highlight");
                    editor.removeLineClass(i, "background", "warning-line-highlight");
                }

                // If comment in line 1, first line in circuit is actually line 2 since comments are stripped
                // Todo: Only works if comment is in line 1 for now
                let commentOffset = comments.length;

                // Color the error lines
                allMsgs?.forEach(msg => {
                    // Add errors to list
                    let li = document.createElement("li");

                    if (msg.includes("Syntax error on line")) {
                        li.style.color = colors.syntaxErrorRed;
                        let lineNumber = parseInt(msg.split("line ")[1].split(":")[0]); // line number without comments
                        let lineNumberWithComment = lineNumber + commentOffset; // line number with comments
                        // Careful, line number is 1 based, but editor is 0 based, so -1
                        editor.addLineClass(lineNumberWithComment - 1, "background", "error-line-highlight");
                        let msgWithAdaptedLineNumer = msg.replace(/line \d+/, `line ${lineNumberWithComment}`);
                        li.innerHTML = msgWithAdaptedLineNumer;
                    } else if (msg.includes("warning, drawing hint missing on line")) {
                        li.style.color = colors.warningOrange;
                        let lineNumber = parseInt(msg.split("line ")[1].split(":")[0]);
                        let lineNumberWithComment = lineNumber + commentOffset;
                        // Careful, line number is 1 based, but editor is 0 based, so -1
                        editor.addLineClass(lineNumberWithComment - 1, "background", "warning-line-highlight");
                        let msgWithAdaptedLineNumer = msg.replace(/line \d+/, `line ${lineNumberWithComment}`);
                        li.innerHTML = msgWithAdaptedLineNumer;
                    } else {
                        li.style.color = colors.currentForeground;
                        li.innerHTML = msg;
                    }
                    errorList.appendChild(li);
                });

                // After writing errors and warnings, return if syntax is not valid
                if (!isValidSyntax) {
                    return;
                }

                // Syntax ok, draw the circuit
                let drawingFieldDiv = document.getElementById("drawing-field-div");
                svgData = setSvgColorMode(svgData);
                svgData = adjustForceDrawingLabelsAndWidth(svgData); // e.g. ##.### ## to R1
                drawingFieldDiv.innerHTML = svgData;
                hideSvgArrows(drawingFieldDiv); // after added to div
            }, timeout);
        });
    }

    afterPyodideLoaded() {
        // Netlist progress bar
        let div = document.getElementById("drawing-field-div");
        if (div) {
            div.innerHTML = languageManager.currentLang.toolsPage.startTyping; // Replace pgr bar with text
        }
        let editor = document.getElementsByClassName("CodeMirror")[0];
        if (editor) {
            editor.style.backgroundColor = "white";
            editor.CodeMirror.setOption("readOnly", false);
        }
        // Enable checkboxes
        let checkboxes = document.querySelectorAll(".form-check-input.netlist-comment");
        checkboxes.forEach(checkbox => {
            checkbox.disabled = false;
        });
    }
}



// *********************************************************************************************************************
// *************************************** Bundle: src\pages\tools\liveTracker.js **************************************
// *********************************************************************************************************************
class LiveTracker extends Content{
    eventSymbols = {
        "Scanned": "▶️", // Circuit started
        "Finished": "✅",
        "Reset": "🔄️",
        "ErrCanNotSimpl": "⚠️", // or kirchhoff no valid loop
        "View": "🔢",
        "Abort": "❌",
        "Closing": "🛑",
        "ToggleGeneralizeOn": "↔️",
        "ToggleGeneralizeOff": "↔️",
        "LoopAlreadyExists": "⚠️", // Kirchhoff
        "InvalidVoltageLoop": "⚠️",
        "WrongCurrentEquation": "⚠️",
        "FinishedVoltages": "✅",
        "JunctionAlreadyExists": "⚠️",
        "InvalidJunction": "⚠️",
        "Default": "❓" // Unknown event
    }

    constructor() {
        let idLangMap = new Map([
            ["help-track-viewer", () => languageManager.currentLang.toolsPage.helpBtn]
        ])
        super(idLangMap, "qr-live-track-accordion-item");
    }

    get html(){
        return `
            <h2 class="accordion-header" id="track-acc-heading">
                <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#track-acc-collapse" aria-expanded="false" aria-controls="track-acc-collapse">
                    ${languageManager.currentLang.toolsPage.trackAccHeading}
                </button>
            </h2>
            <div id="track-acc-collapse" class="accordion-collapse collapse" aria-labelledby="track-acc-heading" data-bs-parent="#tool-accordion">
                <div id="trackViewerBody" class="accordion-body">
                    <button class="btn btn-outline-warning mx-auto my-1" style="color: ${colors.currentHeadingsForeground}; cursor: pointer;" id="help-track-viewer">${languageManager.currentLang.toolsPage.helpBtn}</button>
                    <p>Input: trackingID-key</p>
                    <input id="trackIdInput" class="form-control mx-auto" placeholder="12345-123" type="text" style="max-width: 110px; text-align: center">
                    <ul id="suggestions" class="list-group" style="display: none; z-index: 1000; max-height: 500px; overflow-y: scroll; position: fixed;"></ul>
                    <button id="loadTrackBtn" type="button" class="btn btn-warning my-3 circuitStartBtn" disabled>
                        <div class="fill-layer"></div>
                        <div class="progress-stripes"></div>
                        <span class="button-text">Track</span>
                    </button>
                    <div id="trackingTables" class="mt-3">
                        <ul class="nav nav-tabs" id="tables-tabs" role="tablist">
                        </ul>
                        <div class="tab-content" id="tables-tabs-content">
                        </div>
                    </div>
                </div>
            </div>
            `;
    }

    setup() {
        if (this.isSetUp === true) return;

        let trackItem = document.createElement("div");
        trackItem.classList.add("accordion-item");
        trackItem.id = this.mainID;
        trackItem.innerHTML = this.html;
        this.isSetUp = true;

        return trackItem;
    }

    updateLang() {
        super.updateLang();
        let trackAccHeading = document.getElementById('track-acc-heading');
        trackAccHeading.querySelector("button").innerHTML = languageManager.currentLang.toolsPage.trackAccHeading;
    }

    updateColor() {
        let trackIdDiv = document.getElementById("trackIdDiv");
        if (trackIdDiv) {
            trackIdDiv.style.color = colors.currentForeground;
        }
        let trackTable = document.getElementById("trackingTables");
        if (trackTable) {
            trackTable.style.color = colors.currentForeground;
        }
        let whyNote = document.getElementById("help-track-viewer");
        if (whyNote) {
            whyNote.style.color = colors.currentForeground;
        }
    }

    addEventListeners() {
        let loadTrackBtn = document.getElementById("loadTrackBtn");
        let input = document.getElementById("trackIdInput");
        let list = document.getElementById("suggestions"); // stored trackingIds in localStorage

        let alerts = languageManager.currentLang.alerts


        loadTrackBtn.addEventListener("click", async () => {
            let trackId = input.value.trim();
            input.value = "";

            if (!trackId) {
                setTimeout(() => {
                    showMessage(alerts.pleaseEnterValidID, "info");
                }, 0);
                return;
            }

            let [idStr, passkey] = trackId.split("-");
            let id = parseInt(idStr, 10);

            if (isNaN(id)) {
                setTimeout(() => {
                    showMessage(alerts.pleaseEnterValidID, "info");
                }, 0);
                return;
            }

            if (!passkey) {
                setTimeout(() => {
                    showMessage(alerts.pleaseEnterKey, "info");
                }, 0);
                return;
            }

            let generatedKey = getPassKeyForQRCode(id);
            if (generatedKey !== passkey) {
                setTimeout(() => {
                    showMessage(alerts.keyIsNotCorrect, "info");
                }, 0);
                return;
            }

            this.#startTracking(idStr);
        });

        input.addEventListener("focus", () => {
            list.style.display = "block";

            // Fill list with localStorage data
            list.innerHTML = "";
            let [success, trackingIds] = storageManager.trackingIDs.load()
            for (let [key, data] of Object.entries(trackingIds)) {
                this.#updateListForTrackId(key, data, list)
            }

            // Set mid of suggestions to mid of input field
            let rect = input.getBoundingClientRect();
            const left = rect.left + rect.width / 2 - list.offsetWidth / 2;
            const top = rect.bottom;

            list.style.left = `${left}px`;
            list.style.top = `${top}px`;
        });

        // Add a mousedown event listener to hide the list when clicking outside
        document.addEventListener("mousedown", (e) => {
            if (!input.contains(e.target) && !list.contains(e.target)) {
                list.style.display = "none";
            }
        });

        let trackViewerHelp = languageManager.currentLang.toolsPage.helpTexts.trackViewer
        let helpTrackViewer = document.getElementById("help-track-viewer");
        helpTrackViewer.addEventListener("click", () => {
            setTimeout(() => {showMessage(trackViewerHelp, "info", false)},0);
        });
    }

    #updateListForTrackId(trackingId, data, list) {
        let input = document.getElementById("trackIdInput");
        // Example: 12345-123_01_testfile.txt -> 12345-123 and 01_testfile.txt
        let filename = data.file_name;
        let passCode = data.key;
        let inputVal = `${trackingId}-${passCode}`;

        let li = document.createElement("li");
        li.className = "list-group-item list-group-item-action";
        li.style.cursor = "pointer";
        li.style.textAlign = "left";
        li.innerHTML = `${filename} (${trackingId}) <button id="x-btn-${trackingId}">X</button>`;
        li.onclick = () => {
            input.value = inputVal;
            // Hide the list after selection
            setTimeout(() => {
                list.style.display = "none";
            }, 100);
        };
        list.appendChild(li);
        // Add event listener to remove button
        let removeButton = li.querySelector(`#x-btn-${trackingId}`);
        removeButton.style.borderRadius = "5px";
        removeButton.style.background = "none";
        removeButton.style.float = "right";
        removeButton.style.marginLeft = "10px";
        removeButton.addEventListener("click", (event) => {
            this.#removeTrackingIdFromStorage(event, trackingId, li);
        });
    }

    #removeTrackingIdFromStorage(event, sessionId, li) {
        event.stopPropagation(); // Prevent the li click event
        // Remove from localStorage
        storageManager.trackingIDs.removeValue(sessionId);
        // Remove from list
        li.remove();
    }

    #unselectActive(tabsDiv) {
        let activeTabLinks = tabsDiv.querySelectorAll(".tab-link.active");
        activeTabLinks.forEach(link => {
            link.classList.remove("active");
        });
        let activeTabContents = document.querySelectorAll(".tab-pane.active");
        activeTabContents.forEach(content => {
            content.classList.remove("active", "show");
        });
    }

    #cleanupOnExit(trackId) {
        // Cleanup when user leaves website
        window.addEventListener('beforeunload', function () {
            // Remove all events with this tracking id
            const url = `src/session.php?action=clear&sessionId=${trackId}`;
            navigator.sendBeacon(url);
            // Remove the tracking from valid ids -> no more events will be stored with this tracking id
            const removeSessionUrl = `src/session.php?action=deleteSessionId&sessionId=${trackId}`;
            navigator.sendBeacon(removeSessionUrl);
        });
    }

    #closeBtnTabHandler(e, closeBtn, tabItem, tabsDiv, trackId) {
        e.stopPropagation();

        const closingTrackId = closeBtn.getAttribute("data-track-id");
        tabItem.remove();

        const contentToRemove = document.getElementById(closingTrackId);
        if (contentToRemove) {
            contentToRemove.remove();
        }

        const hoverDivToRemove = document.getElementById(`hover-div-${closingTrackId}`);
        if (hoverDivToRemove) {
            hoverDivToRemove.remove();
        }

        const remainingTabs = tabsDiv.querySelectorAll(".tab-link");
        if (remainingTabs.length > 0) {
            const lastTab = remainingTabs[remainingTabs.length - 1];
            lastTab.classList.add("active");
            const lastContentId = lastTab.getAttribute("data-bs-target").substring(1);
            const lastContent = document.getElementById(lastContentId);
            if (lastContent) {
                lastContent.classList.add("active", "show");
            }
        }

        // Stop interval
        const intervalId = state.trackerIntervalMap.get(closingTrackId);
        if (intervalId) {
            clearInterval(intervalId);
            state.trackerIntervalMap.delete(closingTrackId);
        } else {
            console.error(`No interval found for trackId: ${closingTrackId}`);
        }

        // Remove all events with this tracking id, could be done here, but not necessary
        // const url = `src/session.php?action=clear&sessionId=${trackId}`;
        // navigator.sendBeacon(url);

        // Remove the tracking id from valid ids -> no more events will be stored with this tracking id
        const removeSessionUrl = `src/session.php?action=deleteSessionId&sessionId=${trackId}`;
        navigator.sendBeacon(removeSessionUrl);
    }

    async #startTracking(trackId) {
        // Add trackingId to valid ids on server
        try {
            let response = await fetch(`src/session.php?action=addSessionId&sessionId=${trackId}`, {method: "POST"});
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
        } catch (error) {
            console.error("Error adding track ID: ", error);
        }

        let tabsDiv = document.getElementById("tables-tabs");
        // Check if tab already exists
        let existingTab = tabsDiv.querySelector(`.tab-link[data-bs-target="#${trackId}"]`);
        if (existingTab) {
            // Remove "active" class from all tab links and contents in the tabs
            this.#unselectActive(tabsDiv);
            // If it exists, activate it and return
            existingTab.classList.add("active");
            let activeContent = document.getElementById(trackId);
            if (activeContent) {
                activeContent.classList.add("active", "show");
            }
            return;
        }

        // Remove "active" class from all tab links and contents in the tabs
        this.#unselectActive(tabsDiv);

        // Set new tab and content as active
        let tabItem = document.createElement("li");
        tabItem.classList.add("nav-item");
        tabItem.setAttribute("role", "presentation");
        let trackIdWithoutPassKey = trackId.split("-")[0]; // Remove passkey if present
        tabItem.innerHTML = `
          <div class="d-flex align-items-center" style="position:relative;">
            <button class="nav-link tab-link active flex-grow-1 text-start" style="color: ${colors.currentForeground}; padding-right: 35px;"
              id="${trackId}-tab" data-bs-toggle="tab" data-bs-target="#${trackId}" type="button" role="tab"
              aria-controls="${trackId}" aria-selected="true">
              ${trackIdWithoutPassKey}
            </button>
                <button class="position-absolute translate-middle
                   btn btn-sm rounded-circle bg-white border border-dark p-0 btn-close"
            style="width: 20px; height: 20px; z-index: 10;top:20px;right:-5px;"
            data-track-id="${trackId}"
            aria-label="Close"></button>
          </div>`;
        tabsDiv.appendChild(tabItem);

        let closeBtn = tabItem.querySelector(".btn-close");
        closeBtn.addEventListener("click", (e) => {
            this.#closeBtnTabHandler(e, closeBtn, tabItem, tabsDiv, trackId);
        });

        // Get the netlist from localStorage with the trackID
        let svgData = "<p>No svg found</p>";
        let isValidSyntax = false;
        let errMsgs = [];
        let warnMsgs = [];
        let netlist = (storageManager.trackingIDs.loadValue(trackId)).netlist;
        if (netlist) {
            // Create the svg from the netlist and create the hover div for qr tracking
            let paramMap = createParamMap();
            let [optionsString, rawNetlist] = extractCommentsAndNetlist(netlist);
            [isValidSyntax, svgData, errMsgs, warnMsgs] = await state.apis.pyodide.forceDrawing(rawNetlist, paramMap, optionsString);
            svgData = setSvgWidthTo(svgData, "100%");
        }

        // Create hover div
        let hoverDiv = document.createElement("div");
        hoverDiv.id = `hover-div-${trackId}`;
        hoverDiv.style.backgroundColor = colors.currentBsBackground;
        hoverDiv.style.border = `1px solid ${colors.currentForeground}`;
        hoverDiv.style.width = "300px";
        hoverDiv.innerHTML = svgData;
        hoverDiv.style.display = "none";
        hoverDiv.style.pointerEvents = "none";
        hoverDiv.style.position = "fixed";
        document.body.appendChild(hoverDiv);
        hideSvgArrows(hoverDiv); // after added to document

        // Add hover event listener on button to show svg
        let tabButton = tabItem.querySelector(".tab-link");
        tabButton.addEventListener("mouseenter", () =>  {
            // Show hover div at mouse position
            hoverDiv.style.display = "block";
            hoverDiv.style.left = `${tabButton.getBoundingClientRect().left}px`;
            hoverDiv.style.top = `${tabButton.getBoundingClientRect().bottom}px`;
            hoverDiv.style.backgroundColor = colors.currentBsBackground;
            hoverDiv.style.color = colors.currentForeground;
            hoverDiv.style.border = `1px solid ${colors.currentForeground}`;
            svgData = adjustForceDrawingLabels(svgData);
            hoverDiv.innerHTML = setSvgColorMode(svgData);
            hideSvgArrows(hoverDiv);
        });
        tabButton.addEventListener("mouseleave", () => {
            // Hide hover div
            hoverDiv.style.display = "none";
        });

        let tablesContentDiv = document.getElementById("tables-tabs-content");
        let tableContent = document.createElement("div");
        tableContent.classList.add("tab-pane", "fade", "show", "active");
        tableContent.id = trackId;
        tableContent.setAttribute("role", "tabpanel");
        tableContent.setAttribute("aria-labelledby", `${trackId}-tab`);
        // Empty table with 2 columns
        tableContent.innerHTML = `
        <table id="${trackId}-table" class="table table-striped table-dark">
            <tbody>
            </tbody>
        </table>`;
        tablesContentDiv.appendChild(tableContent);

        const intervalId = setInterval(() => {this.#updateTable(trackId);}, 2000);
        state.trackerIntervalMap.set(trackId, intervalId);
        this.#cleanupOnExit(trackId);
    }

    async #updateTable(trackId) {
        let events = await getEvents(trackId);
        let table = document.getElementById(`${trackId}-table`);
        // Make row for every participant and append all events in one row
        if (events && events.length > 0) {
            this.#fillTableWithEvents(table, events);
        } else {
            table.innerHTML = `<tbody><tr><td colspan="2">Nothing yet</td></tr></tbody>`;
        }
    }

    #fillTableWithEvents(table, events) {
        let tbody = table.querySelector("tbody");
        tbody.innerHTML = ""; // Clear

        // Create a map to group events by participant
        let eventMap = new Map();
        for (const event of events) {
            if (!eventMap.has(event.name)) {
                eventMap.set(event.name, []);
            }
            eventMap.get(event.name).push(event);
        }

        // Create a row for each participant
        for (const [participant, participantEvents] of eventMap.entries()) {
            let row = document.createElement("tr");
            row.innerHTML = `
            <td style="width: 25px; text-align: left">👤</td>
            <td style="text-align: left; cursor: pointer;">${participantEvents.map(e => this.#mapEventToIcon(e.event)).join(" ")}</td>`;
            tbody.appendChild(row);
        }
    }

    #mapEventToIcon(event) {
        // See "circuitActions" in matomoHelper.js for allowed circuitActions
        // Create spans to allow different tooltips for each event
        let symbol = "";
        let eventStr = "";

        let liveTrackingEvents = languageManager.currentLang.toolsPage.liveTrackingEvents
        let kirchhoffEvent = languageManager.currentLang.kirchhoff;

        if (event.startsWith("Scanned")) {
            // Check with "startsWith" because "Scanned" is followed by some other stuff
            symbol = eventSymbols.Scanned;
            eventStr = liveTrackingEvents.circuitScanned;
        } else if (event.startsWith(circuitActions.ErrCanNotSimpl)) {
            // Check with "startsWith" because "ErrCanNotSimpl" is followed by the elements e.g. (R1, R2)
            symbol = eventSymbols.ErrCanNotSimpl;
            eventStr = liveTrackingEvents.circuitErrCanNotSimpl;
            // Split event at "(" and take the second part (elements)
            let elements = event.split("(")[1];
            if (elements) {
                eventStr += " (" + elements
            }
        } else if (event === circuitActions.Finished) {
            symbol = eventSymbols.Finished;
            eventStr = liveTrackingEvents.circuitFinsihed;
        } else if (event === circuitActions.Reset) {
            symbol = eventSymbols.Reset;
            eventStr = liveTrackingEvents.circuitReset;
        } else if (event === circuitActions.Closing) {
            symbol = eventSymbols.Closing;
            eventStr = liveTrackingEvents.circuitClosing;
        } else if (event === circuitActions.ViewSolutions) {
            symbol = eventSymbols.View;
            eventStr = liveTrackingEvents.circuitViewSolutions;
        } else if (event === circuitActions.ViewZExplanation) {
            symbol = eventSymbols.View;
            eventStr = liveTrackingEvents.circuitViewZExplanation;
        } else if (event === circuitActions.ViewVcExplanation) {
            symbol = eventSymbols.View;
            eventStr = liveTrackingEvents.circuitViewVcExplanation;
        } else if (event === circuitActions.ViewTotalExplanation) {
            symbol = eventSymbols.View;
            eventStr = liveTrackingEvents.circuitViewTotalExplanation;
        } else if (event === circuitActions.Aborted) {
            symbol = eventSymbols.Abort;
            eventStr = liveTrackingEvents.circuitAborted;
        } else if (event === circuitActions.ToggleGeneralizeOn) {
            symbol = eventSymbols.ToggleGeneralizeOn;
            eventStr = liveTrackingEvents.generalizeOn;
        } else if (event === circuitActions.ToggleGeneralizeOff) {
            symbol = eventSymbols.ToggleGeneralizeOff;
            eventStr = liveTrackingEvents.generalizeOff;
        }
        // Kirchhoff
        else if (event === circuitActions.LoopAlreadyExists) {
            symbol = eventSymbols.LoopAlreadyExists;
            eventStr = kirchhoffEvent.loopAlreadyExists;
        } else if (event.startsWith(circuitActions.InvalidVoltageLoop)) {
            symbol = eventSymbols.InvalidVoltageLoop;
            eventStr = kirchhoffEvent.invalidVoltageLoop;
            // Split event at "(" and take the second part (elements)
            let elements = event.split("(")[1];
            if (elements) {
                eventStr += " (" + elements
            }
        } else if (event === circuitActions.FinishedVoltages) {
            symbol = eventSymbols.FinishedVoltages;
            eventStr = kirchhoffEvent.finishedVoltages;
        } else if (event === circuitActions.WrongCurrentEquation) {
            symbol = eventSymbols.WrongCurrentEquation;
            eventStr = kirchhoffEvent.wrongCurrentEq;
        } else if (event === circuitActions.JunctionAlreadyExists) {
            symbol = eventSymbols.JunctionAlreadyExists;
            eventStr = kirchhoffEvent.junctionAlreadyExists;
        } else if (event.startsWith(circuitActions.InvalidJunction)) {
            symbol = eventSymbols.InvalidJunction;
            eventStr = kirchhoffEvent.invalidJunction;
            // Split event at "(" and take the second part (elements)
            let elements = event.split("(")[1];
            if (elements) {
                eventStr += " (" + elements
            }
        }
        else {
            symbol = eventSymbols.Default;
            eventStr = "Unknown event";
        }

        return `<span title="${eventStr}">${symbol}</span>`; // with event title as tool tip
    }

}


// ToDo move into db class
// #############################################################################################################

async function sendEventToDB(eventStr) {
    let sessId = state.sessionId;
    try {
        const response = await fetch("src/session.php", {
            method: "POST",
            headers: {"Content-Type": "application/x-www-form-urlencoded"},
            body: new URLSearchParams({
                action: "send",
                sessionId: sessId,
                name: participantName,
                event: eventStr
            })
        });

        if (!response.ok) {
            if (response.status === 403) {
                console.warn("Tracking for session ID not active (403 Forbidden)");
            } else {
                console.error(`Server responded with status: ${response.status}`);
            }
        }
    } catch (error) {
        console.error("Network or other fetch error:", error);
    }
}

async function getEvents(id) {
    let ret = [];
    // with &t=Date.now to prevent caching issues in addition to cache settings in session.php
    await fetch(`src/session.php?action=read&sessionId=${id}&lastId=0&t=${Date.now()}`)
        .then(res => res.json())
        .then(events => {
            for (const e of events) {
                ret.push(e);
            }
        });
    return ret;
}

async function getLiveDBSessions() {
    let sessionList;
    await fetch("src/session.php?action=sessions")
        .then(response => response.json())
        .then(sessions => {
            sessionList = sessions;
        })
        .catch(error => console.error("Error fetching sessions:", error));
    return sessionList;
}

function getPassKeyForQRCode(trackId) {
    // Takes the trackId with 5 characters and generates a passkey with 3 digits
    let num = parseInt(trackId);
    let x = ((num >> 3) ^ (num << 5)) & 0xFFFFF;
    return String(x % 1000).padStart(3, "0");
}


// *********************************************************************************************************************
// *************************************** Bundle: src\pages\tools\qrGenerator.js **************************************
// *********************************************************************************************************************
class QrCodeGenerator extends Content {
    simplifierQRSelector = "si";
    kirchhoffQRSelector = "kh";

    constructor() {
        let idLangMap = new Map([
            ["help-generate-qr-code", () => languageManager.currentLang.toolsPage.helpBtn],
            ["generate-qr-code-btn", () => languageManager.currentLang.toolsPage.generateQrCode],
            ["keyInfo", () => languageManager.currentLang.toolsPage.dontShareKey],
            ["qr-simplifier-option", () => languageManager.currentLang.toolsPage.qrSimplifierOption],
            ["qr-kirchhoff-option", () => languageManager.currentLang.toolsPage.qrKirchhoffOption],
            ["copy-qr-code", () => languageManager.currentLang.toolsPage.copyBtn],
        ])
        super(idLangMap, "qr-accordion-item");
    }

    get html(){
        return `
            <h2 class="accordion-header" id="qr-acc-heading">
                <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#qr-acc-collapse" aria-expanded="false" aria-controls="qr-acc-collapse">
                    ${languageManager.currentLang.toolsPage.genQrAccHeading}
                </button>
            </h2>
            <div id="qr-acc-collapse" class="accordion-collapse collapse" aria-labelledby="qr-acc-heading" data-bs-parent="#tool-accordion">
                <div class="accordion-body">
                    <button class="btn btn-outline-warning mx-auto my-1" style="color: ${colors.currentHeadingsForeground}; cursor: pointer;" id="help-generate-qr-code">${languageManager.currentLang.toolsPage.helpBtn}</button>
                    <input class="form-control mx-auto" type="file" id="qr-code-dir-input" style="width: fit-content; max-width: 350px; color: white; background-color: rgb(33, 37, 41);">
                    <select id= "selector-select" class="form-select mx-auto my-2" style="width: 200px;">
                      <option selected disabled>...</option>
                      <option id="qr-simplifier-option" value="${this.simplifierQRSelector}">${languageManager.currentLang.toolsPage.qrSimplifierOption}</option>
                      <option id="qr-kirchhoff-option" value="${this.kirchhoffQRSelector}">${languageManager.currentLang.toolsPage.qrKirchhoffOption}</option>
                    </select>
                    <button id="generate-qr-code-btn" type="button" class="btn btn-warning my-3" disabled>
                        ${languageManager.currentLang.toolsPage.generateQrCode}
                    </button>
                    <p id="trackIdDiv" class="text-center mb-0" style="color: ${colors.currentForeground}; font-size:large; font-weight:bold"></p>
                    <p class="form-text" id="keyInfo" style="color: grey" hidden>${languageManager.currentLang.toolsPage.dontShareKey}</p>
                    <div id="qrcode" style="width: fit-content; background-color: white; padding: 50px; border-radius: 15px;" class="my-2 mx-auto" hidden></div>
                    <button class="btn btn-warning" id="copy-qr-code" hidden>${languageManager.currentLang.toolsPage.copyBtn}</button>
                </div>
            </div>
            `
    }

    setup(){
        let accQRItem = document.createElement("div");
        accQRItem.classList.add("accordion-item");
        accQRItem.id = this.mainID;
        accQRItem.innerHTML = this.html
        this.isSetUp = true;

        return accQRItem;
    }

    addEventListeners() {
        let copyBtn = document.getElementById("copy-qr-code");
        copyBtn.addEventListener("click", async () => {
            await this.#copyQRCodeHandler();
        });

        let uploadDirInput = document.getElementById("qr-code-dir-input");
        uploadDirInput.addEventListener("change", (event) => {
            state.fileForQrCode = event.target.files[0];
            // Activate generate button if file and selector chosen
            let selector = this.#getSelector();
            let btn = document.getElementById("generate-qr-code-btn");
            if ((selector !== null) && (state.fileForQrCode !== null) && (state.fileForQrCode !== undefined)) {
                btn.removeAttribute("disabled");
            } else {
                btn.setAttribute("disabled", "true");
            }
        });

        let select = document.getElementById("selector-select");
        select.addEventListener("change", () => {
            // Activate generate button if file and selector chosen
            let selector = this.#getSelector();
            let btn = document.getElementById("generate-qr-code-btn");
            if ((selector !== null) && (state.fileForQrCode !== null) && (state.fileForQrCode !== undefined)) {
                btn.removeAttribute("disabled");
            } else {
                btn.setAttribute("disabled", "true");
            }
        });

        let qrCodeBtn = document.getElementById("generate-qr-code-btn");
        qrCodeBtn.addEventListener("click", async () => {
            qrCodeBtn.disabled = true; // Disable button to prevent multiple clicks
            await this.#generateQRCodeHandler();
            qrCodeBtn.disabled = false; // Re-enable button after processing
        });

        let whyQrCodeText = document.getElementById("help-generate-qr-code");
        whyQrCodeText.addEventListener("click", () => {
            setTimeout(() => {
                showMessage(languageManager.currentLang.toolsPage.helpTexts.qrCodeGen, "info", false);
            });
        });
    }

    updateColor() {
        let whyNote = document.getElementById("help-generate-qr-code");
        if (whyNote) {
            whyNote.style.color = colors.currentForeground;
        }
    }

    updateLang() {
        let scanQRCodeAccHeading = document.getElementById('qr-acc-heading');
        scanQRCodeAccHeading.querySelector("button").innerHTML = languageManager.currentLang.toolsPage.genQrAccHeading;
        super.updateLang();
    }

    #getSelector() {
        let selector = document.getElementById("selector-select");
        let value = selector.value;
        if (value === "...") return null;
        if (value === this.simplifierQRSelector || value === this.kirchhoffQRSelector) {
            return value;
        } else {
            setTimeout(() => {showMessage("Error with value", "error")});
            console.error("Error for qr code -> selector with value: " + value);
            return null;
        }
    }

    #generateRandomCode(length) {
        //const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
        const chars = '0123456789';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars[Math.floor(Math.random() * chars.length)];
        }
        return result;
    }

    #readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = event => resolve(event.target.result);
            reader.onerror = error => reject(error);
            reader.readAsText(file);
        });
    }

    async #generateQRCodeHandler() {
        let selector = this.#getSelector();
        if (selector === null) {
            setTimeout(() => showMessage("Choose a selector"));
            return;
        }

        let randomSession = this.#generateRandomCode(5);
        let url = window.location.href;
        if (url.includes("localhost")) {
            console.log("Running in development mode, using random session ID: " + randomSession);
        }

        let file = state.fileForQrCode;

        let netlist;
        try {
            netlist = await this.#readFileAsText(file);
        } catch (err) {
            console.error("File read error:", err);
            return;
        }

        let compressedNetlist = LZString.compressToEncodedURIComponent(netlist);
        let baseUrl = window.location.origin;
        let link = `${baseUrl}/#id=${randomSession}&sel=${selector}&net=${compressedNetlist}`;

        console.log(link);

        let qrCode = document.getElementById("qrcode");
        qrCode.innerHTML = "";

        let correctlevel = QRCode.CorrectLevel.H;
        for (let i = 0; i < 10; i++) {
            try {
                new QRCode(qrCode, {
                    text: link,
                    width: 250,
                    height: 250,
                    colorDark: "#000000",
                    colorLight: "#ffffff",
                    correctLevel: correctlevel,
                });
                break;
            } catch (error) {
                if (error.message.includes("code length overflow")) {
                    qrCode.innerHTML = "";
                    if (correctlevel === QRCode.CorrectLevel.H) {
                        correctlevel = QRCode.CorrectLevel.Q;
                    } else if (correctlevel === QRCode.CorrectLevel.Q) {
                        correctlevel = QRCode.CorrectLevel.M;
                    } else if (correctlevel === QRCode.CorrectLevel.M) {
                        correctlevel = QRCode.CorrectLevel.L;
                    } else {
                        console.error("Could not generate QR code.");
                        setTimeout(() => showMessage("Error in QR Code length!", "error"), 0);
                        break;
                    }
                }
            }
        }

        document.getElementById("copy-qr-code").removeAttribute("hidden");
        qrCode.removeAttribute("hidden");

        let passkey = this.#getPassKeyForQRCode(randomSession);
        let trackDiv = document.getElementById("trackIdDiv");
        trackDiv.innerHTML = `TrackingID: ${randomSession}<br>Key: ${passkey}`;
        trackDiv.style.color = colors.currentForeground;
        document.getElementById("keyInfo").removeAttribute("hidden");

        let filename = file.name;
        if (filename.length > 20) {
            filename = filename.substring(0, 20) + "...";
        }

        storageManager.trackingIDs.saveValue(randomSession, passkey, filename, netlist);
    }

    async #copyQRCodeHandler() {
        let qrCodeDiv = document.getElementById("qrcode");
        let img = qrCodeDiv.querySelector("img");
        if (!img) return;
        try {
            // Create a blob from the image data URL and copy it to the clipboard
            let dataUrl = img.src;
            let blob = dataURLtoBlob(dataUrl);
            const item = new ClipboardItem({[blob.type]: blob});
            await navigator.clipboard.write([item]);
            showMessage(languageManager.currentLang.toolsPage.copiedImg, "info");
        } catch (err) {
            console.error("Failed to copy QR code image: ", err);
        }
    }

    #getPassKeyForQRCode(trackId) {
        // Takes the trackId with 5 characters and generates a passkey with 3 digits
        let num = parseInt(trackId);
        let x = ((num >> 3) ^ (num << 5)) & 0xFFFFF;
        return String(x % 1000).padStart(3, "0");
    }
}

// *********************************************************************************************************************
// **************************************** Bundle: src\pages\tools\qrScanner.js ***************************************
// *********************************************************************************************************************
class QrScanner extends Content{
    constructor() {
        let idLangMap = new Map([
            ["help-qr-scan", () => languageManager.currentLang.toolsPage.helpBtn]
        ])
        super(idLangMap, "scanner-accordion-item");
    }

    get html(){
        return `
            <h2 class="accordion-header" id="qr-scan-acc-heading">
                <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#qr-scan-acc-collapse" aria-expanded="false" aria-controls="qr-scan-acc-collapse">
                    ${languageManager.currentLang.toolsPage.scanQRCodeAccHeading}
                </button>
            </h2>
            <div id="qr-scan-acc-collapse" class="accordion-collapse collapse" aria-labelledby="qr-scan-acc-heading" data-bs-parent="#tool-accordion">
                <div class="accordion-body">
                <button class="btn btn-outline-warning mx-auto my-1" style="color: ${colors.currentHeadingsForeground}; cursor: pointer;" id="help-qr-scan">${languageManager.currentLang.toolsPage.helpBtn}</button>
                </div>
            </div>
            `;
    }

    setup(){
        if (this.isSetUp === true) return;

        let accScannerItem = document.createElement("div");
        accScannerItem.classList.add("accordion-item");
        accScannerItem.id = this.mainID;
        let qrCodeScanner = this.#createQrCodeScanner();
        accScannerItem.innerHTML = this.html;
        accScannerItem.querySelector(".accordion-body").appendChild(qrCodeScanner);
        this.isSetUp = true;

        return accScannerItem;
    }

    updateLang() {
        let scanQRCodeAccHeading = document.getElementById('qr-scan-acc-heading');
        scanQRCodeAccHeading.querySelector("button").innerHTML = languageManager.currentLang.toolsPage.scanQRCodeAccHeading;
        let scanQrCodeBtn = document.getElementById('scan-qr-code-btn')?.querySelector("span");
        if (scanQrCodeBtn) {
            scanQrCodeBtn.innerHTML = languageManager.currentLang.toolsPage.scanQrCodeBtn;
        }
        super.updateLang();
    }

    updateColor() {
        let whyNote = document.getElementById("help-qr-scan");
        if (whyNote) {
            whyNote.style.color = colors.currentForeground;
        }
    }

    addEventListeners() {
        // If DOM is loaded, execute, otherwise wait for it
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", () => {this.#qrCodeHandler();});
        } else {
            this.#qrCodeHandler();
        }
        let helpBtn = document.getElementById("help-qr-scan");
        helpBtn.addEventListener("click", () => {
            setTimeout(() => {
                showMessage(languageManager.currentLang.toolsPage.helpTexts.qrCodeScan, "info", false);
            });
        });
    }

    #createQrCodeScanner() {
        let qrCodeScanner = document.createElement("div");
        qrCodeScanner.id = "qr-code-scanner";
        qrCodeScanner.classList.add("mb-3");
        qrCodeScanner.innerHTML = `
            <div id="preview" class="mx-auto" style="width: 100%; max-width: 350px; height: auto;"></div>
            <button id="scan-qr-code-btn" type="button" class="btn btn-warning my-3 circuitStartBtn disabled">
                        <div class="fill-layer"></div>
                        <div class="progress-stripes"></div>    
                        <span class="button-text">${languageManager.currentLang.toolsPage.scanQrCodeBtn}</span>
            </button>
            <button id="stop-qr-code-btn" class="btn btn-secondary" hidden>stop</button>
            <div id="qr-code-result"></div>`;
        return qrCodeScanner;
    }

    #qrCodeHandler() {
        const qrCodeScanner = document.getElementById("qr-code-scanner");
        const scanBtn = qrCodeScanner.querySelector("#scan-qr-code-btn");
        const stopBtn = qrCodeScanner.querySelector("#stop-qr-code-btn");
        const resultContainer = qrCodeScanner.querySelector("#qr-code-result");
        const preview = qrCodeScanner.querySelector("#preview");
        if (state.pyodideReady && scanBtn.classList.contains("disabled")) {
            scanBtn.classList.remove("disabled");
        }
        scanBtn.addEventListener("click", () => {
            this.#scanHandler(qrCodeScanner, scanBtn, stopBtn, resultContainer);
        });

        // Stop scanner if preview is not visible (page switch or accordion closed)
        const observer = new IntersectionObserver((entries) => {
            if (!entries[0].isIntersecting && state.html5QrCode && state.isScanning) {
                state.html5QrCode.stop().then(() => {
                    stopBtn.hidden = true;
                    scanBtn.hidden = false;
                    state.isScanning = false;
                });
            }
        }, {threshold: 0.1});
        observer.observe(preview);
        // Stop scanner if tab is not visible (browser minimized or tab switched)
        document.addEventListener("visibilitychange", () => {
            if (document.hidden && state.html5QrCode && state.isScanning) {
                state.html5QrCode.stop().then(() => {
                    stopBtn.hidden = true;
                    state.isScanning = false;
                }).catch(err => {
                    console.error("Error stopping QR Code scanner", err);
                });
            }
        });
        // Stop scanner if button is clicked
        stopBtn.addEventListener("click", () => {
            if (state.html5QrCode && state.isScanning) {
                state.html5QrCode.stop().then(() => {
                    state.isScanning = false;
                    stopBtn.hidden = true;
                    scanBtn.hidden = false;
                }).catch((err) => {
                    console.error("Error stopping QR Code scanner", err);
                });
            }
        });
    }

    #scanHandler(qrCodeScanner, scanBtn, stopBtn, resultContainer) {
        // return if already scanning or <video> in preview
        if (state.isScanning || qrCodeScanner.querySelector("#preview video")) {
            return;
        }

        state.isScanning = true;
        state.html5QrCode = new Html5Qrcode("preview");

        state.html5QrCode.start(
            {facingMode: this.#getCameraFacingMode()},
            {
                fps: 10,
                qrbox: 250,
            },
            async (decodedText, decodedResult) => {
                console.log("Scanned QR Code:", decodedText);
                state.html5QrCode.stop().then(() => {
                    console.log("Scanner stopped");
                    state.isScanning = false;
                    stopBtn.hidden = true;
                    scanBtn.hidden = false;
                });
                let [selector, netlist] = this.#cleanQRCodeLink(decodedText);
                if (selector === null || netlist === null) {
                    state.isScanning = false;
                    return;
                }
                // QR Code scanned, check for syntax and start if valid
                if (await this.#checkIfQRCodeValidNetlist(netlist)) {
                    this.#prepareCircuitStart(selector, netlist);
                }
            },
            (errorMessage) => {
                // Ignore (no qr code scanned)
            }
        ).then(() => {
            scanBtn.hidden = true;
            stopBtn.hidden = false;
        }).catch((err) => {
            state.isScanning = false;
            console.error("QR Code start failed", err);
            resultContainer.innerText = languageManager.currentLang.toolsPage.errorStartingCamera;
        });
    }

    #cleanQRCodeLink(decodedText) {
        // QR Code contains a link like https://simplipfy.org/#sel=si&net=...
        // We only want the selector and netlist here
        let hash = decodedText.split("#")[1]; // get everything after the #
        const params = new URLSearchParams(hash);
        const sessionId = params.get("id") || null;
        const selector = params.get("sel") || null;
        const compressed = params.get("net") || null;

        if (sessionId) {
            console.log("Found session ID: " + sessionId);
            state.sessionId = sessionId;
            sendEventToDB(`Scanned QR Code with session ID: ${sessionId}`);
        }

        if (selector === null || compressed === null) {
            console.error("QR Code does not contain a selector or netlist");
            setTimeout(() => {showMessage(languageManager.currentLang.toolsPage.selOrNetNull, "error", false, );});
            return [null, null];
        }
        // Decode the netlist from LZString
        const netlist = LZString.decompressFromEncodedURIComponent(compressed);
        return [selector, netlist];
    }

    #isMobileOrTablet() {
        // from https://stackoverflow.com/questions/11381673/detecting-a-mobile-browser
        let check = false;
        (function(a){if(/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino|android|ipad|playbook|silk/i.test(a)||/1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(a.substr(0,4))) check = true;})(navigator.userAgent||navigator.vendor||window.opera);
        return check;
    }

    #getCameraFacingMode() {
        if (this.#isMobileOrTablet()) {
            return "environment"; // back camera
        } else {
            return "user"; // front camera
        }
    }

    async #checkIfQRCodeValidNetlist(netlist) {
        let [isValid, errMsgs, warnMsgs] = await state.apis.pyodide.isValidCircuitString(netlist);
        if (!isValid) {
            console.error("Invalid netlist in QR code");
            console.error(errMsgs);
            console.log(warnMsgs);
            setTimeout(() => {
                showMessage(languageManager.currentLang.toolsPage.invalidQRCode + "<br>" + languageManager.currentLang.alerts.invalidCircuitFile,"info", false);
            });
            return false;
        }
        return true;
    }

    #prepareCircuitStart(selector, netlist) {
        let btnID = "scanned-circuit-start-btn"
        // Show a svg preview of the circuit
        this.#showCircuitPreview(selector, netlist);
        // Remove old start button if it exists and create a new one
        let startBtn = document.getElementById(btnID);
        if (startBtn) {
            startBtn.remove(); // because it maybe links to another circuit
        }
        startBtn = this.createStartBtn(btnID);
        if (state.pyodideReady) {
            this.showStartBtnEnabled(startBtn);
        } else {
            this.showStartBtnProgressBar(startBtn);
        }
        startBtn.addEventListener("click", async () => {
            await this.#scannedQRCodeStartHandler(selector, netlist);
        });
        let stopBtn = document.getElementById("stop-qr-code-btn");
        stopBtn.insertAdjacentElement("afterend", startBtn);
    }

    async #scannedQRCodeStartHandler(selector, netlist) {
        // write fileContent to a default file in pyodide
        let defaultFileName = "scannedNetlist.txt";
        await state.apis.pyodide.writeFile(`/home/pyodide/${defaultFileName}`, netlist);

        let selectorGroup;
        if (selector === kirchhoffQRSelector) {
            selectorGroup = window.definitions.selectorIDs.kirchhoff;
        } else if (selector === simplifierQRSelector) {
            selectorGroup = window.definitions.selectorIDs.simplifier;
        } else {
            console.error("Invalid selector for QR code: " + selector);
            return;
        }

        //todo create CircuitMap object
        let circuitMap = {
            circuitDivID: `scanned-circuit-div`,
            btn: `scanned-circuit-btn`,
            btnOverlay: `scanned-circuit-overlay`,
            circuitFile: defaultFileName,
            sourceDir: "",
            svgFile: "",
            selectorGroup: selectorGroup,
            overViewSvgFile: "",
            voltage: "",
            frequency: ""
        };
        await selectorBuilder.circuitSelectorStartButtonPressed(circuitMap, window.definitions.mode.qr);
    }

    async #showCircuitPreview(selector, netlist) {
        let stopBtn = document.getElementById("stop-qr-code-btn");
        let previewContainer = document.getElementById("qr-svg-preview");
        if (previewContainer) {
            previewContainer.remove();
        }

        previewContainer = document.createElement("div");
        previewContainer.id = "qr-svg-preview";
        let paramMap = createParamMap();

        let [optionsString, rawNetlist] = extractCommentsAndNetlist(netlist);

        let [isValidSyntax, svgData, errMsgs, warnMsgs] = await state.apis.pyodide.forceDrawing(rawNetlist, paramMap, optionsString);
        if (!isValidSyntax) {
            console.error("Invalid netlist syntax in QR code");
            console.error(errMsgs);
            console.warn(warnMsgs);
            return;
        }
        svgData = setSvgColorMode(svgData);
        svgData = adjustForceDrawingLabelsAndWidth(svgData); // e.g. ##.### ## to R1
        previewContainer.innerHTML = svgData;
        previewContainer.style.width = "100%";
        stopBtn.insertAdjacentElement("afterend", previewContainer);
        hideSvgArrows(previewContainer);
    }
}

// *********************************************************************************************************************
// ************************************** Bundle: src\pages\tools\svgGenerator.js **************************************
// *********************************************************************************************************************
class SvgGenerator extends Content {
    constructor() {
        let idLangMap = new Map([
            ["description-label-svg-generator", () => languageManager.currentLang.toolsPage.svgGeneratorText],
            ["svg-gen-help-btn", () => languageManager.currentLang.toolsPage.helpBtn],
        ]);
        super(idLangMap, "svg-accordion-item");
    }

    get html(){
        return `
            <h2 class="accordion-header" id="svg-gen-acc-heading">
                <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#svg-gen-acc-collapse" aria-expanded="false" aria-controls="svg-gen-acc-collapse">
                    ${languageManager.currentLang.toolsPage.svgGeneratorAccHeading}
                </button>
            </h2>
            <div id="svg-gen-acc-collapse" class="accordion-collapse collapse" aria-labelledby="svg-gen-acc-heading" data-bs-parent="#tool-accordion">
                <div class="accordion-body">
                    <button class="btn btn-outline-warning mx-auto my-1" style="color: ${colors.currentHeadingsForeground}; cursor: pointer;" id="svg-gen-help-btn">${languageManager.currentLang.toolsPage.helpBtn}</button>
                    <p id="description-label-svg-generator" style="color: ${colors.currentForeground};">${languageManager.currentLang.toolsPage.svgGeneratorText}</p>
                    <input class="form-control mx-auto" type="file" id="svg-gen-input" accept=".zip"
                    style="width: fit-content; max-width: 350px; color: white; background-color: rgb(33, 37, 41);">
                    <button id="generate-svgs-btn" type="button" class="btn btn-warning circuitStartBtn my-3 disabled">
                        <div class="fill-layer"></div>
                        <div class="progress-stripes"></div>    
                        <span class="button-text">${languageManager.currentLang.toolsPage.generateSvgsBtn}</span>
                    </button>
                    <btn class="btn btn-warning mx-auto" id="download-svgs-btn">${languageManager.currentLang.toolsPage.downloadSvgsBtn}</btn>
                    <a id="download-svg-link" style="display: none;"></a>
                </div>
            </div>
        `
    }

    setup() {
        if (this.isSetUp === true) return;

        let accSvgItem = document.createElement("div");
        accSvgItem.classList.add("accordion-item");
        accSvgItem.id = this.mainID;
        accSvgItem.innerHTML = this.html;
        this.isSetUp = true;

        return accSvgItem;
    }

    updateLang() {
        super.updateLang();
        let svgAccHeading = document.getElementById('svg-gen-acc-heading');
        svgAccHeading.querySelector("button").innerHTML = languageManager.currentLang.toolsPage.svgGeneratorAccHeading;
    }

    updateColor() {
        let descriptionLabel = document.getElementById("description-label-svg-generator");
        if (descriptionLabel) {
            descriptionLabel.style.color = colors.currentForeground;
        }
        let whyNote = document.getElementById("svg-gen-help-btn");
        if (whyNote) {
            whyNote.style.color = colors.currentForeground;
        }
    }

    addEventListeners() {
        const input = document.getElementById("svg-gen-input");
        const genBtn = document.getElementById("generate-svgs-btn");
        const downloadBtn = document.getElementById("download-svgs-btn");
        input.addEventListener("change", (event) => {
            state.selectedSvgsZip = event.target.files[0];
            if (state.pyodideReady) {
                genBtn.classList.remove("disabled");
            }
            this.#hideDownloadButton();
        });
        genBtn.addEventListener("click", async (event) => {
            genBtn.classList.add("disabled");
            await this.#generateSvgsGenHandler(); // also adds downloadBtn event listener
        });
        let helpBtn = document.getElementById("svg-gen-help-btn");
        helpBtn.addEventListener("click", () => {
            setTimeout(() => {
                showMessage(languageManager.currentLang.toolsPage.helpTexts.svgGen, "info", false);
            });
        });
    }

    async #generateSvgsGenHandler() {
        if (state.selectedSvgsZip === null || state.selectedSvgsZip === undefined) {
            setTimeout(() => {
                showMessage(languageManager.currentLang.alerts.noDirSelected, "info");
            });
            return;
        }
        document.getElementById("svg-gen-input").value = "";
        await this.#loadSvgZipIntoPyodide(state.selectedSvgsZip);
        let path = conf.tools.svgGen.paths.dir + "/" + state.selectedSvgsZip.name.replace(".zip", "").replace(" ", "_");

        let startBtn = document.getElementById("generate-svgs-btn");
        await state.apis.pyodide.initSVGGenerator(path); // path to folder
        let files = await state.apis.pyodide.getCircuitFiles(); // get all files in dir (only .txt circuit files, no svgs/json)
        let len = files.length;
        let pgr = 0;
        let pgrPercent = 0;
        for (let file of files) {
            await state.apis.pyodide.generateSvgFile(file); // generate svg for each file
            // update pgr
            pgr += 1;
            pgrPercent = Math.round((pgr / len) * 100);
            startBtn.querySelector("span").innerHTML = `[${pgrPercent}] - ${file}`;
        }

        startBtn.querySelector("span").innerHTML = languageManager.currentLang.toolsPage.generateSvgsBtn;
        this.#showDownloadButton();
        // Add event listener every time so once can be set true (fixes double click issues)
        document.getElementById("download-svgs-btn").addEventListener("click", async () => {
            await this.#zipDownloadHandler();
        }, {once: true});
    }

    #showDownloadButton() {
        const downloadBtn = document.getElementById('download-svgs-btn');

        // Reset state in case it's already visible
        downloadBtn.classList.remove('dropped');
        downloadBtn.classList.remove("disabled");
        void downloadBtn.offsetWidth; // force reflow to restart animation

        downloadBtn.style.display = 'block';
        downloadBtn.classList.add('dropped');
    }

    #hideDownloadButton() {
        const downloadBtn = document.getElementById('download-svgs-btn');
        downloadBtn.classList.remove('dropped');
        setTimeout(() => {
            downloadBtn.style.display = 'none';
        }, 600); // after animation
    }

    async #zipDownloadHandler() {
        let downloadBtn = document.getElementById("download-svgs-btn");
        downloadBtn.classList.add("disabled");
        this.#hideDownloadButton();
        let dirName = state.selectedSvgsZip.name.replace(" ", "_"); // with .zip ending
        let dirPath = conf.tools.svgGen.paths.dir + "/" +  dirName;
        await state.apis.pyodide.zipFiles(dirPath.replace(".zip", ""));
        let data = await state.apis.pyodide.readFile(dirPath, "binary"); // read existing zip file (binary for zip)
        await state.apis.pyodide.deleteFile(dirPath); // remove dir after reading (delete zip just like file)

        let blob = new Blob([data], {type: "application/zip"});

        let internalLink = document.getElementById("download-svg-link"); // not visible to user
        let url = URL.createObjectURL(blob);
        internalLink.href = url;
        internalLink.download = dirName;
        internalLink.click();
        URL.revokeObjectURL(url);
        state.selectedSvgsZip = null;
    }

    async #loadSvgZipIntoPyodide(file) {
        let arrayBuffer;
        let zipDirName;
        let status;

        // Check if dir for user svgs exists
        let dirs_;
        [status, dirs_] = await state.apis.pyodide.readDir(conf.pyodide.paths.workingDir);
        if (!dirs_.includes(conf.tools.svgGen.names.dir)) {
            await state.apis.pyodide.mkdir(conf.tools.svgGen.paths.dir);
        }
        // Check if dir for this circuit.zip name already exists
        zipDirName = file.name.replace(".zip", "").replace(" ", "_");
        let dirs;
        [status, dirs] = await state.apis.pyodide.readDir(conf.tools.svgGen.paths.dir);
        if (dirs.includes(zipDirName)) {
            // Dir exists, delete it
            await state.apis.pyodide.recursiveRmdir(conf.tools.svgGen.paths.dir + zipDirName);
        }
        // Unpack new dir
        arrayBuffer = await file.arrayBuffer();

        // Define storage path for user dirs
        let options = Object.assign({}, {extractDir: conf.tools.svgGen.paths.dir});
        // Load the array buffer into pyodide
        await state.apis.pyodide.unpackArchive(arrayBuffer, ".zip", options);
    }
}

// *********************************************************************************************************************
// **************************************** Bundle: src\pages\tools\toolsPage.js ***************************************
// *********************************************************************************************************************
/**
 * Page that shows some handy tools
 * @extends Page
 */
class ToolsPage extends Page {
    constructor(props) {
        let content = {
            "qrCodeGenerator": new QrCodeGenerator(),
            "qrScanner": new QrScanner(),
            "liveTracker": new LiveTracker(),
            "liveDrawing": new LiveDrawing(),
            "svgGenerator": new SvgGenerator(),
            "customCircuits": new CustomCircuits(),
            "descriptions": new Descriptions(),
            }

        super(content, "tool-page-container", "ToolsPage");
    }

    updateLang() {
        super.updateLang();
    }

    updateColor() {
        //each element that uses colors.currentForeground needs to be manually updated after dark-/ lightmode change
        this.#updateToolPageColors();
        super.updateColor();
    }

    setup() {
        if (this.isSetUp === true) return;
        this.hide();
        // Create accordion for tools
        let toolAccordion = this.#createToolAccordion();

        toolAccordion.appendChild(this.content.qrCodeGenerator.setup());
        toolAccordion.appendChild(this.content.qrScanner.setup());
        toolAccordion.appendChild(this.content.liveTracker.setup());
        toolAccordion.appendChild(this.content.liveDrawing.setup());
        toolAccordion.appendChild(this.content.svgGenerator.setup());
        toolAccordion.appendChild(this.content.customCircuits.setup());
        this.pageDiv.appendChild(toolAccordion);

        this.pageDiv.appendChild(this.content.descriptions.setup());

        super.setup();
    }

    afterPyodideLoaded() {
        this.content.liveDrawing.afterPyodideLoaded();
    }

    #createToolAccordion() {
        let toolAccordion = document.createElement("div");
        toolAccordion.classList.add("accordion", "accordion-flush", "m-5", "mx-auto");
        toolAccordion.id = "tool-accordion";
        toolAccordion.setAttribute("role", "tablist");
        toolAccordion.setAttribute("aria-multiselectable", "true");
        toolAccordion.setAttribute("aria-label", "Tools");
        toolAccordion.style.width = "100%";
        toolAccordion.style.maxWidth = "600px";
        toolAccordion.style.color = colors.currentForeground;
        toolAccordion.style.backgroundColor = colors.currentBsBackground;
        return toolAccordion;
    }

    #updateToolPageColors() {
        let accordion = document.getElementById("tool-accordion");
        let accordionButtons = accordion?.getElementsByClassName("accordion-button");
        if (accordionButtons !== null && accordionButtons !== undefined) {
            for (const accordionButton of accordionButtons) {
                accordionButton.style.color = colors.currentHeadingsForeground;
                accordionButton.style.backgroundColor = colors.currentBsBackground;
            }
        }
        let accordionBodys = accordion?.getElementsByClassName("accordion-body");
        if (accordionBodys !== null && accordionBodys !== undefined) {
            for (const accordionBody of accordionBodys) {
                accordionBody.style.color = colors.currentForeground;
                accordionBody.style.backgroundColor = colors.currentBsBackground;
            }
        }
    }
}


// *********************************************************************************************************************
// ************************************* Bundle: src\pages\select\taskAccordeon.js *************************************
// *********************************************************************************************************************
class TaskAccordeon extends Content{
    /** @type {SelectionSB} */
    selector = null

    constructor() {
        let idLangMap = new Map([

        ])
        super(idLangMap, "selector-accordion");
        this.selector = new SelectionSB()
    }

    get html(){
        return this.selector.html;
    }

    setup() {
        /** @type {HTMLElement} */
        let template = this.html;
        let headers = template.querySelectorAll(".accordion-header");
        for (let /** @type {HTMLElement} */ header of headers){
            let identifier = header.id.slice(header.id.lastIndexOf("-")+1, header.id.length);
            /** @type {HTMLTemplateElement} */
            let counterTemplate = document.createElement("template");
            counterTemplate.innerHTML = `<div id="${identifier}-selector-counter" class="my-auto counter-element"
                 style="background-color: ${colors.currentBsBackground}; color: ${colors.keyGreyedOut};
                  font-size: x-large; min-width: 50px"></div>`

            header.appendChild(counterTemplate.content.firstElementChild);
        }
        return template;
    }

    updateLang() {
        let accordionHeadings = serverFiles.circuitSets;
        this.selector.updateLang(accordionHeadings);
    }

    updateColor() {
        this.selector.updateColor();
        updateOverviewModals();

        let counters = document.getElementById(this.mainID).querySelectorAll(".counter-element");
        for (/** @type {HTMLElement} */let  counter of counters){
            counter.style.backgroundColor = colors.currentBsBackground;
        }
    }

    setupEasterEggs() {
        this.selector.addResHeadingEasterEgg();
        this.selector.addCapHeadingEasterEgg();
        this.selector.addIndHeadingEasterEgg();
    }
}

class SelectionSB extends SelectorBuilder{
    constructor() {
        super("selector-");
    }

    addResHeadingEasterEgg() {
        const resHeading = document.getElementById(`res-${this.prefix}acc-btn`);
        if (!resHeading) return;
        let resCounter = 0;
        let resTimer = null;
        resHeading.addEventListener("click", () => {
            if (resTimer) clearTimeout(resTimer);
            resCounter++;
            if (resCounter >= clickLimit) {
                resCounter = 0;
                ragingThor("./src/resources/eastereggs/resisthor.png");
            } else {
                resTimer = setTimeout(() => {
                    resCounter = 0;
                }, 300); // time between clicks needs to be less than 300ms
            }
        });
    }

    addCapHeadingEasterEgg() {
        const capHeading = document.getElementById(`cap-${this.prefix}acc-btn`);
        if (!capHeading) return;
        let capCounter = 0;
        let capTimer = null;
        capHeading.addEventListener("click", () => {
            if (capTimer) clearTimeout(capTimer);
            capCounter++;
            if (capCounter >= clickLimit) {
                capCounter = 0;
                ragingThor("./src/resources/eastereggs/capacithor.png");
            } else {
                capTimer = setTimeout(() => {
                    capCounter = 0;
                }, 300); // time between clicks needs to be less than 300ms
            }
        });
    }

    addIndHeadingEasterEgg() {
        const indHeading = document.getElementById(`ind-${this.prefix}acc-btn`);
        if (!indHeading) return;
        let indCounter = 0;
        let indTimer = null;
        indHeading.addEventListener("click", () => {
            if (indTimer) clearTimeout(indTimer);
            indCounter++;
            if (indCounter >= clickLimit) {
                indCounter = 0;
                ragingThor("./src/resources/eastereggs/inducthor.png");
            } else {
                indTimer = setTimeout(() => {
                    indCounter = 0;
                }, 300); // time between clicks needs to be less than 300ms
            }
        });
    }

    get html(){
        return this.buildAccordionSelectors(this.id, serverFiles.circuitSets);
    }

    updateSelectorCounters() {
        for (let circuitSet of this.circuitSets) {
            // set number of done circuits/available circuits
            let availableCircuits = circuitSet.circuitMaps.length;
            let identifier = circuitSet.identifier;
            // Search in storage for done circuits
            // Storage will store e.g.: doneCircuits-res = ["00_hetznecker.txt", "01_ohm.txt"]
            let doneCircuits = storageManager.circuitsDone.loadValue(identifier);

            // Check names of done circuits with available circuits
            let doneCount = 0;
            if (identifier === window.definitions.selectorIDs.wheatstone) {
                availableCircuits = state.options.length; // Wheatstone selector has different available circuits
                for (let i = 0; i < state.options.length; i++) {
                    let optionName = "option_" + i;
                    if (doneCircuits.includes(optionName)) {
                        doneCount++;
                    }
                }
            } else {
                for (const circuit of circuitSet.circuitMaps) {
                    if (doneCircuits.includes(circuit.circuitFile)) {
                        doneCount++;
                    }
                }
            }
            // Set counter text
            let counterText = `${doneCount}/${availableCircuits}`;
            let counterElement = document.getElementById(`${identifier}-selector-counter`);
            if (window.definitions.noCounter.includes(identifier)) {
                continue;
            }
            else if (counterElement) {
                counterElement.textContent = counterText;
                counterElement.style.color = doneCount === availableCircuits ? colors.keyYellow : colors.keyGreyedOut;
                if (doneCount === availableCircuits && availableCircuits > 0) {
                    let animationShown = storageManager.animationShown.loadValue(identifier)
                    if (animationShown !== "true") {
                        storageManager.animationShown.setValue(identifier, true);
                        if (pageManager.simplifierPage.style.display === "block") {
                            this.showFinishedSelectorAnimation(identifier);
                        }
                    }
                }
            } else {
                console.warn(`Counter element for ${identifier} not found.`);
            }
        }
    }
}

// *********************************************************************************************************************
// **************************************** Bundle: src\pages\select\tutorial.js ***************************************
// *********************************************************************************************************************
class Tutorial extends Content{
    identifier = window.definitions.selectorIDs.quickstart

    constructor() {
        let idLangMap = new Map([
            ["quick-tutorial-heading", () => languageManager.currentLang.selector.selectorHeadings.quick]
        ])
        super(idLangMap, "selectPage-tutorial");
    }

    get html(){
        return `
        <div id="${this.mainID}">
            <p id="quick-tutorial-heading" class="big-heading" style="color:${colors.currentForeground}">${languageManager.currentLang.selector.selectorHeadings.quick}</p>
            <div class="container-fluid h-50 mb-5 selector-container">${(new TutorialSB().html)}</div>
        </div>
        `;
    }

    setup() {
        /** @type {HTMLTemplateElement} */
        let template = document.createElement("template");
        template.innerHTML = this.html;
        // the tutorial does not need the loading stripes (quick start) can be used immediately
        /** @type {Array<HTMLElement>} */
        let btns = template.content.querySelector(".selector-container").querySelectorAll(".btn")
        for (let btn of btns){
            btn.removeChild(btn.querySelector(".fill-layer"));
            btn.removeChild(btn.querySelector(".progress-stripes"));
        }

        return template.content.firstElementChild;
    }

    updateColor() {
        let heading = document.getElementById("quick-tutorial-heading")
        heading.style.color = colors.currentHeadingsForeground;

        let content = document.getElementById(this.mainID);
        let svgs = content.querySelectorAll("svg");
        for (let svg of svgs) {
            svg.innerHTML = svg.innerHTML.replaceAll(colors.getOldSvgForegroundColor, colors.currentForeground);
        }
        let overlay = content.querySelector(".svg-selector")
        overlay.style.borderColor = colors.currentForeground;
    }
}

class TutorialSB extends SelectorBuilder{
    constructor() {
        super("tutorial-");
    }

    get html() {
        // because only one selector is build here the build function is not called and the circuitSets
        // attribute would be unset
        this.circuitSets = serverFiles.circuitSets;
        return this.createCarousel(window.definitions.selectorIDs.quickstart);
    }
}

// *********************************************************************************************************************
// *************************************** Bundle: src\pages\select\selectPage.js **************************************
// *********************************************************************************************************************
/**
 * On this Page an accordion with tasks is shown. The user selects one and after that a {@link SimplifierPage} is shown.
 * On the SimplifierPage the actual task can be solved.
 * @extends Page
 */
class SelectPage extends Page {
    constructor() {
        let content = {
            tutorial: new Tutorial(),
            accordion: new TaskAccordeon(),
        }
        // <pageName>-page-container (id of div on index.htlm)
        super(content, "select-page-container", "Selector");
    }

    setup() {
        if (!serverFiles.loaded) {
            console.warn("Setup of select page requested before circuits where loaded - cant build selectors without loaded circuits")
            return;
        }
        if (!super.beforeSetup()) return;
        this.pageDiv.appendChild(this.content.tutorial.setup());
        this.pageDiv.appendChild(this.content.accordion.setup());

        super.afterSetup();
    }

    async initialize(){
        if (!super.beforeInit()) return;

        return awaitVal(() => state.circuitsLoaded, async () => {
            // Fill accordion and carousels with svg data
            for (const circuitSet of serverFiles.circuitSets) {
                await selectorBuilder.setupSelector(circuitSet);
            }
            state.selectorsBuild = true;
            state.options = await getWheatstoneValues();
            /** @type {TaskAccordeon} */
            let taskAccordion = this.content.accordion
            taskAccordion.selector.updateSelectorCounters();

            this.setupEasterEggs();
            super.afterInit();
        });
    }

    setupEasterEggs() {
        this.content.accordion.setupEasterEggs()
    }

}


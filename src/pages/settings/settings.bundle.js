// *********************************************************************************************************************
// ************************************ Bundle: src\pages\settings\resetCounters.js ************************************
// *********************************************************************************************************************
class ResetCounters extends Content{
    resetCountersBtn = null

    constructor() {
        let idLangMap = new Map([
            ["reset-Counters-text", () => languageManager.currentLang.settingsPage.resetCountersText],
            ["reset-counters-btn", () => languageManager.currentLang.settingsPage.resetBtn],
        ])
        super(idLangMap, "settings-ResetCounters");
    }

    setup() {
        let div = document.createElement("div");
        div.id = this.mainID
        let resetText = document.createElement("p");
        resetText.id = "reset-Counters-text";
        resetText.innerHTML = languageManager.currentLang.settingsPage.resetCountersText;
        resetText.style.color = colors.currentForeground;
        resetText.classList.add("mx-auto");
        resetText.classList.add("mt-3");
        resetText.style.maxWidth = "400px";
        div.appendChild(resetText);

        // Add a button to reset the cached circuit counters
        this.resetCountersBtn = document.createElement("button");
        let resetCountersBtn = this.resetCountersBtn;
        resetCountersBtn.id = "reset-counters-btn";
        resetCountersBtn.classList.add("btn", "btn-danger", "text-white", "mt-3", "px-5");
        resetCountersBtn.style.color = colors.keyDark;
        resetCountersBtn.innerHTML = languageManager.currentLang.settingsPage.resetBtn;
        div.appendChild(resetCountersBtn);

        return div;
    }

    updateColor() {
        let content = document.getElementById(this.mainID);
        content.style.backgroundColor = colors.currentBsBackground;
    }

    addEventListeners() {
        this.resetCountersBtn.addEventListener("click", () => {
            storageManager.animationShown.reset();
            storageManager.circuitsDone.reset();
            /** @type {SelectionSB} */
            let mainSelector = pageManager.pages.newSelectPage.content.accordion.selector
            mainSelector.updateSelectorCounters()

            setTimeout(() => {
                showMessage(languageManager.currentLang.settingsPage.resetMessage, "info")
            }, 0);
        });
    }
}

// *********************************************************************************************************************
// ************************************ Bundle: src\pages\settings\setLandingPage.js ***********************************
// *********************************************************************************************************************
"newSelectPage"
/**
 * Template how to implement a Content
 * @extends Content
 */
class SetLandingPage extends Content{
    constructor() {
        let idLangMap = new Map([
            ["setLandingPage-lp", () => languageManager.currentLang.settingsPage.landingPage],
            ["setLandingPage-sp", () => languageManager.currentLang.settingsPage.selectPage],
            ["setLandingPage-tp", () => languageManager.currentLang.settingsPage.toolsPage],
            ["setLandingPage-title", () => languageManager.currentLang.settingsPage.setLandingTitle],
            ["setLandingPage-heading", () => languageManager.currentLang.settingsPage.setLandingHeading],
        ])
        super(idLangMap, "SetLandingPageContainer");
    }

    get html(){
        return `
        <div id="${this.mainID}" style="max-width: 450px" class="mx-auto">
            <p id="setLandingPage-heading" class="mt-5" style="font-weight: bold; color: white;">Set Landing Page</p>
            <p id="setLandingPage-title">${languageManager.currentLang.settingsPage.setLandingTitle}</p>
            <div class="form-check d-flex justify-content-left">
              <input id="setLandingPage-lp-input" class="form-check-input mx-2" type="radio" name="flexRadioDefault" id="flexRadioDefault1">
              <label id="setLandingPage-lp" class="form-check-label text-start" for="setLandingPage-lp-input">
                LandingPage
              </label>
            </div>
            <div class="form-check d-flex justify-content-left">
              <input id="setLandingPage-sp-input" class="form-check-input mx-2" type="radio" name="flexRadioDefault" id="flexRadioDefault2" checked>
              <label id="setLandingPage-sp" class="form-check-label text-start" for="setLandingPage-sp-input">
                SelectPage
              </label>
            </div>
            <div class="form-check d-flex justify-content-left">
              <input id="setLandingPage-tp-input" class="form-check-input mx-2" type="radio" name="flexRadioDefault" id="flexRadioDefault2" checked>
              <label id="setLandingPage-tp" class="form-check-label text-start" for="setLandingPage-tp-input">
                ToolsPage
              </label>
            </div>
        </div>
        `;
    }

    setup() {
        let template = document.createElement("template");
        template.innerHTML = this.html.trim();

        return template.content.firstElementChild;
    }

    updateColor() {
        /** @type {HTMLDivElement} */
        let div = document.getElementById(this.mainID)
        let labels = div.getElementsByTagName("label");
        for (let label of labels) {
            label.style.color = colors.currentForeground
        }
    }

    setLandingPage() {
        storageManager.firstPage.save("newLandingPage");
        document.getElementById("setLandingPage-lp-input").check = true
        console.log("Set first page to: newLandingPage")
    }

    setSelectPage() {
        storageManager.firstPage.save("newSelectPage");
        document.getElementById("setLandingPage-sp-input").check = true
        console.log("Set first page to: newSelectPage")
    }

    setToolsPage() {
        storageManager.firstPage.save("newToolPage");
        document.getElementById("setLandingPage-tp-input").check = true
        console.log("Set first page to: newToolPage")
    }

    addEventListeners() {
        document.getElementById("setLandingPage-lp-input").addEventListener("click", () => {
            this.setLandingPage();
        })
        document.getElementById("setLandingPage-sp-input").addEventListener("click", () => {
            this.setSelectPage();
        })
        document.getElementById("setLandingPage-tp-input").addEventListener("click", () => {
            this.setToolsPage();
        })
    }

    selectRadioBtn(){
        let [_, pageName] = storageManager.firstPage.load()
        if (pageName === "newLandingPage") {
            document.getElementById("setLandingPage-lp-input").checked = true
        }
        else if(pageName === "newSelectPage"){
            document.getElementById("setLandingPage-sp-input").checked = true
        }
        else if(pageName === "newToolPage"){
            document.getElementById("setLandingPage-tp-input").checked = true
        }
        else {
            throw Error("Unrecognized page name " + pageName);
        }
    }
}

// *********************************************************************************************************************
// ************************************** Bundle: src\pages\settings\speedMode.js **************************************
// *********************************************************************************************************************
class SpeedMode extends Content{
    simplifierBaseLabel = null;
    simplifierBaseRange = null;
    simplifierAddRange = null;
    simplifierAddLabel = null;
    kirchhoffBaseRange = null;
    kirchhoffBaseLabel = null;
    kirchhoffAddRange = null;
    kirchhoffAddLabel = null;

    constructor() {
        let idLangMap = new Map([
            ["speed-mode-settings-title", () => languageManager.currentLang.settingsPage.speedModeSettingsTitle],
            ["simplifier-base-label", () => languageManager.currentLang.settingsPage.simplifierBaseTimeLabel + ` (${state.simplifierBaseTime.inSeconds()}s)`],
            ["simplifier-add-label", () => languageManager.currentLang.settingsPage.simplifierAddTimeLabel + ` (${state.simplifierAddTime.inSeconds()}s)`],
            ["kirchhoff-base-label", () => languageManager.currentLang.settingsPage.kirchhoffBaseTimeLabel + ` (${state.kirchhoffBaseTime.inSeconds()}s)`],
            ["kirchhoff-add-label", () => languageManager.currentLang.settingsPage.kirchhoffAddTimeLabel + ` (${state.kirchhoffAddTime.inSeconds()}s)`],
        ])
        super(idLangMap, "settings-page-speedMode");
    }

    setup() {
        //check for save values
        storageManager.gameModeStorage.load()

        // Add for ranges for the speed mode
        let stepSize = state.timeSliderStepSize;
        let simplBaseTime = new SliderValues(state.simplifierBaseTime.ms(), 3e3, 20e3, stepSize.ms());
        let simplAddTime = new SliderValues(state.simplifierAddTime.ms(), 0, 5e3, stepSize.ms());
        let kirchhoffBaseTime = new SliderValues(state.kirchhoffBaseTime.ms(), 3e3, 20e3, stepSize.ms());
        let kirchhoffAddTime = new SliderValues(state.kirchhoffAddTime.ms(), 0, 5e3, stepSize.ms());

        let div = document.createElement("div");
        div.id = this.mainID;
        let speedModeTitle = document.createElement("p");
        speedModeTitle.id = "speed-mode-settings-title";
        speedModeTitle.classList.add("mt-5");
        speedModeTitle.style.fontWeight = "bold";
        speedModeTitle.textContent = languageManager.currentLang.settingsPage.speedModeSettingsTitle;
        speedModeTitle.style.color = colors.currentForeground;
        div.appendChild(speedModeTitle);

        // ========================= Range 1 - Simplifier Base time ========================
        [this.simplifierBaseLabel, this.simplifierBaseRange] = this.#makeRangeWithLabel(
            "simplifier-base", simplBaseTime
        );

        div.appendChild(this.simplifierBaseLabel);
        div.appendChild(this.simplifierBaseRange);

        // ========================= Range 2 - Simplifier Add time ========================
        [this.simplifierAddLabel, this.simplifierAddRange] = this.#makeRangeWithLabel(
            "simplifier-add", simplAddTime
        );

        div.appendChild(this.simplifierAddLabel);
        div.appendChild(this.simplifierAddRange);

        // ========================= Range 3 - Kirchhoff Base time ========================
        [this.kirchhoffBaseLabel, this.kirchhoffBaseRange] = this.#makeRangeWithLabel(
            "kirchhoff-base", kirchhoffBaseTime
        );

        div.appendChild(this.kirchhoffBaseLabel);
        div.appendChild(this.kirchhoffBaseRange);

        // ========================= Range 3 - Kirchhoff Base time ========================
        [this.kirchhoffAddLabel, this.kirchhoffAddRange] = this.#makeRangeWithLabel(
            "kirchhoff-add", kirchhoffAddTime
        )

        div.appendChild(this.kirchhoffAddLabel);
        div.appendChild(this.kirchhoffAddRange);

        return div
    }

    updateColor() {
        let content = document.getElementById(this.mainID);
        content.style.backgroundColor = colors.currentBsBackground;
    }

    addEventListeners() {
        // Update the value when the range is changed
        this.simplifierBaseRange.addEventListener("input", () => {
            state.simplifierBaseTime = new TimeVal(parseFloat(this.simplifierBaseRange.value));
            this.simplifierBaseLabel.innerHTML = languageManager.currentLang.settingsPage.simplifierBaseTimeLabel + ` (${state.simplifierBaseTime.inSeconds()}s)`;
            storageManager.gameModeStorage.save();
        });

        // Update the value when the range is changed
        this.simplifierAddRange.addEventListener("input", () => {
            state.simplifierAddTime = new TimeVal(parseFloat(this.simplifierAddRange.value));
            this.simplifierAddLabel.innerHTML = languageManager.currentLang.settingsPage.simplifierAddTimeLabel + ` (${state.simplifierAddTime.inSeconds()}s)`;
            storageManager.gameModeStorage.save();
        });

        // Update the value when the range is changed
        this.kirchhoffBaseRange.addEventListener("input", () => {
            state.kirchhoffBaseTime = new TimeVal(parseFloat(this.kirchhoffBaseRange.value));
            this.kirchhoffBaseLabel.innerHTML = languageManager.currentLang.settingsPage.kirchhoffBaseTimeLabel + ` (${state.kirchhoffBaseTime.inSeconds()}s)`;
            storageManager.gameModeStorage.save();
        });

        // Update the value when the range is changed
        this.kirchhoffAddRange.addEventListener("input", () => {
            state.kirchhoffAddTime = new TimeVal(parseFloat(this.kirchhoffAddRange.value));
            this.kirchhoffAddLabel.innerHTML = languageManager.currentLang.settingsPage.kirchhoffAddTimeLabel + ` (${state.kirchhoffAddTime.inSeconds()}s)`;
            storageManager.gameModeStorage.save();
        });
    }

    /**
     * [bar description]
     * @param {string} id is concatenated with -range for range and -label for label
     * @param  {SliderValues} value object with times to set range to in ms, integer
     * @return {Array<HTMLParagraphElement | HTMLInputElement>} Array has fixed length of two, first element is label<HTMLParagraphElement>, second is range<HTMLInputElement>
     */
    #makeRangeWithLabel(id, value){
        let simplifierBaseRange = document.createElement("input");
        simplifierBaseRange.type = "range";
        simplifierBaseRange.classList.add("form-range", "mx-auto");
        simplifierBaseRange.id = id + "-range";
        simplifierBaseRange.min = value.minVal.ms().toString();
        simplifierBaseRange.max = value.maxVal.ms().toString();
        simplifierBaseRange.step = value.stepSize.ms().toString();
        simplifierBaseRange.value = (value.value.ms()).toString();
        simplifierBaseRange.style.width = "90%";
        simplifierBaseRange.style.maxWidth = "450px";

        let simplifierBaseLabel = document.createElement("p");
        simplifierBaseLabel.id =  id + "-label";
        simplifierBaseLabel.style.color = colors.currentForeground;

        let labelText = languageManager.currentLang.settingsPage.simplifierBaseTimeLabel + ` (${value.value.inSeconds()}s)`;
        simplifierBaseLabel.innerHTML = labelText;

        return [simplifierBaseLabel, simplifierBaseRange]
    }

}

// *********************************************************************************************************************
// ************************************* Bundle: src\pages\settings\trackIdReset.js ************************************
// *********************************************************************************************************************
class TrackIdReset extends Content{
    resetCountersBtn = null

    constructor() {
        let idLangMap = new Map([
            ["reset-trackIDs-text", () => languageManager.currentLang.settingsPage.resetTrackIDsText],
            ["reset-trackIDs-btn", () => languageManager.currentLang.settingsPage.resetBtn]
        ])
        super(idLangMap, "settings-page-reset-track-id");
    }

    setup() {
        let div = document.createElement("div");
        div.id = this.mainID;
        let resetText = document.createElement("p");
        resetText.id = "reset-trackIDs-text";
        resetText.innerHTML = languageManager.currentLang.settingsPage.resetTrackIDsText;
        resetText.style.color = colors.currentForeground;
        resetText.classList.add("mx-auto");
        resetText.classList.add("mt-3");
        resetText.style.maxWidth = "400px";
        div.appendChild(resetText);

        // Add a button to reset the cached circuit counters
        this.resetCountersBtn = document.createElement("button");
        const resetCountersBtn = this.resetCountersBtn
        resetCountersBtn.id = "reset-trackIDs-btn";
        resetCountersBtn.classList.add("btn", "btn-danger", "text-white", "mt-3", "px-5");
        resetCountersBtn.style.color = colors.keyDark;
        resetCountersBtn.innerHTML = languageManager.currentLang.settingsPage.resetBtn;
        div.appendChild(resetCountersBtn);

        return div
    }

    updateColor() {
        let content = document.getElementById(this.mainID);
        content.style.backgroundColor = colors.currentBsBackground;
    }

    addEventListeners() {
        this.resetCountersBtn.addEventListener("click", () => {
            storageManager.trackingIDs.reset();
            setTimeout(() => {
                showMessage(languageManager.currentLang.settingsPage.resetMessage, "info")
            }, 0);
        });
    }
}

// *********************************************************************************************************************
// ************************************* Bundle: src\pages\settings\settingsPage.js ************************************
// *********************************************************************************************************************
/**
 * Page that shows some settings
 * @extends Page
 */
class SettingsPage extends Page{
    constructor() {
        let content = {
            resetCounters: new ResetCounters(),
            resetTrackingIds: new TrackIdReset(),
            speedMode: new SpeedMode(),
            setLandingPage: new SetLandingPage(),
        }
        super(content, "settings-page-container", "SettingsPage");
    }

    setup() {
        if (!super.beforeSetup()) return;
        let container = document.getElementById(this.id)
        container.appendChild(this.content.resetCounters.setup());
        container.appendChild(pageManager.getPageDivider("-resetCounter-resetTrackingIds"));
        container.appendChild(this.content.resetTrackingIds.setup());
        container.appendChild(pageManager.getPageDivider("-resetTrackingIds-speedMode"));
        container.appendChild(this.content.speedMode.setup());
        container.appendChild(pageManager.getPageDivider("-speedMode-setLandingPage"));
        container.appendChild(this.content.setLandingPage.setup());

        super.afterSetup();
    }

    initialize() {
        if (!super.beforeInit()) return awaitVal(() => this.isInitialized, () => {}); //this could create an endless wait if a class is not setup and the init is not called again

        /** @type {SetLandingPage} */
        let setLandingPage = this.content.setLandingPage;
        setLandingPage.selectRadioBtn()

        super.afterInit();
    }

    updateColor() {
        super.updateColor();

        let settingsPage = this.pageDiv;
        let paragraphs = settingsPage.getElementsByTagName("p");
        for (const paragraph of paragraphs) {
            paragraph.style.color = colors.currentForeground;
        }

        let dividers = settingsPage.querySelectorAll(".pageDivider");
        for (let divider of dividers) {
            divider.style.color = colors.currentForeground;
        }
    }
}


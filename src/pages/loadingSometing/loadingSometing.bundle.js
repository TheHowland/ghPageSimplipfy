// *********************************************************************************************************************
// ********************************** Bundle: src\pages\loadingSometing\progressBar.js *********************************
// *********************************************************************************************************************
class ProgressBar extends Content {
    constructor() {
        let idLangMap = new Map([

        ])
        super(idLangMap, "pgr-bar-container");
    }

    get html(){
        return `
        <div id=${this.mainID} class="container-fluid">
            <div class="progress my-4">
                <div id="pgr-bar" class="progress-bar progress-bar-striped progress-bar-animated bg-warning"
                     role="progressbar"
                     style="width: 0" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
                </div>
            </div>
            <div id="progress-bar-note" class="justify-content-center"></div>
        </div>
        `;
    }

    setup() {
        let template = document.createElement("template");
        template.innerHTML = this.html.trim();

        return template.content.firstElementChild;
    }
}

// *********************************************************************************************************************
// ************************************ Bundle: src\pages\loadingSometing\spinner.js ***********************************
// *********************************************************************************************************************
class Spinner extends Content {
    constructor() {
        let idLangMap = new Map([
            ["loading-page-spinner-text", () => languageManager.currentLang.loadingPage.label]
        ])
        super(idLangMap, "loading-page-spinner");
    }

    get html(){
        return `
        <div id="${this.mainID}" class="mt-2">
            <div class="spinner-border text-warning" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <p id="loading-page-spinner-text" style="color: ${colors.currentForeground}">${languageManager.currentLang.loadingPage.label}</p>
        </div>
        `;
    }

    setup() {
        let template = document.createElement("template");
        template.innerHTML = this.html.trim();

        return template.content.firstElementChild;
    }
}


// *********************************************************************************************************************
// ***************************** Bundle: src\pages\loadingSometing\loadingSomethingPage.js *****************************
// *********************************************************************************************************************
/**
 * Page used by {@link PageManager} if the requested page has to initialize itself before it can be shown.
 * @extends Page
 */
class LoadingSomethingPage extends Page{
    constructor() {
        let content = {
            pgrBar: new ProgressBar(),
            spinner: new Spinner(),
        }
        super(content, "loading-page-container");
    }

    setup() {
        if (!super.beforeSetup()) return;

        this.pageDiv.appendChild(this.content.spinner.setup())

        super.afterSetup();
    }

    show() {
        let page = document.getElementById(this.id);
        page.classList.add("slide-in-right");
        page.style.display = "block";
        return Promise.resolve(true)
    }
}


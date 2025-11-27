// *********************************************************************************************************************
// ************************************** Bundle: src\pages\landing\explanation.js *************************************
// *********************************************************************************************************************
class Explanation extends Content{
    constructor() {
        let idLangMap = new Map([
            ["landing-page-explanation1", () => languageManager.currentLang.landingPage.landingPageExplanation1]
        ])
        super(idLangMap, "landingPage-explanations");
    }

    get html(){
        return `
        <div id="${this.mainID}" class="container-fluid pt-5 pb-4" style="background-color: white">
            <p id="landing-page-explanation1" class="my-0 px-5 mx-auto" style="max-width: 750px"></p>
            <div id="landing-image-wrapper" style="position: relative; display: inline-block;">
                <img id="landing-page-image" src="src/resources/landingpage/Bild26.png" class="img-fluid pt-3" alt="overview">
            </div>
        </div>`;
    }

    setup() {
        let template = document.createElement("template");
        template.innerHTML = this.html.trim();

        return template.content.firstElementChild;
    }
}

// *********************************************************************************************************************
// ************************************** Bundle: src\pages\landing\keyFeatures.js *************************************
// *********************************************************************************************************************
class KeyFeatures extends Content{
    constructor() {
        let idLangMap = new Map([
            ["key-feature1heading", () => languageManager.currentLang.landingPage.keyFeature1heading],
            ["key-feature1", () => languageManager.currentLang.landingPage.keyFeature1],
            ["key-feature2heading", () => languageManager.currentLang.landingPage.keyFeature2heading],
            ["key-feature2", () => languageManager.currentLang.landingPage.keyFeature2],
            ["key-feature3heading", () => languageManager.currentLang.landingPage.keyFeature3heading],
            ["key-feature3", () => languageManager.currentLang.landingPage.keyFeature3],
        ])
        super(idLangMap, "landingPage-keyFeatures");
    }

    get html(){
        return `
        <div id="${this.mainID}" class="container-fluid p-0">
            <div class="container-fluid py-5 feature-container" id="feature-container1">
                <p class="feature-heading" id="key-feature1heading">${languageManager.currentLang.landingPage.keyFeature1heading}</p>
                <p class="feature-body px-5" id="key-feature1">${languageManager.currentLang.landingPage.keyFeature1}</p>
            </div>
            <div class="container-fluid py-5 feature-container" id="feature-container2">
                <p class="feature-heading" id="key-feature2heading">${languageManager.currentLang.landingPage.keyFeature2heading}</p>
                <p class="feature-body px-5" id="key-feature2">${languageManager.currentLang.landingPage.keyFeature2}</p>
            </div>
            <div class="container-fluid py-5 feature-container" id="feature-container3">
                <p class="feature-heading" id="key-feature3heading">${languageManager.currentLang.landingPage.keyFeature3heading}</p>
                <p class="feature-body px-5" id="key-feature3">${languageManager.currentLang.landingPage.keyFeature3}</p>
            </div>
        </div>`;
    }

    setup() {
        let template = document.createElement("template");
        template.innerHTML = this.html.trim();

        return template.content.firstElementChild;
    }
}

// *********************************************************************************************************************
// ************************************** Bundle: src\pages\landing\mainWelcome.js *************************************
// *********************************************************************************************************************
class MainWelcome extends Content{
    template = null

    constructor() {
        let idLangMap = new Map([
            ["landing-page-greeting", () => languageManager.currentLang.landingPage.landingPageGreeting]
        ])
        super(idLangMap, "landing-page-welcome-image");
    }

    get html(){
        return `
        <div class="container-fluid bg-warning pb-2 mb-0" id="${this.mainID}">
        <!--img loading="eager" style="height: 300px" class="pt-2" src="src/resources/landingpage/Bild26.png" alt="smartphone-and-tablet-example"-->
        <!-- Welcome page carousel, data-bs-interval is used to set cycle time when images switch-->
        <div id="myCarousel" class="carousel slide pt-2 carousel-fade" data-bs-ride="carousel" data-bs-interval="3000" data-bs-pause="false">
            <div class="carousel-inner" id="landing-page-carousel">
                <div class="carousel-item active">
                    <!-- loading set to eager to have image displayed before carousel is displayed -->
                    
                </div>
            </div>
        </div>
        <div id="trigger"></div>
        <p class="pt-2" id="heading-logo">simpliPFy</p>
        <p id="landing-page-greeting" class="pb-2 px-5">${languageManager.currentLang.landingPage.landingPageGreeting}</p>
    </div>`
    }

    setup() {
        this.template = document.createElement('template');
        this.template.innerHTML = this.html.trim();

        // Left - right animation for feature containers
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    for (let feature of document.querySelectorAll(".feature-container")) {
                        feature.classList.add("visible");
                    }
                }
            });
        }, { threshold: 1});
        const trigger = this.template.content.querySelector("#trigger");
        observer.observe(trigger);

        return this.template.content.firstElementChild;
    }

    async initialize() {
        const img = new Image();
        img.src = "src/resources/landingpage/Bild2.png";
        img.alt = "smartphone with calculations";

        // Wait until the image is fully loaded
        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
        });

        let content = document.getElementById(this.mainID);
        content.querySelector(".carousel-item.active").appendChild(img);

        this.#addImagesToCarousel();
    }

    async #addImagesToCarousel() {
        // Default "Bild2" already loaded in index.html, this is only additionally
        let carousel = document.getElementById(this.mainID).querySelector("#landing-page-carousel")
        let images = [
            "src/resources/landingpage/Bild3.png",
            "src/resources/landingpage/Bild4.png",
            "src/resources/landingpage/Bild7.png",
            "src/resources/landingpage/Bild8.png",
            "src/resources/landingpage/Bild9.png",
            "src/resources/landingpage/Bild12.png",
            "src/resources/landingpage/Bild14.png",
            "src/resources/landingpage/Bild16.png"
        ]

        for (let imageSrc of images) {
            let img = `<img src="${imageSrc}" alt="Example Image">`;
            let item = document.createElement("div");
            item.classList.add("carousel-item");
            item.innerHTML = img;
            carousel.appendChild(item);
        }
    }
}

// *********************************************************************************************************************
// *********************************** Bundle: src\pages\landing\skipLandingModal.js ***********************************
// *********************************************************************************************************************
/**
 * Template how to implement a Modal
 * @extends Modal
 */
class SkipLandingModal extends Modal{
    constructor()
    {
        let idLangMap = new Map([
            ["skipLandingModal-title", () => languageManager.currentLang.landingPage.modalTitle],
            ["skipLandingModal-body", () => languageManager.currentLang.landingPage.modalBody],
            ["skipLandingModal-okBtn", () => languageManager.currentLang.landingPage.modalOk],
            ["skipLandingModal-closeBtn", () => languageManager.currentLang.landingPage.modalAbort],
            ["skipLandingModal-remindBtn", () => languageManager.currentLang.landingPage.modalRemindMeLater],
        ])
        super(idLangMap, "skipLandingModal");
    }

    get html()
    {
        return `
        <div id="skipLandingModal" class="modal modal-sm fade" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
          <div class="modal-dialog" role="document">
            <div class="modal-content">
              <div class="modal-header">
                <h5 id="${this.mainID}-title" class="modal-title">Modal title</h5>
              </div>
              <div id="${this.mainID}-body" class="modal-body">
                <p>${languageManager.currentLang.landingPage.modalBody}</p>
              </div>
              <div class="modal-footer">
                <button id="${this.mainID}-okBtn" type="button" class="btn btn-primary" data-bs-dismiss="modal">Ok</button>
                <button id="${this.mainID}-closeBtn" type="button" class="btn btn-secondary" data-bs-dismiss="modal" data-dismiss="modal">Abort</button>
                <button id="${this.mainID}-remindBtn" type="button" class="btn btn-secondary" data-bs-dismiss="modal" data-dismiss="modal">Remind me again</button>
              </div>
            </div>
          </div>
        </div>
        `;
    }

    setup()
    {
        let template = document.createElement("template");
        template.innerHTML = this.html.trim();

        document.body.appendChild(template.content.firstElementChild)
        // a fragment can be added via document.appendChild() without error and does not add anything to the dom to keep
        // the implementation of setup consistent
        return new DocumentFragment()
    }

    addEventListeners()
    {
        document.getElementById(this.mainID + "-okBtn").addEventListener("click", () => {
            pageManager.pages.newSettingsPage.content.setLandingPage.setSelectPage()
        })
        document.getElementById(this.mainID + "-remindBtn").addEventListener("click", () => {
            storageManager.landingPageVisits.save(-3, true)
        })

    }
}

// *********************************************************************************************************************
// ************************************** Bundle: src\pages\landing\startButton.js *************************************
// *********************************************************************************************************************
class StartButton extends Content{
    constructor() {
        let idLangMap = new Map([
            ["start-button", () => languageManager.currentLang.landingPage.startBtn]
        ])
        super(idLangMap, "start-container");
    }

    get html(){
        return `
        <div class="container-fluid py-5" id="${this.mainID}">
            <button class="btn my-4 px-5" id="start-button">START</button>
        </div>`;
    }

    setup() {
        let template = document.createElement("template");
        template.innerHTML = this.html.trim();

        return template.content.firstElementChild;
    }

    addEventListeners() {
        const landingStartButton = document.getElementById("start-button");
        landingStartButton.addEventListener("click", async () => {
            await this.startBtnClicked();
        })
    }

    afterPyodideLoaded() {
        let startBtns = document.getElementsByClassName("circuitStartBtn");
        for (let btn of startBtns) {
            btn.style.backgroundColor = colors.keyYellow;
            let fillLayer = btn.querySelector(".fill-layer");
            if (fillLayer) {
                fillLayer.remove();
            }
            let stripeOverlay = btn.querySelector(".progress-stripes");
            if (stripeOverlay) {
                stripeOverlay.remove();
            }
            // For upload button and scanned start btn
            if (btn.classList.contains("disabled")) {
                btn.classList.remove("disabled");
            }
        }
    }

    async startBtnClicked(){
        try {
            pageManager.changePage(pageManager.pages.newSelectPage);

        } catch (error) {
            console.trace(error)
            console.error(error)
            pageManager.onError();
            setTimeout(() => {
                showMessage(error, "error", false);
            });
        }
    }

}

// *********************************************************************************************************************
// ************************************** Bundle: src\pages\landing\landingPage.js *************************************
// *********************************************************************************************************************
/**
 * First Page shown when simplipfy.org is visited
 * @extends Page
 */
class LandingPage extends Page{
    constructor() {
        let content = {
            mainWelcome: new MainWelcome(),
            startButton: new StartButton(),
            keyFeatures: new KeyFeatures(),
            explanation: new Explanation(),
            skipLandingModal: new SkipLandingModal()
        }
        // <pageName>-page-container (id of div on index.htlm)
        super(content, "landing-page-container", "LandingPage");
    }

    async initialize() {
        if (!super.beforeInit()) return;
        await this.content.mainWelcome.initialize();
        super.afterInit();
    }

    setup() {
        if (!super.beforeSetup()) return;
        let landingPage = this.pageDiv
        landingPage.appendChild(this.content.mainWelcome.setup());
        landingPage.appendChild(this.content.startButton.setup());
        landingPage.appendChild(this.content.keyFeatures.setup());
        landingPage.appendChild(this.content.explanation.setup());
        landingPage.appendChild(this.content.skipLandingModal.setup());

        this.#enableStartBtnAndSimplifierLink();

        super.afterSetup();
    }

    show(){
        super.show();
        // todo this might be the reason the container is visible
        resetLandingPageContainers();
        pageManager.pages.newNavigation.enableSettings();
        for (let feature of document.querySelectorAll(".feature-container")) {
            feature.classList.remove("visible");
        }
        document.title = "simpliPFy";
        pushPageViewMatomo();
        scrollBodyToTop();
        this.pageDiv.classList.remove("slide-out-left");
        this.pageDiv.classList.remove("slide-in-right");
    }

    afterPyodideLoaded() {
        super.afterPyodideLoaded();
        this.content.startButton.afterPyodideLoaded();
    }

    #enableStartBtnAndSimplifierLink() {
        document.getElementById("nav-select").classList.remove("disabled");
        document.getElementById("start-button").classList.remove("disabled");
        document.getElementById("start-button").style.animation = "pulse 2s infinite";
    }

    setupEasterEggs() {
        setupMascotEasterEgg();
        setupMemeViewer();
    }

}


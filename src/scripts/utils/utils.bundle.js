// *********************************************************************************************************************
// ************************************* Bundle: src\scripts\utils\circuitMapper.js ************************************
// *********************************************************************************************************************
class CircuitMapper {
    async checkCircuitStructure(dirs) {
        // Check if directories only include allowed names
        dirs = dirs.filter((file) => file !== "." && file !== ".." && file !== "readme.md");
        // Quickstart and wheatstone is not allowed for user circuits (TODO Usercircuits)
        let allowedNames = Object.fromEntries(Object.entries(window.definitions.allowedDirNames)
            .filter(([key]) => key !== "quickstart")
            .filter(([key]) => key !== "wheatstone"));
        for (let dir of dirs) {
            if (!Object.values(allowedNames).includes(dir)) {
                setTimeout(() => {
                    showMessage(languageManager.currentLang.alerts.mappingCircuitsError + languageManager.currentLang.alerts.unknownDir + dir, "info", false);
                });
                console.error("Unknown directory: " + dir);
                return -1;
            }
        }
        // Check if dirs only include .txt files
        for (let dir of dirs) {
            let files = this.files[dir];
            for (let file of files) {
                if (!(file.endsWith(".txt") || file.endsWith(".json") || file.endsWith(".svg"))) {
                    setTimeout(() => {
                        showMessage(languageManager.currentLang.alerts.mappingCircuitsError + languageManager.currentLang.alerts.unknownFileType + dir + "/" + file, "info", false);
                    });
                    console.error("Unknown file: " + file);
                    return -1;
                }
            }
        }
        // Check validity of files
        let zipName = state.selectedZipDirName;
        for (let dir of dirs) {
            let files = this.files[dir];
            for (let file of files) {
                let [isValid, errorMsgs, warnMsgs] = await state.apis.pyodide.isValidCircuitFile(file, conf.tools.customCircuits.paths.dir + "/" + zipName + "/" + dir);
                if (!isValid) {
                    setTimeout(() => {
                        showMessage(languageManager.currentLang.alerts.errorInFile + "<br>" +
                            languageManager.currentLang.alerts.invalidCircuitFile + dir + "/" + file + "<br>" +
                            errorMsgs, "info", false);
                    });
                    console.error("Invalid circuit file: " + file);
                    return -1;
                }
            }
        }

        return 0;
    }
}

// *********************************************************************************************************************
// ************************************ Bundle: src\scripts\utils\configurations.js ************************************
// *********************************************************************************************************************
class Configurations {
    domain = {subdomain: "", secondLevelDomain: ""}
    //this could be a class that returns <path>+/<name> for path and <name> for name but for simplicity’s sake it is not
    //path does include the name
    pyodide = {
        paths : {workingDir: "", circuits: "", simplipfyAPI: "", solutions: ""},
        names : {circuits: "", simplipfyAPI: "", solutions: ""}
    }
    server = {
        paths : {workingDir: "", circuits: "", simplipfyAPI: "", packages: ""},
        names : {circuits: "", simplipfyAPI: "", packages: ""},
    }
    tools = {
        customCircuits: {
            paths: {dir: ""},
            names: {dir: ""}
        },
        svgGen: {
            paths: {dir: ""},
            names: {dir: ""}
        },
        svgScan: {
            paths: {dir: ""},
            names: {dir: "", file: ""}
        },
    }
    page = {
        // time in ms before a page load is aborted
        values: {/** @type {int} */timeout: 20e3}
    }

    constructor() {
        if (!Configurations.instance) {
            hashObject ??= new HashObject();
            Configurations.instance = this;
        }

        return Configurations.instance
    }

    static async getInstance(){
        return new Configurations();
    }

    async initialize(){
        this.domain.subdomain = window.location.hostname.split('.').slice(0, -2).join('.');
        this.domain.secondLevelDomain = window.location.hostname.replace("\.(io|org)","").split(".")[1] || "";

        let srcRootPath = window.location.pathname;
        if (srcRootPath !== null && srcRootPath.endsWith("index.html")) {
            srcRootPath = srcRootPath.replace("index.html", "");
            if (!srcRootPath.endsWith("/")) {
                srcRootPath += "/";
            }
        }
        this.server.paths.workingDir = srcRootPath;

        let conf = await this.loadConf();

        let circuitsServerName = conf["server.names.circuits"]
        if (!circuitsServerName.endsWith(".zip")) {
            circuitsServerName = circuitsServerName + ".zip";
        }
        this.server.names.circuits = circuitsServerName;

        this.server.paths.circuits = this.server.names.circuits;
        this.server.names.simplipfyAPI = conf["server.names.simplipfyAPI"];
        this.server.paths.simplipfyAPI = this.gitHubProject + this.server.names.simplipfyAPI;
        this.server.names.packages = conf["server.names.packages"];
        this.server.paths.packages = this.server.names.packages + "/";

        this.pyodide.paths.workingDir = conf["pyodide.paths.workingDir"];
        let basePath = this.pyodide.paths.workingDir + "/";

        if(hashObject.hasCustomCircuits){
            this.#updateForCustomCircuits();
        }

        this.pyodide.names.circuits = this.server.names.circuits.replace(".zip", "");
        this.pyodide.paths.circuits = basePath + this.pyodide.names.circuits;
        this.pyodide.names.solutions = conf["pyodide.names.solutions"];
        this.pyodide.paths.solutions = basePath + this.pyodide.names.solutions;
        this.pyodide.names.simplipfyAPI = this.server.names.simplipfyAPI;
        this.pyodide.paths.simplipfyAPI = basePath + this.pyodide.names.simplipfyAPI;

        // Where uploaded user zip dirs are stored
        this.tools.svgGen.names.dir = conf["tools.svgGen.names.dir"];
        this.tools.svgGen.paths.dir = basePath + this.tools.svgGen.names.dir;
        this.tools.customCircuits.names.dir = conf["tools.customCircuits.names.dir"];
        this.tools.customCircuits.paths.dir = basePath + this.tools.customCircuits.names.dir;
        this.tools.svgScan.names.dir = conf["tools.svgScan.paths.dir"]
        this.tools.svgScan.paths.dir = basePath + this.tools.svgScan.names.dir;
        this.tools.svgScan.names.file = conf["tools.svgScan.names.file"];

        this.page.values.timeout = Number.parseInt(conf["page.values.timeout"]);
    }

    async loadConf() {
        let test = await fetch(this.server.paths.workingDir + "src/conf/conf.json");
        return await test.json();
    }

    get isGitHubPage(){
        return this.domain.secondLevelDomain === "github";
    }

    get gitHubUser() {
        return this.domain.subdomain;
    }

    get gitHubProject() {
        return this.server.paths.workingDir;
    }

    #updateForCustomCircuits(){
        let sourceCircuitPath, pyodideCircuitPath
        // try to solve this with a server rewrite rule
        //the folders lay in the base directiory but the acces would be
        let fileName = hashObject.customCircuits.file;
        if (fileName.endsWith(".zip")) {
            fileName.replace(".zip", "");
        }

        let custCirFolderName = "CustomCircuits/" + hashObject.customCircuits.user + "/";
        this.server.names.circuits = fileName + ".zip";

        if (window.location.host === "localhost"){
            this.server.paths.circuits = this.gitHubProject + custCirFolderName + this.server.names.circuits;
        }
        else{
            // store custom circuit files one folder above simplipfy on server to make them version independent
            this.server.paths.circuits = "../"+ custCirFolderName + this.server.names.circuits;
        }
    }
}

// *********************************************************************************************************************
// ************************************** Bundle: src\scripts\utils\containers.js **************************************
// *********************************************************************************************************************
class Containers {
    /** @returns {HTMLDivElement} */
    static get Circuit(){
        const circuitContainer = document.createElement('div');
        circuitContainer.classList.add("circuit-container", "row", "justify-content-center", "my-2");
        return circuitContainer;
    }

    static SVG(){

    }

    /**
     * creates the container that is used to store the selected elements in a circuit and holds the check and reset
     * buttons. It is displayed underneath the last simplifier step on a simplifier page.
     * @returns {HTMLDivElement} */
    static get NextElements(){
        /** @type {HTMLDivElement} */
        const nextElementsContainer = document.createElement('div');
        nextElementsContainer.className = 'next-elements-container';
        nextElementsContainer.id = "nextElementsContainer";
        nextElementsContainer.classList.add("text-center", "py-1", "mb-3");
        nextElementsContainer.style.color = colors.currentForeground;

        nextElementsContainer.innerHTML =
        `
        <h3>${languageManager.currentLang.simplifier.nextElementsHeading}</h3>
        <ul class="px-0" id="next-elements-list"></ul>
        <button class="btn btn-secondary mx-1 ${state.pictureCounter === 1 ? "disabled" : ""}" id="reset-btn">reset</button>
        <button class="btn btn-primary mx-1 ${state.lives === 0 ? "disabled" : ""}" id="check-btn">check</button>
        `;

        return nextElementsContainer;
    }

    /** @returns {HTMLDivElement} */
    static get SimplifierFinish(){
        /** @type {HTMLDivElement} */
        let msg;
        let sourceInfo;
        let sfx = languageManager.currentLang.simplifier.totalSuffix;
        if ([window.definitions.selectorIDs.capacitor, window.definitions.selectorIDs.inductor, window.definitions.selectorIDs.mixed].includes(state.currentCircuitMap.selectorGroup)) {
            sfx += "," + languageManager.currentLang.simplifier.effectiveSuffix;
        }
        if (currentCircuitIsSymbolic()) {
            sourceInfo = `$$ ${languageManager.currentLang.simplifier.voltageSymbol}_{${sfx}}=${renameVSrc(getSourceVoltageVal())} $$`;
        } else {
            if (sourceIsAC()) {
                sourceInfo = `$$ ${languageManager.currentLang.simplifier.voltageSymbol}_{${sfx}}=${getSourceVoltageVal()} $$
                          $$ f = ${getSourceFrequency()}$$`;
            } else {
                sourceInfo = `$$ ${languageManager.currentLang.simplifier.voltageSymbol}_{${sfx}}=${getSourceVoltageVal()} $$`;
            }
        }

        // Give a note what voltage is used and that voltage/current is available

        msg = `
        <p class="mx-auto" style="max-width: 400px">${languageManager.currentLang.simplifier.msgVoltAndCurrentAvailable}.<br></p>
        <p class="mx-auto" style="max-width: 400px">${languageManager.currentLang.simplifier.msgShowVoltage}<br>${sourceInfo}</p>
        <button class="btn btn-secondary mx-1" id="reset-btn">reset</button>
        <button class="btn btn-primary mx-1 disabled" id="check-btn">check</button>
        `;

        /** @type {HTMLDivElement} */
        let finishContainer = document.createElement("div")
        finishContainer.id = "finish-container";
        finishContainer.className = 'next-elements-container';
        finishContainer.classList.add("text-center", "py-1", "mb-3");
        finishContainer.style.color = colors.currentForeground;
        finishContainer.innerHTML = msg;

        return finishContainer;
    }
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\utils\darkModeFunctions.js **********************************
// *********************************************************************************************************************
function updateModalColors(modal) {
    modal.style.color = colors.currentHeadingsForeground;
    let modalContent = modal.querySelector(".modal-content");
    if (modalContent) {
        modalContent.style.color = colors.currentForeground;
        modalContent.style.backgroundColor = colors.currentBsBackground;
        modalContent.style.border = `1px solid ${colors.currentForeground}`;
    }
    const sections = [
        ".modal-header",
        ".modal-body",
        ".modal-footer"
    ];
    sections.forEach(selector => {
        const el = modal.querySelector(selector);
        if (el) {
            el.style.color = colors.currentForeground;
            el.style.backgroundColor = colors.currentBsBackground;
        }
    });
}

function updateOverviewModals() {
    if (circuitMapper) {
        for (let id of Object.values(window.definitions.selectorIDs)) {
            const modal = document.getElementById(`${id}-overviewModal`);
            if (modal) {
                updateModalColors(modal);
            }
        }
    }
}

function updateUploadPageOverviewModals() {
    if (customFiles) {
        for (let id of Object.values(window.definitions.selectorIDs)) {
            const modal = document.getElementById(`${id}-upload-overviewModal`);
            if (modal) {
                updateModalColors(modal);
            }
        }
    }
}

function updateUploadModalColors() {
    const uploadModal = document.getElementById("uploadModal");
    const uploadModalContent = uploadModal.querySelector(".modal-content");
    uploadModalContent.style.color = colors.currentForeground;
    uploadModalContent.style.backgroundColor = colors.currentBsBackground;
    uploadModalContent.style.border = `1px solid ${colors.currentForeground}`;
    updateUploadPageOverviewModals();
}

function updateUploadOverviewModals() {
    const uploadAccordion = document.getElementById("upload-accordion");
    let usedAccordionHeadings = customFiles?.circuitSets?.map(circuitSet => circuitSet.identifier);
    if (usedAccordionHeadings) {
        for (let i = 0; i < usedAccordionHeadings.length; i++) {
            let overviewModalBtn = uploadAccordion.querySelector(`#${usedAccordionHeadings[i]}-upload-overviewModalBtn`);
            if (overviewModalBtn) {
                overviewModalBtn.style.color = colors.currentHeadingsForeground;
                overviewModalBtn.style.border = `1px solid ${colors.currentHeadingsForeground}`;
            }
            let uploadOverviewModal = document.querySelector(`#${usedAccordionHeadings[i]}-upload-overviewModal`);
            if (uploadOverviewModal) {
                let svgDivs = uploadOverviewModal.querySelectorAll(".svg-selector");
                if (svgDivs) {
                    for (const svgDiv of svgDivs) {
                        let svgData = svgDiv.innerHTML;
                        svgData = setSvgColorMode(svgData);
                        svgDiv.innerHTML = svgData;
                        svgDiv.style.border = `1px solid ${colors.currentForeground}`;
                    }
                }
                let modalContent = uploadOverviewModal.querySelector(".modal-content");
                if (modalContent) {
                    modalContent.style.color = colors.currentForeground;
                    modalContent.style.backgroundColor = colors.currentBsBackground;
                    modalContent.style.border = `1px solid ${colors.currentForeground}`;
                }
            }
        }
    }
}

function updateSelectorPageNote() {
    const note = document.getElementById("progress-bar-note");
    note.style.color = colors.currentForeground;
}

function updateBsClassesTo(colorScheme, className, element) {
    if (colorScheme === colors.bsColorSchemeLight) {
        switchBsClassToLight(className, element);
    } else if (colorScheme === colors.bsColorSchemeDark) {
        switchBsClassToDark(className, element);
    } else {
        throw Error("Only light or dark colorScheme");
    }
}

function switchBsClassToLight(field, container) {
    if (container === null || container === undefined) {
        return;
    }
    container.classList.remove(`${field}-dark`);
    container.classList.add(`${field}-light`);
}

function switchBsClassToDark(field, container) {
    if (container === null || container === undefined) {
        return;
    }
    container.classList.remove(`${field}-light`);
    container.classList.add(`${field}-dark`);
}


// *********************************************************************************************************************
// ************************************** Bundle: src\scripts\utils\eastereggs.js **************************************
// *********************************************************************************************************************
// ######################################################################################
// The crumble page on shake Easter egg is only available if the gamification is enabled
// All other Easter eggs are available regardless of the gamification state
// Easter eggs:
// - multiple clicks on different elements on the page creating images
let clickLimit = 10;
// - shake the device to crumble the simplifier page
// - special netlist inputs triggering images
// ######################################################################################

function crumbleSimplifierPage() {
    const container = document.getElementById("content-col");
    const children = Array.from(container.children);

    // No timing necessary anymore
    stopSpeedModeTimer();
    // To avoid scrolling during the animation
    container.style.overflow = "hidden";
    container.style.height = "100vh";

    if (!document.getElementById("crumble-style")) {
        const style = document.createElement("style");
        style.id = "crumble-style";
        style.textContent = `
            @keyframes crumble-fall {
            to {
              transform: translateY(100vh) translateX(var(--x)) rotate(var(--r));
              opacity: 0;
            }
            }
            `;
        document.head.appendChild(style);
    }

    // Animate each child element randomly
    children.forEach((el) => {
        const randomX = `${(Math.random() - 0.5) * 300}px`; // ±150px
        const randomRotate = `${Math.floor(Math.random() * 720 - 360)}deg`;
        const duration = 0.8 + Math.random() * 1.5;
        const delay = Math.random();

        el.style.setProperty('--x', randomX);
        el.style.setProperty('--r', randomRotate);

        el.style.animation = `crumble-fall ${duration}s ease-in ${delay}s forwards`;
        el.style.willChange = 'transform';
        el.style.pointerEvents = 'none';
        el.style.zIndex = '1000';
    });

    // Clean after animation
    setTimeout(() => {
        // To not make trouble on "normal" circuits afterward
        container.innerHTML = "";
        container.style.height = "";
    }, 3000)
}

function setupShakeAnimation() {
    if (state.shakeAlreadySetup) return;
    state.shakeAlreadySetup = true; // only once
    let shakeThreshold = 40;
    let requiredCrossings = 5;
    let windowMs = 1000; // -> 5 crossings over 40 in 1 s

    let shakeWindowStart = 0;
    let shakeThresholdCrossings = 0;
    let shakeCooldown = 1500; // To avoid multiple triggers in a short time
    let lastShakeTime = 0;

    function handleMotion(event) {
        const acc = event.accelerationIncludingGravity;
        if (!acc) return;

        const x = acc.x || 0;
        const y = acc.y || 0;
        const z = acc.z || 0;

        const total = Math.sqrt(x * x + y * y + z * z);
        const now = Date.now();

        if (total > shakeThreshold) {
            if (now - shakeWindowStart > windowMs) {
                // Start again, time window has passed
                shakeWindowStart = now;
                shakeThresholdCrossings = 1;
            } else {
                shakeThresholdCrossings++;
            }

            if (shakeThresholdCrossings >= requiredCrossings && (now - lastShakeTime > shakeCooldown)) {
                lastShakeTime = now;
                shakeThresholdCrossings = 0;
                shakeWindowStart = 0;
                onShake(total);
            }
        }
    }

    function onShake(total) {
        if (state.gamification) {
            if (pageManager.simplifierPage.style.display === "block") {
                // If simplifier is visible, trigger the simplifier crumbling
                crumbleSimplifierPage();
            }
        }
    }

    window.addEventListener('devicemotion', handleMotion);
}

function fetchEasterEggImages() {
    // Preload images before they are shown
    return new Promise((resolve, reject) => {
        const images = [
            "./src/resources/eastereggs/unlimitedPower.gif",
            "./src/resources/eastereggs/hello.gif",
            "./src/resources/eastereggs/theofficeMeme.png",
            "./src/resources/eastereggs/resisthor.png",
            "./src/resources/eastereggs/capacithor.png",
            "./src/resources/eastereggs/inducthor.png"
        ];

        let loadedCount = 0;
        const totalImages = images.length;

        images.forEach((src) => {
            const img = new Image();
            img.src = src;
            img.onload = () => {
                loadedCount++;
                if (loadedCount === totalImages) {
                    resolve();
                }
            };
            img.onerror = () => {
            };
        });
    });
}

function setupMascotEasterEgg() {
    const img = document.getElementById("landing-page-image");
    const wrapper = document.getElementById("landing-image-wrapper");

    img.addEventListener("click", () => {
        const mascotImg = document.createElement("img");
        mascotImg.src = "./src/resources/mascot/smiling.svg";

        const randomRotation = Math.floor(Math.random() * 31) - 15;
        const randomBottom = Math.floor(Math.random() * 30) + 10;
        const randomLeft = Math.floor(Math.random() * 90);
        const rotateOnExit = Math.random() < 0.5; // 50% of images rotate on exit

        mascotImg.style.position = "absolute";
        mascotImg.style.left = `${randomLeft}%`;
        mascotImg.style.bottom = `${randomBottom}%`;
        mascotImg.style.transform = `rotate(${randomRotation}deg) scale(0.9)`;
        mascotImg.style.opacity = "0";
        mascotImg.style.transition = "opacity 0.6s ease, transform 0.6s ease";
        mascotImg.style.zIndex = "10";
        mascotImg.style.pointerEvents = "none";
        mascotImg.style.maxWidth = "30%";

        wrapper.appendChild(mascotImg);

        requestAnimationFrame(() => {
            mascotImg.style.opacity = "1";
            mascotImg.style.transform = `rotate(${randomRotation}deg) scale(1)`;
        });

        setTimeout(() => {
            if (rotateOnExit) {
                mascotImg.style.transform = `rotate(${randomRotation + 720}deg) scale(0.8)`;
            } else {
                mascotImg.style.transform = `rotate(${randomRotation}deg) scale(0.8)`;
            }
            mascotImg.style.opacity = "0";
        }, 1500);

        // Entfernen nach 3s
        setTimeout(() => {
            mascotImg.remove();
        }, 2000);
    });
}

function setupMemeViewer() {
    let div = document.getElementById("feature-container2");
    setupHoldHandler(div, startMemeViewerHandler);
}

// Starting callback function after holdDuration
function setupHoldHandler(el, callback, holdDuration = 3000) {
    let holdTimeout = null;

    function startHold() {
        clearTimeout(holdTimeout);
        holdTimeout = setTimeout(() => {
            callback();
        }, holdDuration);
    }

    function cancelHold() {
        clearTimeout(holdTimeout);
    }

    el.addEventListener("mousedown", startHold);
    el.addEventListener("mouseup", cancelHold);
    el.addEventListener("mouseleave", cancelHold);

    // Touch events for mobile devices
    el.addEventListener("touchstart", startHold);
    el.addEventListener("touchend", cancelHold);
    el.addEventListener("touchcancel", cancelHold);
}

function startMemeViewerHandler() {
    const div = document.getElementById("feature-container2");
    console.log("Hold detected – unlock enabled");

    div.style.transition = "transform 0.2s ease";
    div.style.transform = "translateX(-20%)";

    setTimeout(() => {
        div.style.transform = "translateX(0px)";
    }, 250);

    enableDragToSlide(div);

    // after all containers gone, shown memes
    onAllContainersHidden(showMemeViewer);
}

// After 600ms, see allStyles.css, to make sure that the containers are gone before doing something else
// #bootstrap-overrides .feature-container {
//     height: 220px;
//     transition: transform 0.6s ease-in; // <- this one
function onAllContainersHidden(callback, delay=600) {
    const containers = [
        document.getElementById("feature-container1"),
        document.getElementById("feature-container2"),
        document.getElementById("feature-container3")
    ];

    let completed = 0;

    containers.forEach(container => {
        const handler = () => {
            if (container.classList.contains("slide-out")) {
                completed++;
                container.removeEventListener("transitionend", handler);

                if (completed === containers.length) {
                    setTimeout(callback, delay);
                }
            }
        };

        container.addEventListener("transitionend", handler);
    });
}

function showMemeViewer() {
    let combinedDiv = document.getElementById("combined-feature-wrapper");
    if (combinedDiv) return;
    combinedDiv = document.createElement("div");
    combinedDiv.id = "combined-feature-wrapper";
    combinedDiv.style.position = "absolute";
    combinedDiv.style.height = "660px";
    combinedDiv.style.width = "100%";
    combinedDiv.style.background = "#f0f0f0";
    combinedDiv.style.display = "flex";
    combinedDiv.style.alignItems = "center";
    combinedDiv.style.justifyContent = "center";

    combinedDiv.innerHTML = createMemeCarousel();

    const firstContainer = document.getElementById("feature-container1");
    if (firstContainer && firstContainer.parentNode) {
        firstContainer.parentNode.insertBefore(combinedDiv, firstContainer);
    }
}

function createMemeCarousel() {
    let memes = [
        "./src/resources/eastereggs/meme1.jpg",
        "./src/resources/eastereggs/meme2.jpeg",
        "./src/resources/eastereggs/meme3.jpg",
        "./src/resources/eastereggs/meme4.jpg",
        "./src/resources/eastereggs/meme6.jpg",
        "./src/resources/eastereggs/meme7.jpg",
        "./src/resources/eastereggs/meme8.jpg",
        "./src/resources/eastereggs/meme9.png",
    ];
    shuffleArray(memes);
    let html = `<div class="carousel-inner">`;
    memes.forEach((meme, index) => {
        html += `<div class="carousel-item align-items-center justify-content-center ${index === 0 ? 'active' : ''}">
                    <img src="${meme}" alt="Meme ${index + 1}" style="max-width:350px;">
                </div>`;
    });
    html += `</div>
            <button class="carousel-control-prev" type="button" data-bs-target="#memeCarousel" data-bs-slide="prev">
                <span class="carousel-control-prev-icon" aria-hidden="true" style="background-color: #ffc107"></span>
                <span class="visually-hidden">Previous</span>
            </button>
            <button class="carousel-control-next" type="button" data-bs-target="#memeCarousel" data-bs-slide="next">
                <span class="carousel-control-next-icon" aria-hidden="true" style="background-color: #ffc107"></span>
                <span class="visually-hidden">Next</span>
            </button>`;

    return `<div id="memeCarousel" class="carousel slide" data-bs-ride="carousel">${html}</div>`;
}

let isDragging = false;
let startX = 0;
let currentX = 0;

function enableDragToSlide(el) {
    function onStart(e) {
        isDragging = true;
        el.classList.add("dragging");
        startX = e.type.startsWith("touch") ? e.touches[0].clientX : e.clientX;

        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onEnd);
        document.addEventListener("touchmove", onMove, { passive: false });
        document.addEventListener("touchend", onEnd);
    }

    function onMove(e) {
        if (!isDragging) return;
        e.preventDefault();

        const clientX = e.type.startsWith("touch") ? e.touches[0].clientX : e.clientX;
        currentX = clientX - startX;
        if (currentX > 0) currentX = 0;

        const draggedRatio = Math.abs(currentX) / el.offsetWidth;

        if (draggedRatio > 0.3) {
            isDragging = false;
            el.classList.remove("dragging");
            el.classList.add("slide-out");
            el.style.transition = "";

            if (el.id === "feature-container2") {
                triggerSlideOutWithDelay();
            }

            // Cleanup
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onEnd);
            document.removeEventListener("touchmove", onMove);
            document.removeEventListener("touchend", onEnd);
            return;
        }

        el.style.transform = `translateX(${currentX}px)`;
    }

    function onEnd() {
        if (!isDragging) return;

        isDragging = false;
        el.classList.remove("dragging");

        const draggedRatio = Math.abs(currentX) / el.offsetWidth;

        if (draggedRatio > 0.3) {
            el.classList.add("slide-out");
            el.style.transition = "";
            el.style.transform = "";

            if (el.id === "feature-container2") {
                triggerSlideOutWithDelay();
            }
        } else {
            el.style.transition = "transform 0.2s ease";
            el.style.transform = `translateX(0px)`;
            setTimeout(() => {
                el.style.transition = "";
                el.style.transform = "";
            }, 200);
        }

        // Clean up
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onEnd);
        document.removeEventListener("touchmove", onMove);
        document.removeEventListener("touchend", onEnd);
    }

    el.addEventListener("mousedown", onStart);
    el.addEventListener("touchstart", onStart);
}

function triggerSlideOutWithDelay() {
    const container1 = document.getElementById("feature-container1");
    const container3 = document.getElementById("feature-container3");

    if (container1) {
        setTimeout(() => {
            container1.classList.add("slide-out");
        }, 200);
    }

    if (container3) {
        setTimeout(() => {
            container3.classList.add("slide-out");
        }, 400);
    }
}

function resetLandingPageContainers() {
    const containers = [
        document.getElementById("feature-container1"),
        document.getElementById("feature-container2"),
        document.getElementById("feature-container3")
    ];

    containers.forEach(el => {
        if (el) {
            el.classList.remove("slide-out");
            el.style.transition = "";
            el.style.transform = "";
        }
    });

    let combinedDiv = document.getElementById("combined-feature-wrapper");
    if (combinedDiv) {
        combinedDiv.remove();
    }

    const el = document.getElementById("feature-container2");
    if (el) {
        const newEl = el.cloneNode(true);
        el.replaceWith(newEl);
    }

    // Start hold handler again
    setupMemeViewer();
}

function addIDeclareMeme() {
    const complexFormula = document.getElementById("pRX");
    if (!complexFormula) return;
    let memeCounter = 0;
    let memeTimer = null;
    complexFormula.addEventListener("click", () => {
        if (memeTimer) clearTimeout(memeTimer);
        memeCounter++;
        if (memeCounter >= clickLimit) {
            memeCounter = 0;
            showImage("./src/resources/eastereggs/theofficeMeme.png");
        } else {
            memeTimer = setTimeout(() => {
                memeCounter = 0;
            }, 300); // time between clicks needs to be less than 300ms
        }
    });
}

function showImage(imageSrc) {
    // only show image if not already shown
    if (document.getElementById("easter-egg-image")) return;

    const container = document.createElement("div");
    container.id = "easter-egg-image";
    container.style.position = "fixed";
    container.style.top = "50%";
    container.style.left = "50%";
    container.style.transform = "translate(-50%, -50%)";
    container.style.zIndex = "9999";

    const img = document.createElement("img");
    img.src = imageSrc;
    img.style.borderRadius = "12px";
    img.style.boxShadow = "0 0 60px 10px #666";
    img.style.transition = "transform 0.6s ease-out, opacity 0.5s";
    img.style.transform = "scale(0.8)";
    img.style.opacity = "0";
    img.style.display = "block";
    img.style.maxWidth = "90vw";
    img.style.maxHeight = "90vh";

    const closeBtn = document.createElement("div");
    closeBtn.textContent = "✕";
    closeBtn.style.position = "absolute";
    closeBtn.style.top = "-10px";
    closeBtn.style.right = "-10px";
    closeBtn.style.background = "#000";
    closeBtn.style.color = "#fff";
    closeBtn.style.fontSize = "18px";
    closeBtn.style.width = "24px";
    closeBtn.style.height = "24px";
    closeBtn.style.borderRadius = "50%";
    closeBtn.style.display = "flex";
    closeBtn.style.justifyContent = "center";
    closeBtn.style.alignItems = "center";
    closeBtn.style.cursor = "pointer";
    closeBtn.style.boxShadow = "0 0 10px rgba(0,0,0,0.5)";
    closeBtn.style.userSelect = "none";

    function closeImage() {
        img.style.transform = "scale(0.8)";
        img.style.opacity = "0";
        setTimeout(() => container.remove(), 500);
    }

    closeBtn.addEventListener("click", closeImage);

    container.appendChild(img);
    container.appendChild(closeBtn);
    document.body.appendChild(container);

    requestAnimationFrame(() => {
        img.style.transform = "scale(1)";
        img.style.opacity = "1";
    });

    // Close after 20s automatically
    setTimeout(() => {
        container.remove();
    }, 20000);
}

function ragingThor(imageSrc) {
    let duration = 5;

    let end = Date.now() + (duration * 1000 - 500); // Just a bit shorter :)
    let colors = ['#ffc107', '#003ef8'];

    (function frame() {
        confetti({
            particleCount: 2,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: colors
        });
        confetti({
            particleCount: 2,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: colors
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());

    const container = document.createElement("div");
    Object.assign(container.style, {
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 9999,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none"
    });

    const explosion1 = document.createElement("div");
    Object.assign(explosion1.style, {
        width: "300px",
        height: "300px",
        background: "radial-gradient(circle, yellow 30%, red 60%, darkred 100%)",
        clipPath: "polygon(50% 0%, 60% 30%, 90% 30%, 65% 50%, 90% 70%, 60% 70%, 50% 100%, 40% 70%, 10% 70%, 35% 50%, 10% 30%, 40% 30%)",
        position: "absolute",
        opacity: 0,
        zIndex: 0,
        animation: "rotateCW 6s linear infinite",
    });

    const explosion2 = document.createElement("div");
    Object.assign(explosion2.style, {
        width: "280px",
        height: "280px",
        background: "radial-gradient(circle, cyan 30%, blue 60%, darkblue 100%)",
        clipPath: "polygon(50% 0%, 60% 30%, 90% 30%, 65% 50%, 90% 70%, 60% 70%, 50% 100%, 40% 70%, 10% 70%, 35% 50%, 10% 30%, 40% 30%)",
        position: "absolute",
        opacity: 0,
        zIndex: 0,
        animation: "rotateCCW 8s linear infinite",
    });

    const img = document.createElement("img");
    img.src = imageSrc;
    Object.assign(img.style, {
        width: "200px",
        transform: "scale(0)",
        opacity: 0,
        borderRadius: "12px",
        boxShadow: "0 0 60px 10px #ffcc00",
        transition: "transform 0.6s ease-out, opacity 0.5s",
        zIndex: 1,
        position: "relative"
    });

    container.appendChild(explosion1);
    container.appendChild(explosion2);
    container.appendChild(img);
    document.body.appendChild(container);

    // Start Animation
    setTimeout(() => {
        explosion1.style.opacity = 1;
        explosion2.style.opacity = 1;
        img.style.opacity = 1;
        img.style.transform = "scale(1)";
    }, 100);

    // Blend out after 3 seconds
    setTimeout(() => {
        explosion1.style.opacity = 0;
        explosion2.style.opacity = 0;
        img.style.opacity = 0;
        img.style.transform = "scale(0)";

        setTimeout(() => {
            container.remove();
        }, duration * 1000);
    }, duration * 1000);
}

function checkNetlistEasterEgg(input) {
    input = input.replaceAll("\r", "").trim(); // Remove carriage returns

    let unlimitedPower1 = "V1 1 0; down\nW 1 2; right\nW 2 3; down\nW 3 0; left";
    let unlimitedPower2 = "V1 0 1; down\nW 0 2; right\nW 2 3; down\nW 3 1; left";
    let hello = "hello";

    if (input === unlimitedPower1 || input === unlimitedPower2) {
        showImage("./src/resources/eastereggs/unlimitedPower.gif");
    } else if (input === hello) {
        showImage("./src/resources/eastereggs/hello.gif");
    }
}

// ##############################################################################
// Keystroke counter for netlist input Easter egg
// ##############################################################################

let keystrokes = [];
let kpsInterval = null;
let keydownHandler = null;
let inputHandler = null;

function startKpsTracking(editor) {
    const wrapper = editor.getWrapperElement();
    let overLimitDuration = 0;

    const windowMs = 1000;
    const checkInterval = 250;
    const requiredDuration = 2000; // the time in which the kps must not fall below the limit to trigger the Easter egg

    keydownHandler = function (e) {
        if (e.key.length === 1) {
            keystrokes.push(performance.now());
        }
    };

    inputHandler = function (e) {
        // For touchscreen input
        keystrokes.push(performance.now());
    };

    wrapper.addEventListener("keydown", keydownHandler);
    wrapper.addEventListener("input", inputHandler);

    kpsInterval = setInterval(() => {
        const now = performance.now();
        keystrokes = keystrokes.filter(ts => now - ts <= windowMs);
        const kps = keystrokes.length / (windowMs / 1000);
        const kpsLimit = 10;

        if (kps > kpsLimit) {
            overLimitDuration += checkInterval;
            if (overLimitDuration >= requiredDuration) {
                showImage("./src/resources/eastereggs/kermitTyping.gif");
            }
        } else {
            overLimitDuration = 0; // reset if under limit
        }
    }, checkInterval);
}

function stopKpsTracking(editor) {
    const wrapper = editor.getWrapperElement();
    if (keydownHandler) {
        wrapper.removeEventListener("keydown", keydownHandler);
        keydownHandler = null;
    }
    if (inputHandler) {
        wrapper.removeEventListener("input", inputHandler);
        inputHandler = null;
    }
    clearInterval(kpsInterval);
    kpsInterval = null;
    keystrokes = [];
}

function setupKeystrokeCounter(editor) {
    let collapseEl  = document.getElementById("live-drawing-acc-collapse");
    collapseEl.addEventListener("shown.bs.collapse", () => {
        startKpsTracking(editor);
    });

    collapseEl.addEventListener("hidden.bs.collapse", () => {
        stopKpsTracking(editor);
    });
}

function setupSmoothStarsEasterEgg() {
    let clickLimit = 20;
    let clickCounter = 0;
    let clickTimer = null;
    let logo = document.getElementById("nav-logo");
    if (!logo) return;
    logo.addEventListener("click", () => {
        if (clickTimer) clearTimeout(clickTimer);
        clickCounter++;
        if (clickCounter >= clickLimit) {
            clickCounter = 0;
            selectorBuilder.addSmoothStarsOverLogo();
        } else {
            clickTimer = setTimeout(() => {
                clickCounter = 0;
            }, 300); // time between clicks needs to be less than 300ms
        }
    });
}


// *********************************************************************************************************************
// *************************************** Bundle: src\scripts\utils\loadFonts.js **************************************
// *********************************************************************************************************************
/*
This file is used to load the MathJax fonts into the document.
With this, when the font is used in the document, it will be already loaded.
*/
/*
TODO: loading before solving circuit to make displaying functions faster -> Necessary with MathJax 4.0?? no fonts available in beta
const fontFile = new FontFace(
    "MathJax_Zero",
    "url(./src/scripts/extern/mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Zero.woff) format('woff')",
    { weight: "normal", style: "normal", display: "swap" }
);
const fontFile2 = new FontFace(
    "MathJax_Main",
    "url(./src/scripts/extern/mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Main-Regular.woff) format('woff')",
    { weight: "normal", style: "normal", display: "swap" });
const fontFile3 = new FontFace(
    "MathJax_Math",
    "url(./src/scripts/extern/mathjax/es5/output/chtml/fonts/woff-v2/MathJax_Math-Italic.woff) format('woff')",
    { weight: "normal", style: "italic", display: "swap" }
);

document.fonts.add(fontFile);
document.fonts.add(fontFile2);
document.fonts.add(fontFile3);

fontFile.load();
fontFile2.load();
fontFile3.load();
*/

// *********************************************************************************************************************
// ************************************* Bundle: src\scripts\utils\matomoHelper.js *************************************
// *********************************************************************************************************************
const circuitActions = {
    Finished: "Fertig",
    Aborted: "Abgebrochen",
    Reset: "Reset",
    ErrCanNotSimpl: "Kann nicht vereinfacht werden",
    ErrIsNotParallel: "Ist nicht parallel",
    ErrIsNotSeries: "Ist nicht in Reihe",
    ViewVcExplanation: "VC Rechnung angeschaut",
    ViewZExplanation: "Z Rechnung angeschaut",
    ViewTotalExplanation: "Gesamtrechnung angeschaut",
    ViewSolutions: "Lösungen angeschaut",
    Closing: "Schließen",
    // Kirchhoff
    LoopAlreadyExists: "Masche existiert bereits",
    InvalidVoltageLoop: "Ungültige Masche",
    FinishedVoltages: "Maschenregel fertig",
    WrongCurrentEquation: "Falsche Stromgleichung",
    JunctionAlreadyExists: "Knoten existiert bereits",
    InvalidJunction: "Ungültiger Knoten",
    ToggleGeneralizeOn: "Generalisieren an",
    ToggleGeneralizeOff: "Generalisieren aus",
}

const eventCategories = {
    Quick: "Schnellstart",
    Resistor: "Widerstände",
    Capacitor: "Kondensatoren",
    Inductor: "Spulen",
    Mixed: "Gemischte Schaltungen",
    Symbolic: "Symbolische Rechnung",
    Kirchhoff: "Kirchhoff",
    Wheatstone: "Wheatstone",
    Configurations: "Konfigurationen",
    Errors: "Fehler",
    _SymIdx: " - sym",
    Simplifier: "Simplifier",
}

const configActions = {
    SetDarkMode: "DarkMode",
    SetLanguage: "Sprache",
}

const configDarkModeValues = {
    Dark: "Dunkel",
    Light: "Hell",
}

const configLanguageValues = {
    German: "Deutsch",
    English: "Englisch",
    French: "Französisch"
}

const errorActions = {
    defaultError: "Fehler",
    initError: "Fehler bei der Initialisierung",
    packageLoadError: "Fehler beim Laden der Pakete",
    pageSetupError: "Fehler beim Einrichten der Seite",
    loadingCircuitError: "Fehler beim Laden der Schaltung",
    kirchhoffStartError: "Fehler beim Starten von Kirchhoff",
    wheatstoneStartError: "Fehler beim Starten von Wheatstone",
    step0Error: "Fehler beim Erstellen von Schritt 0",
    simplifyNCptsError: "Fehler beim Vereinfachen der NCpts",
    solutionsFileError: "Fehler beim Laden der Lösungsdatei (hardcodedStepSolver)",
    optionsFileError: "Fehler beim Laden der Optionsdatei, möglicherweise nicht vorhanden (wheatstone)",
    pyodideNotLoadedError: "Pyodide nicht geladen",
    pyodideWorkerError: "Fehler im Pyodide Worker",
    workerAPIError: "Fehler in der Worker API",
    circuitMappingError: "Fehler beim Mappen der Schaltung",
    circuitSelectorSetupError: "Fehler beim Einrichten des Schaltungsselectors",
    loadingOverviewError: "Fehler beim Laden der Übersicht-SVG",
    startCircuitGroupError: "Fehler beim Starten der Schaltung (group)",
}

function pushPageViewMatomo(title="") {
    if (typeof _paq !== "undefined") {
        _paq.push(["setDocumentTitle", document.title + "/" + title]);
        _paq.push(["trackPageView"]);
    }
}

function pushCircuitEventMatomo(action, value=-1) {
    // Possible categories: see window.definitions.selectorIDs
    let category = state.currentCircuitMap.selectorGroup;
    let circuitName = state.currentCircuitMap.circuitFile;
    let mappedCategory = mapCategory(category);
    if (mappedCategory === null) return;
    // Add a suffix to the circuit name in order to be able to see if voltage was shown or not
    if (category === window.definitions.selectorIDs.symbolic) circuitName += eventCategories._SymIdx;
    if (!allowedCircuitAction(action)) return;
    pushEventToMatomo(mappedCategory, action, circuitName, value);

    // Send event to session database if sessionId is set
    if (state.sessionId) {
        let text = action;
        // Show which elements were selected
        if (action === circuitActions.ErrCanNotSimpl) {
            text += " ("
            state.selectedElements.forEach((el) => {
                text += el + ", ";
            });
            // Remove the last comma and space
            text = text.slice(0, -2);
            text += ")";
        } else if (action === circuitActions.InvalidVoltageLoop) {
            // TODO fix Uges = U1 error. Tracking shows Uges as U1
            text += " ("
            state.selectedElements.forEach((el) => {
                // Extract the number from the element name
                const match = el.match(/\d+/);
                el = "U" + `${parseInt(match[0], 10)}`;
                text += el + ", ";
            });
            // Remove the last comma and space
            text = text.slice(0, -2);
            text += ")";
        } else if (action === circuitActions.InvalidJunction) {
            text += " ("
            state.selectedElements.forEach((el) => {
                // Extract the number from the element name
                const match = el.match(/\d+/);
                el = "I" + `${parseInt(match[0], 10)}`;
                text += el + ", ";
            });
            // Remove the last comma and space
            text = text.slice(0, -2);
            text += ")";
        }
        sendEventToDB(text);
    }
}

function pushLanguageEventMatomo(language) {
    pushConfigurationEventMatomo(configActions.SetLanguage, language);
}

function pushDarkModeEventMatomo(mode) {
    pushConfigurationEventMatomo(configActions.SetDarkMode, mode);
}

function mapCategory(category) {
    // Map the categories in order to be flexible in the future with the input
    // so we can also send the same kind of category (because they don't change in matomo)
    if (["quick"].includes(category)) return eventCategories.Quick;
    if (["res"].includes(category)) return eventCategories.Resistor;
    if (["cap"].includes(category)) return eventCategories.Capacitor;
    if (["ind"].includes(category)) return eventCategories.Inductor;
    if (["mixed"].includes(category)) return eventCategories.Mixed;
    if (["sym"].includes(category)) return eventCategories.Symbolic;
    if (["kirch"].includes(category)) return eventCategories.Kirchhoff;
    if (["wheat"].includes(category)) return eventCategories.Wheatstone;
    if (["simplifier"].includes(category)) return eventCategories.Simplifier;
    console.log("Category not possible, check: " + category);
    return null;
}

function allowedCircuitAction(action) {
    let possibleActions = Object.values(circuitActions);
    if (!(possibleActions.includes(action))) {
        console.log("Action not in " + possibleActions);
        console.log("Action: " + action);
        console.log("Either change the action or adapt the possible actions");
        return false;
    }
    return true;
}

function allowedConfigurationAction(action) {
    let possibleActions = Object.values(configActions);
    if (!(possibleActions.includes(action))) {
        console.log("Action not in " + possibleActions);
        console.log("Action: " + action);
        console.log("Either change the action or adapt the possible actions");
        return false;
    }
    return true;
}

function allowedErrorAction(action) {
    let possibleActions = Object.values(errorActions);
    if (!(possibleActions.includes(action))) {
        console.log("Action not in " + possibleActions);
        console.log("Action: " + action);
        console.log("Either change the action or adapt the possible actions");
        return false;
    }
    return true;
}

function pushConfigurationEventMatomo(action, configuration, value=-1) {
    if (!allowedConfigurationAction(action)) return;
    pushEventToMatomo(eventCategories.Configurations, action, configuration, value);
}

function pushErrorEventMatomo(action, error) {
    if (!allowedErrorAction(action)) return;
    try {
        pushEventToMatomo(eventCategories.Errors, action, error.stack);
    } catch (e) {
        console.trace(error)
        // If stack is not supported
        pushEventToMatomo(eventCategories.Errors, action, error);
    }
}

function pushEventToMatomo(category, action, name, value=-1) {
    if (value === -1) {
        _paq.push(["trackEvent", category, action, name]);
    } else {
        _paq.push(["trackEvent", category, action, name, value]);
    }
}

function loadMatomo() {
    var _paq = window._paq = window._paq || [];
    /* tracker methods like "setCustomDimension" should be called before "trackPageView" */
    _paq.push(["disableCookies"]);
    _paq.push(["trackPageView"]);
    _paq.push(["enableLinkTracking"]);
    (function() {
        var u="//matomo.simplipfy.org/";
        _paq.push(["setTrackerUrl", u+"matomo.php"]);
        _paq.push(["setSiteId", "2"]);
        var d=document, g=d.createElement("script"), s=d.getElementsByTagName("script")[0];
        g.async=true; g.src=u+"matomo.js"; s.parentNode.insertBefore(g,s);
    })();
}

// *********************************************************************************************************************
// ************************************ Bundle: src\scripts\utils\packageManager.js ************************************
// *********************************************************************************************************************

class PackageManager {
    constructor() {
        if (PackageManager.instance) {
            return PackageManager.instance;
        }
        else {
            PackageManager.instance = this;
            return PackageManager.instance
        }
    }

    static async getInstance(){
        return new PackageManager();
    }

    async initialize(){
        this.isGitHubPage = conf.isGitHubPage
        this.fetchDirectoryListing = this.isGitHubPage ? this.#fetchGitHubDirectoryContents : this.#fetchDirectoryListing
    }

    async setupPyodideInterpreter() {
        try {
            await this.importPyodidePackages();
            await this.importSolverModule();
            state.pyodideReady = true;
            selectorBuilder.enableStartBtns();

            let endTime = new Date().getTime();
            let loadTime = endTime - startTime;
            console.log("Loading time: " + loadTime + "ms");
        } catch (error) {
            console.trace(error)
            console.error("Error loading packages: " + error);
            setTimeout(() => {
                showMessage(error, "error", false);
            });
            pushErrorEventMatomo(errorActions.packageLoadError, error);
        }
    }

    async importPyodidePackages() {
        // Idea for loading packages:
        // - use unpackArchive instead of loadPackage to reduce overhead on loading
        // - use "import package" in python to import package to reduce execution time on first execution
        await this.load_packages();
        await this.import_packages();
    }

    async importSolverModule() {
        let content = await (await fetch(conf.server.paths.simplipfyAPI)).text();
        await state.apis.pyodide.writeFile(conf.pyodide.paths.simplipfyAPI, content);
        await state.apis.pyodide.loadSolver();
        state.solverLoaded = true;
    }

    async import_packages() {
        let packages = ["matplotlib", "numpy", "sympy", "networkx", "IPython", "schemdrawInskale", "ordered_set", "lcapyInskale"];
        // 50% remaining
        let len = packages.length;
        let stepSize = Math.floor(50 / len);

        for(const packageName of packages){
            await state.apis.pyodide.importPackage(packageName);
            state.loadingProgress += stepSize;
            updateStartBtnLoadingPgr(state.loadingProgress);
        }
        console.log("Imported: " + packages);
    }

    async load_packages(optAddNames) {
        let packageAddress = conf.server.paths.packages;
        let packages = await this.fetchDirectoryListing(packageAddress, ".whl");

        if(Array.isArray(optAddNames)){
            for(let i = 0; i < optAddNames.length; i++){
                packages.push(optAddNames[i]);
            }
        }

        state.loadingProgress = 30;
        updateStartBtnLoadingPgr(state.loadingProgress);
        let len = packages.length;

        let stepSize = 20 / len;
        let packagePromises = packages.map(async function (packageName) {
            // Fetch package with dirname + package.whl
            let pkgArrBuff = await (await fetch(conf.server.paths.packages + packageName)).arrayBuffer();
            let packageExtension = packageName.slice(packageName.lastIndexOf("."), packageName.length);
            await state.apis.pyodide.unpackArchive(pkgArrBuff, packageExtension);
            console.log("Loading: " + packageName);
            state.loadingProgress += stepSize;
            updateStartBtnLoadingPgr(state.loadingProgress);
        });

        await Promise.all(packagePromises);
    }

    async #fetchDirectoryListing(path, extension = "") {
        const response = await fetch(path);
        if (!response.ok) {
            console.log(response)
            throw new Error('Network response was not ok');
        }
        const htmlText = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, 'text/html');
        const fileLinks = doc.querySelectorAll('a');
        const fileNames = [];
        fileLinks.forEach(link => {
            const fileName = link.getAttribute('href');
            if (fileName && !fileName.endsWith('/')) {
                if (extension === "" || (extension !== "" && fileName.endsWith(extension))) {
                    fileNames.push(fileName);
                }
            }
        });
        return fileNames;
    }

    async #fetchGitHubDirectoryContents(path, extension) {

        let url = `https://api.github.com/repos/${conf.gitHubUser}${conf.gitHubProject}contents/${path}`;
        if (!(await fetch(url+".htaccess")).ok) {
            url = `https://api.github.com/repos/${conf.gitHubUser}${conf.gitHubProject}contents/Pyodide/${path}`;
        }
        const response = await fetch(url, {
            headers: {
                'Accept': 'application/vnd.github.v3+json'
            }
        });
        if (!response.ok) {
            throw new Error(`Error fetching GitHub directory contents: ${response.status}`);
        }
        const data = await response.json();
        return data.filter(file => file.name.endsWith(extension)).map(file => file.name);
    }
}

// *********************************************************************************************************************
// ************************************** Bundle: src\scripts\utils\pageHistory.js *************************************
// *********************************************************************************************************************
class PageHistory {
	/** @type {Array<Page>} */
	#stack = [];
	/** @type {Page} */
	popped;
	#index= -1;
	/** @type {PageHistory} */
	static instance;

	constructor() {

		if (PageHistory.instance) {
			return PageHistory.instance;
		}
		PageHistory.instance = this;
		// no need, because first element upon initialisation is undefined
		window.addEventListener("popstate",this.browserNavigation.bind(this))
		return this;
	}

	lastPage() {
		if (this.#index <= 0 ) {
			window.history.back();
			return pageManager.pages.newLandingPage;
		}
		this.#index--;
		// console.log(this.#index)
		return this.#stack[this.#index];
		// this.popped = this.#stack.pop();
		// return this.popped;


	}

	nextPage() {
		this.#index++;
		// console.log(this.#index)
		return this.#stack[this.#index];
	}

    currentPage(){
        return this.#stack[this.#index];
    }

	browserNavigation(event){
		/** @type {Page} */
		let nextPage = null;
		// console.log("navigation event detected", this.#index, this.#stack[this.#index].id);
		if (this.#index <= 0){
			// index 1 does not exist -> navigate back (can only be a back action)
			if (this.stack.length === 1 || !event.state){
				// console.log("back event detected on oldest and first page", this.#index, this.#stack[this.#index].id);
				nextPage = this.lastPage();
			}
			else{
				let eventPageDiv = event.state.id
				// index one exists, check if id of index 1 is eaqual to event.state.id -> forward navigation
				let nextPageDiv = this.#stack[this.#index+1].id;
				if (eventPageDiv===nextPageDiv){
					// console.log("forward event detected on oldest page", this.#index, this.#stack[this.#index].id)
					nextPage = this.nextPage();
				}
				// else back navigation
				else {
					// console.log("back event detected on oldest page", this.#index, this.#stack[this.#index].id);
					nextPage = this.lastPage();
				}
			}

			pageManager.changePage(nextPage, false, false);
			return;
		}

		let lastPageDiv = this.#stack[this.#index-1].id;
		if (event.state === null) return

		let eventPageDiv = event.state.id
		if (eventPageDiv === lastPageDiv){
			// console.log("back event detected", this.#index, this.#stack[this.#index].id);
			nextPage = this.lastPage();
			pageManager.changePage(nextPage, false, false);
		}
		else {
			// console.log("forward event detected", this.#index, this.#stack[this.#index].id);
			nextPage = this.nextPage();
			pageManager.changePage(nextPage, false, false);
		}

	}

	navigateBack(event){
		pageManager.changePage(this.lastPage(), false, false)
		// console.log(event.state.id)

	}

	#resetHistory(){
			let delStart = this.index;
			let delCount= this.stack.length-(this.index);
			this.#stack.splice(delStart, delCount);
	}

	/**
	 *  @param latestPage {Page}
	 */
	pushPage(latestPage) {
		let nextPageDiv = this.#stack[this.#index+1];
		if (latestPage === pageManager.pages.newLoadingPage || latestPage === pageManager.pages.newNavigation) return;
		// Necessary to differentiate between latest page and the latest popped page -> no double entry in array
		if (this.#stack[this.#index] === latestPage) return;

		// List should not be longer than 90 entries
		if (this.#stack.length<90) {
			this.#index++;
			if(latestPage !== nextPageDiv) this.#resetHistory();
			this.#stack.push(latestPage);
			// console.log(this.#index);
		}
		else{
			this.#resetHistory(latestPage !== nextPageDiv)
			this.#stack.splice(0,1);
			this.#stack.push(latestPage);
		}
		window.history.pushState({id: latestPage.id},``,window.location)

        console.log("Navigation History: [" + this.#stack.map(p => p.constructor.name).join(", ") + "]")
	}

	get stack(){
		return this.#stack
	}

	get index(){
		return this.#index;
	}

}


// *********************************************************************************************************************
// ************************************** Bundle: src\scripts\utils\pageManager.js *************************************
// *********************************************************************************************************************
/**
 * The class for managing the pages of the application.
 * It handles the setups and visibility of the different pages
 */

class PageManager {
    /** @type {Page} */
    current

    constructor() {
        /**
         * registered pages
         * @type {Record<string, Page>}
         */

        /**
         * @typedef {"newToolPage" | "newSettingsPage" | "newAboutPage" | "newCheatSheetPage" | "newLandingPage" | "newSelectPage"} PageName
         */

        this.pages = {
            newToolPage: new ToolsPage(),
            newNavigation: new NavigationPage(),
            newSettingsPage: new SettingsPage(),
            newAboutPage: new AboutPage(),
            newCheatSheetPage: new CheatSheetPage(),
            newLandingPage: new LandingPage(),
            newSelectPage: new SelectPage(),
            newLoadingPage: new LoadingSomethingPage(),
            newStepwisePage: new StepwisePage(),
            newKirchhoffPage: new KirchhoffPage(),
            newWheatstonePage: new WheatstonePage(),
            newMagneticPage: new MagneticPage(),
        }

        this.timeout = conf.page.values.timeout;


        awaitVal(() => state.pyodideReady, () => this.afterPyodideLoaded())
        awaitVal(
            () => Object.values(this.pages).every(obj => obj.isSetUp === true) && state.pyodideReady,
            async () => {
                await this.setupEasterEggs()
                console.log("Easter eggs setup")
            },
            1000)
    }

    /**
     * return all pages that are registered in {@link PageManager.pages}
     * @returns {Array<Page>}
     */
    get allPages(){
        return /** @type {Array<Page>} */ Object.values(pageManager.pages);
    }

    get pagesToSetup(){
        let excludes = [SelectPage, LoadingSomethingPage, NavigationPage];
        return /** @type {Array<Page>} */ this.allPages.filter(page => !excludes.some(exclude => page instanceof exclude));
    }

    /** @param newPage {Page} the page that shall be displayed
     * @param history {boolean} adding the page to the history
     */
    #showPage(newPage, history=true){
        this.hide();
        this.current = newPage;
        newPage.show();
		if (history) pageHistory.pushPage(newPage);
    }

    /** @param newPage {Page} the page that shall be displayed
     * @param force {boolean} force the page change, if page is already set
     * @param history {boolean} adding the page to the history
     */
    async changePage(newPage, force=false, history=true){


		if (newPage === this.current && !force) return;

        if (!newPage.isSetUp){
            newPage.setup();
        }
        if (!newPage.isInitialized) {
            newPage.initialize()
            this.#showPage(pageManager.pages.newLoadingPage);
            this.pages.newNavigation.close();
            this.pageReady(newPage).then(() => this.#showPage(newPage, history))
            return Promise.resolve(true);
		}

        this.#showPage(newPage, history);
        return Promise.resolve(true)
    }

    /** @param page {Page}
     * @param intervall {int}*/
    pageReady(page, intervall = 100){
        return this.ready(() => page.isSetUp && page.isInitialized, intervall);
    }

    /** @param checkFn {function}
     * @param interval {int}
     * */
    ready(checkFn, interval = 100) {
        return new Promise((resolve, reject) => {
            if (typeof checkFn !== "function") {
                reject(new Error("checkFn must be a function returning a boolean"));
                return;
            }

            const timer = setInterval(() => {
                try {
                    if (checkFn()) {
                        clearInterval(timer);
                        clearTimeout(timeOut);
                        resolve();
                    }
                } catch (err) {
                    clearInterval(timer);
                    clearTimeout(timeOut);
                    reject(err);
                }
            }, interval);

            const timeOut = setTimeout(() => {
                // on page load time out the page is not shown and therefore not the last page in the history.
                let test = pageManager.current;
                this.changePage(pageHistory.currentPage(), false, false)
                clearTimeout(timer);
                showMessage(languageManager.currentLang.alerts.pageLoadingTimeOut, "error", false)
                reject(new Error("page load timeout"));
            }, this.timeout)
        });
    }

    /** @param newPage {Page} the page that shall be displayed
     * @param force {boolean} force the page change, if page is already set
     */
    changePageAnimated(newPage, force=false){
        throw Error("not implemented :(")
    }

    /**
     * hide the currently displayed page.
     * Also see {@link PageManager.changePage}
     * @private
     */
    hide(){
        if (!this.current) return
        this.current.hide();
    }

    /**
     * slide out the page to the left
     * @param fade {int} time the page slides out
     * @param hideOffset {int} time that is waited to hide the page after fade is done
     */
    slideOut(fade = 300, hideOffset = 500){
        if (!this.current) return;
        this.current.slideOut(fade, hideOffset);
    }

    /**
     * Setup simpliPFy.org
     *  @param {Page} startPage */
    async setup(startPage = this.pages.newLandingPage){
        await storageManager.language.load()
        this.setColorScheme(); // decide on which color to set up pages
        pageHistory = new PageHistory();

        startPage.setup();
        // track how often the page was loaded on landing page
        if (startPage === this.pages.newLandingPage) storageManager.landingPageVisits.increment()
        //landing pages is initialized when shown

        this.pages.newLoadingPage.setup();
        this.pages.newLoadingPage.initialize();

        this.pages.newNavigation.setup();
        this.pages.newNavigation.initialize();

        this.changePage(startPage);

        //scroll bootstrap accordions into view when their body is displayed
        document.addEventListener('shown.bs.collapse', (Event) =>  {
            let pos = Event.target.parentElement.getBoundingClientRect();
            window.scrollTo(window.x, pos.y + window.scrollY - 60, {behavior: 'instant'});
        })
    }

    /**
     * call afterPyodideLoaded on all registered {@link Page}s in {@link PageManager.pages}
     */
    afterPyodideLoaded() {
        for (let page of Object.values(this.pages)) {
            page.afterPyodideLoaded();
        }
    }

    /**
     *
     * @param newOpacity {number} a number between 0 and 1, set opacity to this value
     * @param page {Page} the page the opacity shall be set of, can be null if all is true
     * @param all {boolean} if true opacity of all pages is set to newOpacity, page value is ignored
     */
    updatePageOpacity(newOpacity, page, all=false){
        let pages
        if (all){
            pages = Object.values(this.pages)
        }
        else{
            pages = [page]
        }

        for (let page of pages){
            page.opacity(newOpacity)
        }
    }

    /**
     * return an HTML element that is a thin line and can be used to separate content on pages
     * @param id {string} unique id for the element in the dom, is concatenated like this: "settings-divider-" + id
     * @returns {HTMLHRElement}
     */
    getPageDivider(id){
        let divider = document.createElement("hr");
        divider.classList.add("hr", "mt-5", "mb-3", "mx-auto", "pageDivider");
        divider.id = "settings-divider-" + id;
        divider.style.color = colors.currentForeground;
        divider.style.maxWidth = "600px";

        return divider;
    }

    /**
     * method used to enable the tooltips on the tools page (todo: see if this can be moved to live tracking)
     */
    enableTooltips() {
        // If DOM is loaded, execute, otherwise wait for it
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", () => {enableTt();});
        } else {
            enableTt();
        }

        function enableTt() {
            const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]')
            const tooltipList = [...tooltipTriggerList].map(tooltipTriggerEl =>
                new bootstrap.Tooltip(tooltipTriggerEl, {
                    container: "body", // append tooltip to body instead of specific divs to avoid overflow issues
                    customClass: "custom-tooltip",
                    trigger: "click"
                }));
        }
    }

    /**
     * method called if an error is produced in the code
     */
    onError() {
        let progressBar = document.getElementById('pgr-bar')
        progressBar.classList.remove('bg-warning');
        progressBar.classList.remove('progress-bar-striped');
        progressBar.classList.add('bg-danger');
        progressBar.style.width = "100%";
        languageManager.currentLang.selector.messages = ['An error occurred, please try to reload the page'];
        let pgrBarNote = document.getElementById('progress-bar-note');
        pgrBarNote.innerText = languageManager.currentLang.selector.messages[0];
        pgrBarNote.style.color = colors.currentForeground;
    }

    async setupEasterEggs() {
        await fetchEasterEggImages();
        for (let page of Object.values(this.pages)) {
            page.setupEasterEggs()
        }
    }

    /**
     * uses window.matchMedia to determine the browser language and set the page language accordingly
     */
    setColorScheme() {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const darkModeSwitch = document.getElementById("darkmode-switch");
        darkModeSwitch.checked = true;
        if (!prefersDark) {
            colors.setLightModeColors()
            darkModeSwitch.checked = false;
        } else {
            colors.setDarkModeColors()
        }
        updateBsClassesTo(colors.currentBsColorScheme, "bg", document.getElementById("simplifier-page-container"));
    }

    /**
     * update the color of each registered page in {@link PageManager.pages}
     */
    updateColor(){
        // update currently viewed page first
        let pages = this.allPages;
        let indexOfCurPage = pages.indexOf(this.current);
        pages.splice(indexOfCurPage, 1);

        this.current.updateColor();

        // update remaining pages
        for (let page of pages) {
            page.updateColor();
        }
    }

    /**
     * update the language of each registered page in {@link PageManager.pages}
     */
    async updateLang(){
        // update currently viewed page first
        let pages = this.allPages;
        let indexOfCurPage = pages.indexOf(this.current);
        pages.splice(indexOfCurPage, 1);

	    this.current.updateLang();
        //todo only typset updated page container
        await MathJax.typesetPromise();

        // update remaining pages
        for (let page of pages) {
            page.updateLang();
        }
        await MathJax.typesetPromise();
    }
}


// *********************************************************************************************************************
// ************************************ Bundle: src\scripts\utils\selectorBuilder.js ***********************************
// *********************************************************************************************************************
class SelectorBuilder {
    /** @type {string} */
    id
    /** @type {Array<CircuitSet>} */
    circuitSets

    /**
     * @param prefix {string} distinguish between different, is used in the id of the html element
     * @param mode {window.definitions.mode} defines paths for the created CircuitMaps
     * */
    constructor(prefix = "", mode = window.definitions.mode.learn) {
        this.id = prefix + "accordion"
        this.prefix = prefix;
    }

    // Build accordion with items and modals
    /**
     * @param accordionId {string} id of the html element that is appended to the document
     * @param circuitSets {Array<CircuitSet>} based on the circuit sets the accordion items are generated
     * the set is saved in this.circuitSets and used later on for updates of the accordion*/
    buildAccordionSelectors(accordionId, circuitSets) {
        this.id = accordionId;
        this.circuitSets = circuitSets;
        let accordion = document.createElement("div");
        accordion.classList.add("accordion", "accordion-flush", "mt-5", "mx-auto");
        accordion.id = this.id;
        accordion.style = "max-width: 500px;";

        for (let circuitSet of this.circuitSets) {
            if (circuitSet.identifier === window.definitions.selectorIDs.quickstart) continue;

            let item = this.buildAccordionItem(circuitSet.identifier, accordionId);
            let modal = this.buildOverviewModal(circuitSet);

            accordion.appendChild(item);
            document.body.appendChild(modal);
        }
        return accordion;
    }

    // Build one accordion item
    buildAccordionItem(identifier, accordionId) {
        let accordionItem = document.createElement("div");
        accordionItem.classList.add("accordion-item");
        accordionItem.innerHTML = `
            <h2 class="accordion-header" id="flush-heading-${this.prefix}${identifier}" style="display: flex; justify-content: space-between; background-color: ${colors.currentBsBackground}; font-size: x-large">
                <button id="${identifier}-${this.prefix}acc-btn" 
                        style="color: ${colors.currentHeadingsForeground}; background-color: ${colors.currentBsBackground}" 
                        class="accordion-button collapsed" 
                        type="button" 
                        data-bs-toggle="collapse" 
                        data-bs-target="#flush-collapse-${this.prefix}${identifier}" 
                        aria-expanded="false" 
                        aria-controls="flush-collapse-${this.prefix}${identifier}">
                    ${languageManager.currentLang.selector.selectorHeadings[identifier]}
                </button>
            </h2>
            <div id="flush-collapse-${this.prefix}${identifier}" 
                 class="accordion-collapse collapse" 
                 aria-labelledby="flush-heading-${this.prefix}${identifier}" 
                 data-bs-parent="#${accordionId}">
                <div class="accordion-body" style="background-color: inherit">
                    <div class="container vcCheckBox" 
                         style="text-align: left; max-width: 350px; padding: 0; color:${colors.currentHeadingsForeground};">
                        <button onclick="document.getElementById('${identifier}-${this.prefix}overviewModal').blur()" 
                                id="${identifier}-${this.prefix}overviewModalBtn" 
                                type="button" 
                                class="btn my-1 btn-primary modalOverviewBtn" 
                                data-bs-toggle="modal" 
                                data-bs-target="#${identifier}-${this.prefix}overviewModal" 
                                style="color: ${colors.currentHeadingsForeground}; border: 1px solid ${colors.currentHeadingsForeground};">
                            ${languageManager.currentLang.selector.overviewModalBtn}
                        </button>
                    </div>
                    ${this.createCarousel(identifier)}
                </div>
            </div>`;
        return accordionItem;
    }

    buildOverviewModal(circuitSet) {
        let modalId = `${circuitSet.identifier}-${this.prefix}overviewModal`;
        let modal = document.createElement("div");
        modal.classList.add("modal", "fade", "modal-xl");
        modal.id = modalId;
        modal.tabIndex = "-1";
        modal.setAttribute("aria-labelledby", `${modalId}Label`);
        modal.setAttribute("aria-hidden", "true");

        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header" style="background: ${colors.currentBackground}; color: white;">
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body" style="background: ${colors.currentBackground}; color: white;">
                        ${this.generateOverviewGrid(circuitSet)}
                    </div>
                    <div class="modal-footer justify-content-center" style="background: ${colors.currentBackground}">
                        <button id="${modalId}CloseBtn" type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            ${languageManager.currentLang.simplifier.closeBtn}
                        </button>
                    </div>
                </div>
            </div>`;
        return modal;
    }

    /** @param circuitSet {CircuitSet} */
    generateOverviewGrid(circuitSet) {
        let grid = document.createElement("div");
        grid.classList.add("row");
        for (let circuit of circuitSet.circuitMaps) {
            let col = document.createElement("div");
            col.classList.add("col-md-4", "col-sm-6", "col-12", "mb-4", "text-center", "justify-content-center");
            col.innerHTML = `
                <div id="${circuit.circuitDivID}-overviewModal" class="svg-selector mx-auto" style="
                border-color: black;"></div>
                <button id="${circuit.btn}-modalBtn" onclick="document.getElementById('${circuit.btn}-modalBtn').blur()" class="btn btn-warning text-dark px-5 circuitStartBtnModal">start</button>
                `;
            grid.appendChild(col);
        }
        return grid.outerHTML;
    }

    // Build carousel wrapper
    createCarousel(identifier) {
        const carouselElements = this.createCarouselElements(identifier);
        return `
            <div id="${identifier}-${this.prefix}carousel" class="carousel slide" data-interval="false">
                <div class="carousel-inner">
                    ${carouselElements}
                </div>
                <button id="${identifier}-${this.prefix}prev-btn" 
                        class="carousel-control-prev" 
                        type="button" 
                        data-bs-target="#${identifier}-${this.prefix}carousel" 
                        data-bs-slide="prev">
                    <span class="carousel-control-prev-icon" aria-hidden="true" style="background-color: ${colors.prevNextBtnBackgroundColor};"></span>
                    <span class="visually-hidden">Previous</span>
                </button>
                <button id="${identifier}-${this.prefix}next-btn" 
                        class="carousel-control-next" 
                        type="button" 
                        data-bs-target="#${identifier}-${this.prefix}carousel" 
                        data-bs-slide="next">
                    <span class="carousel-control-next-icon" aria-hidden="true" style="background-color: ${colors.prevNextBtnBackgroundColor};"></span>
                    <span class="visually-hidden">Next</span>
                </button>
            </div>`;
    }

    // Carousel item for one circuit
    carouselItem(circuit) {
        return `
            <div class="carousel-item justify-content-center">
                <div id="${circuit.btnOverlay}" class="img-overlay">
                    <button id="${circuit.btn}" class="btn btn-warning text-dark px-5 circuitStartBtn">
                        <div class="fill-layer"></div>
                        <div class="progress-stripes"></div>
                        <span class="button-text">start</span>
                    </button>
                </div>
                <div id="${circuit.circuitDivID}" class="svg-selector mx-auto" style="border-color: ${colors.currentForeground}"></div>
            </div>`;
    }

    // Collect all carousel items
    createCarouselElements(identifier) {
        let carouselElementString = "";
        for (const circuitSet of this.circuitSets) {
            if (circuitSet.identifier !== identifier) continue;
            for (const circuit of circuitSet.circuitMaps) {
                carouselElementString += this.carouselItem(circuit);
            }
        }
        // Mark first as active
        return carouselElementString.replace("carousel-item justify", "carousel-item active justify");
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

// ######################### Setup #######################################
    /**
     * @param circuitSet {CircuitSet} each map of the circuit set gets an overview svg and a start button overlay
     * */
    async setupSelector(circuitSet) {
        return new Promise(async (resolve) => {
            try {
                for (const [idx, circuit] of circuitSet.circuitMaps.entries()) {
                    await this.setupSpecificCircuitSelector(circuit);
                    this._showFirstCircuitAsSelected(idx, circuitSet);
                }
                if (moreThanOneCircuitInSet(circuitSet)) {
                    this.setupNextAndPrevButtons(circuitSet);
                } else {
                    this.hideNextAndPrevButtons(circuitSet);
                }
                resolve();
            } catch (error) {
                console.trace(error)
                console.error(`Error setting up circuit selector for ${circuitSet.identifier}:`, error);
                showMessage(error, "error", false);
                pushErrorEventMatomo(errorActions.circuitSelectorSetupError, `(${circuitSet.identifier})` + error);
            }
        });
    }

    _showFirstCircuitAsSelected(idx, circuitSet) {
        if ((idx === 0)) {
            if (circuitSet.circuitMaps[0] !== undefined && circuitSet.circuitMaps[0] !== null) {
                this.showCircuitAsSelected(document.getElementById(circuitSet.circuitMaps[0].circuitDivID),
                    document.getElementById(circuitSet.circuitMaps[0].btnOverlay));
            }
        }
    }

    /**
     * [bar description]
     * @param circuitMap {CircuitMap}
     * @return {string} svg-data
     */
    async setupSpecificCircuitSelector(circuitMap) {
        /** @type {HTMLElement} */
        const circuitDiv = document.getElementById(circuitMap.circuitDivID);
        /** @type {HTMLElement} */
        const startBtn = document.getElementById(circuitMap.btn);
        /** @type {HTMLElement} */
        const btnOverlay = document.getElementById(circuitMap.btnOverlay);

        // Fill div with svg
        try {
            let svgData = await circuitMap.svgData()

            svgData = setSvgWidthTo(svgData, "100%");
            svgData = setSvgColorMode(svgData);
            circuitDiv.innerHTML = svgData;
            this.addVoltFreqOverlay(circuitDiv, circuitMap);
            hideSvgArrows(circuitDiv);
            hideLabels(circuitDiv);

            // Setup specific circuit in overview modal
            this.setupOverviewModalCircuit(circuitMap, circuitDiv);

            this.setupSelectionCircuit(circuitDiv, startBtn, btnOverlay);
            // Disable start buttons for all selector groups except quickstart when pyodide is not ready
            if (circuitMap.selectorGroup !== window.definitions.selectorIDs.quickstart) {
                if (!state.pyodideReady) {
                    startBtn.disabled = true;
                } else {
                    startBtn.style.backgroundColor = colors.keyYellow;
                }
            } else {
                startBtn.style.backgroundColor = colors.keyYellow;
            }
            startBtn.addEventListener("click", () =>
                this.circuitSelectorStartButtonPressed(circuitMap));
        } catch (error) {
            console.trace(error)
            console.error(`Error loading ${circuitMap.overViewSvgFile}:`, error);
            showMessage(error, "error", false);
            pushErrorEventMatomo(errorActions.loadingOverviewError, `(${circuitMap.selectorGroup})` + error);
        }
    }

    enableStartBtns() {
        let startBtns = document.getElementsByClassName("circuitStartBtn");
        for (const startBtn of startBtns) {
            startBtn.disabled = false;
        }
        startBtns = document.getElementsByClassName("circuitStartBtnModal");
        for (const startBtn of startBtns) {
            startBtn.disabled = false;
        }
    }

    addVoltFreqOverlay(circuitDiv, circuitMap) {
        // Add voltage and frequency overlay for R, L, C and mixed Circuits
        if ([window.definitions.selectorIDs.quickstart, window.definitions.selectorIDs.symbolic, window.definitions.selectorIDs.wheatstone].includes(circuitMap.selectorGroup)){
            // nothing here
        } else {
            if (circuitMap.frequency === undefined || circuitMap.frequency === null) {
                circuitDiv.insertBefore(this.createVoltOverlay(circuitMap), circuitDiv.firstChild);
            } else {
                circuitDiv.insertBefore(this.createVoltFreqOverlay(circuitMap), circuitDiv.firstChild);
            }
        }
    }

    createVoltOverlay(circuitMap) {
        let div = document.createElement("div");
        div.id = `${circuitMap.btnOverlay}-volt-freq`;
        div.classList.add("volt-freq-overlay");
        div.innerHTML = `<p style="color: ${colors.currentForeground}; position:absolute; top:20px; right: 0; ">${circuitMap.voltage}</p>`;
        return div;
    }

    createVoltFreqOverlay(circuitMap) {
        let div = document.createElement("div");
        div.id = `${circuitMap.btnOverlay}-volt-freq`;
        div.classList.add("volt-freq-overlay");
        div.innerHTML = `<p style="color: ${colors.currentForeground}; position:absolute; top:20px; right: 0; ">${circuitMap.voltage}</p>
                         <p style="color: ${colors.currentForeground}; position:absolute; top:40px; right: 0; ">${circuitMap.frequency}</p>`;
        return div;
    }

    setupOverviewModalCircuit(circuitMap, circuitDiv) {
        if (circuitMap.selectorGroup !== window.definitions.selectorIDs.quickstart) {
            let gridElement;
            let overviewStartBtn;
            let modal;

            gridElement = document.getElementById(`${circuitMap.circuitDivID}-overviewModal`);
            overviewStartBtn = document.getElementById(`${circuitMap.btn}-modalBtn`);
            modal = document.getElementById(`${circuitMap.selectorGroup}-${this.prefix}overviewModal`);

            gridElement.innerHTML = circuitDiv.innerHTML;  // copy svg without arrows to modal
            if (!state.pyodideReady) {
                overviewStartBtn.disabled = true;
            }
            overviewStartBtn.addEventListener("click", () => {
                // we need the bootstrap modal instance in order to close it
                var modalInstance = bootstrap.Modal.getInstance(modal) || new bootstrap.Modal(modal);
                modalInstance.hide();
                this.circuitSelectorStartButtonPressed(circuitMap);
            });
        }
    }

    resetSelectorSelections(circuitSet) {
        for (const circuit of circuitSet) {
            this.resetSelection(circuit);
        }
    }

    setupNextAndPrevButtons(circuitSet) {
        let next;
        let prev;

        next = document.getElementById(`${circuitSet.identifier}${this.prefix}-next-btn`);
        prev = document.getElementById(`${circuitSet.identifier}${this.prefix}-prev-btn`);

        if (!(next && prev)) return  // not all carusels need all selectors -> cant find all next and prev elements

        next.addEventListener("click", () => {
            this.resetSelectorSelections(circuitSet.circuitMaps);
        })
        prev.addEventListener("click", () => {
            this.resetSelectorSelections(circuitSet.circuitMaps);
        })
    }

    hideNextAndPrevButtons(circuitSet) {
        let next;
        let prev;

        next = document.getElementById(`${circuitSet.identifier}${this.prefix}-next-btn`);
        prev = document.getElementById(`${circuitSet.identifier}${this.prefix}-prev-btn`);

        if (next !== null && prev !== null) {
            next.hidden = true;
            prev.hidden = true;
        }
    }

    /**
     * sets the circuitMap passed as the current in the state object and starts the according simplifier page (
     * stepwise, wheatstone, kirchhoff ...
     * @param circuitMap {CircuitMap}
     * */
    async circuitSelectorStartButtonPressed(circuitMap) {
        // this clears the container for each of the simplifier pages
        SimplifierPage.clear();

        state.currentCircuitMap = circuitMap;
        state.pictureCounter = 0;
        state.allValuesMap = new Map();

        if (circuitMap.selectorGroup === window.definitions.selectorIDs.kirchhoff) {
            pageManager.pages.newKirchhoffPage.reset()
            pageManager.changePage(pageManager.pages.newKirchhoffPage, true);
        }
        else if (circuitMap.selectorGroup === window.definitions.selectorIDs.wheatstone) {
            if (state.currentCircuitFromUserZip) {
                state.options = getWheatstoneValues();
            }
            pageManager.pages.newWheatstonePage.reset()
            pageManager.changePage(pageManager.pages.newWheatstonePage, true); //TODO isUserCircuit, change state.options or work on concept how to use user values, ...
        }
        else if (circuitMap.selectorGroup === window.definitions.selectorIDs.magnetic) {
            pageManager.pages.newMagneticPage.reset()
            pageManager.changePage(pageManager.pages.newMagneticPage, true)
        }
        else {
            pageManager.pages.newStepwisePage.reset();
            pageManager.changePage(pageManager.pages.newStepwisePage, true);
        }
    }

    showCircuitAsSelected(circuit, btnOverlay) {
        circuit.style.borderColor = colors.keyYellow;
        circuit.style.opacity = "0.5";
        btnOverlay.style.display = "block";
        if (!(btnOverlay.id.includes(window.definitions.selectorIDs.quickstart)
            || btnOverlay.id.includes(window.definitions.selectorIDs.symbolic)
            || btnOverlay.id.includes(window.definitions.selectorIDs.wheatstone))) {
            let overlay = document.getElementById(`${btnOverlay.id}-volt-freq`);
            if (overlay) overlay.style.opacity = "0.5";
        }
    }
    showCircuitAsUnselected(circuit, btnOverlay) {
        circuit.style.borderColor = colors.currentForeground;
        circuit.style.opacity = "1";
        btnOverlay.style.display = "none";
        if (!(btnOverlay.id.includes(window.definitions.selectorIDs.quickstart)
            || btnOverlay.id.includes(window.definitions.selectorIDs.symbolic)
            || btnOverlay.id.includes(window.definitions.selectorIDs.wheatstone))) {
            let overlay = document.getElementById(`${btnOverlay.id}-volt-freq`);
            if (overlay) overlay.style.opacity = "1";
        }
    }

    setupSelectionCircuit(circuit, startBtn, startBtnOverlay) {
        circuit.addEventListener("click", () => {this.showCircuitAsSelected(circuit, startBtnOverlay)})
        startBtnOverlay.addEventListener("click", () => {this.showCircuitAsUnselected(circuit, startBtnOverlay)})
    }

    resetSelection(circuitMap) {
        const circuit = document.getElementById(circuitMap.circuitDivID);
        const overlay = document.getElementById(circuitMap.btnOverlay);
        circuit.style.borderColor = colors.currentForeground;
        circuit.style.opacity = "1";
        overlay.style.display = "none";
        if (!((circuitMap.selectorGroup === window.definitions.selectorIDs.quickstart) || (circuitMap.selectorGroup === window.definitions.selectorIDs.symbolic))) {
            document.getElementById(`${circuitMap.btnOverlay}-volt-freq`).style.opacity = "1";
        }
    }

    showFinishedSelectorAnimation(identifier) {
        const container = document.createElement("div");
        container.style.position = "fixed";
        container.style.top = "50%";
        container.style.left = "50%";
        container.style.transform = "translate(-50%, -50%)";
        container.style.zIndex = "9999";
        container.style.display = "flex";
        container.style.flexDirection = "column";
        container.style.alignItems = "center";
        container.style.pointerEvents = "none";
        container.style.opacity = "0";
        container.style.transition = "opacity 1s ease";
        container.style.padding = "100%"; // full screen blurred
        container.style.backdropFilter = "blur(10px)";

        const star = document.createElement("div");
        star.innerHTML = `<svg id="star-svg" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" height="250px" viewBox="0 -0.5 33 33" version="1.1">
                            <!-- Uploaded to: SVG Repo, www.svgrepo.com, Generator: SVG Repo Mixer Tools -->
                            <title>star</title>
                            <desc>Created with Sketch.</desc>
                            <defs></defs>
                            <g id="Vivid.JS" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
                                <g id="Vivid-Icons" transform="translate(-903.000000, -411.000000)" fill="#FFC107">
                                    <g id="Icons" transform="translate(37.000000, 169.000000)">
                                        <g id="star" transform="translate(858.000000, 234.000000)">
                                            <g transform="translate(7.000000, 8.000000)" id="Shape">
                                                <polygon points="27.865 31.83 17.615 26.209 7.462 32.009 9.553 20.362 0.99 12.335 12.532 10.758 17.394 0 22.436 10.672 34 12.047 25.574 20.22"></polygon>
                                            </g>
                                        </g>
                                    </g>
                                </g>
                            </g>
                        </svg>`;

        const text = document.createElement("div");
        text.textContent = languageManager.currentLang.selector.selectorHeadings[identifier];
        text.style.fontSize = "48px";
        text.style.color = colors.currentHeadingsForeground;
        text.style.fontWeight = "bold";
        text.style.marginTop = "20px";
        text.style.position = "absolute";
        text.style.top = "60%";

        // Append elements to container
        container.appendChild(star);
        container.appendChild(text);
        document.body.appendChild(container);

        // Fade in
        setTimeout(() => {
            container.style.opacity = "1";
        }, 250);

        // Fade out
        setTimeout(() => {
            container.style.opacity = "0";
        }, 3000);

        // Remove
        setTimeout(() => {
            container.remove();
        }, 4000);

        let duration = 3;

        let end = Date.now() + (duration * 1000 - 500); // Just a bit shorter :)
        let confettiColors = ['#ffc107', '#ffc107'];

        (function frame() {
            confetti({
                particleCount: 2,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: confettiColors
            });
            confetti({
                particleCount: 2,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: confettiColors
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());

        // Check if this was the last selector
        this.checkAllDone();
    }

    checkAllDone() {
        let allDone = true;
        for (let circuitSet of this.circuitSets) {
            if (circuitSet.identifier === window.definitions.selectorIDs.quickstart) continue;
            let doneCircuits = storageManager.circuitsDone.loadValue(circuitSet.identifier);
            if (circuitSet.identifier === window.definitions.selectorIDs.wheatstone) {
                // Check options
                if (doneCircuits.length < state.options.length) {
                    allDone = false;
                    break;
                }
            } else {
                // Rest of the circuit sets
                if (doneCircuits.length < circuitSet.circuitMaps.length) {
                    allDone = false;
                    break;
                }
            }
        }
        if (allDone) {
            if (document.readyState === "loading") {
                window.addEventListener("DOMContentLoaded", () => {
                    this.addSmoothStarsOverLogo();
                });
            } else {
                this.addSmoothStarsOverLogo();
            }
        }
    }

    addSmoothStarsOverLogo() {
        const logo = document.getElementById("nav-logo");

        const wrapper = document.createElement("span");
        wrapper.id = "smooth-stars-wrapper";
        wrapper.style.position = "relative";
        wrapper.style.display = "inline-block";
        logo.parentNode.insertBefore(wrapper, logo);
        wrapper.appendChild(logo);

        function createStar() {
            const star = document.createElement("span");
            star.textContent = Math.random() > 0.5 ? "✦" : "★";

            const size = Math.random() * 6 + 6;
            const duration = Math.random() * 1000 + 1500;

            const x = Math.random() * wrapper.offsetWidth;
            const startY = wrapper.offsetHeight - 2;

            // horizontale Verschiebung zufällig ±10px
            const horizontalShift = (Math.random() - 0.5) * 20; // von -10 bis +10 px

            Object.assign(star.style, {
                position: "absolute",
                left: `${x}px`,
                top: `${startY}px`,
                fontSize: `${size}px`,
                color: "#ffc107",
                opacity: 0,
                pointerEvents: "none",
                zIndex: 0,
                transform: "translateX(0px) translateY(0px) scale(0.5)",
                transition: `opacity ${duration * 0.3}ms ease-in, transform ${duration}ms ease-out`
            });

            wrapper.appendChild(star);

            // Animation starten: opacity auf 1, vertikal + horizontal verschieben, skalieren
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    star.style.opacity = 1;
                    star.style.transform = `translateX(${horizontalShift}px) translateY(-40px) scale(1)`;
                });
            });

            // Fade-out starten kurz vor Ende, opacity runter, transform bleibt gleich
            setTimeout(() => {
                star.style.opacity = 0;
            }, duration * 0.8);

            // Entfernen
            setTimeout(() => {
                star.remove();
            }, duration);
        }

        setInterval(() => {
            createStar();
        }, 700);
    }

    updateColor(){
        let selectorDiv = document.getElementById(this.id)
        let items = selectorDiv.querySelectorAll(".accordion-item");
        this.#updateColor(items)
        items = selectorDiv.querySelectorAll(".carousel-item");
        this.#updateSvgs(items)
    }

    updateLang(usedAccordionHeadings){
        if (usedAccordionHeadings) {
            // Accordion headings
            for (let i = 0; i < usedAccordionHeadings.length; i++) {
                const accBtn = document.getElementById(`${usedAccordionHeadings[i].identifier}-${this.prefix}acc-btn`);
                if (accBtn) {
                    accBtn.innerHTML = languageManager.currentLang.selector.selectorHeadings[usedAccordionHeadings[i].identifier];
                }
            }
            let accordion = document.getElementById(this.id);
            for (let i = 0; i < usedAccordionHeadings.length; i++) {
                let overviewModalBtn = accordion.querySelector(`#${usedAccordionHeadings[i].identifier}-${this.prefix}overviewModalBtn`);
                if (overviewModalBtn) {
                    overviewModalBtn.innerHTML = languageManager.currentLang.selector.overviewModalBtn;
                }
            }
        }
    }

    /** @param items {NodeListOf<HTMLElement>} */
    #updateColor(items){
        for (let item of items){
            //update heading of selector accordion
            let header = item.querySelector(".accordion-header");
            header.style.backgroundColor = colors.currentBsBackground;
            let btn = item.querySelector(".accordion-button")
            btn.style.color = colors.currentHeadingsForeground;
            btn.style.background = colors.currentBsBackground;
            //update body of heading accordion
            let body = item.querySelector(".accordion-body");
            body.style.backgroundColor = colors.currentBsBackground;
            let overviewBtn = body.querySelector(".btn.my-1.btn-primary.modalOverviewBtn")
            overviewBtn.style.color = colors.currentHeadingsForeground;
            overviewBtn.style.borderColor = colors.currentHeadingsForeground;

        }
    }

    /** @param items {NodeListOf<HTMLElement>} */
    #updateSvgs(items){
        for (let item of items){
            let svg = item.querySelector("svg")
            svg.innerHTML = svg.innerHTML.replaceAll(colors.getOldSvgForegroundColor, colors.currentForeground);

            let overlay = item.querySelector(".svg-selector")
            overlay.style.borderColor = colors.currentForeground;

            let voltOverlays = document.querySelectorAll(".volt-freq-overlay p");
            for (let p of voltOverlays) {
                p.style.color = colors.currentForeground;
            }
        }
    }
}



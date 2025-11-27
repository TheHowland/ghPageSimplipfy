// *********************************************************************************************************************
// ****************************** Bundle: src\scripts\applications\common\gamification.js ******************************
// *********************************************************************************************************************
async function generateMultipleChoiceEquations(eqs) {
    let nextElementList = document.querySelector('#nextElementsContainer ul');
    nextElementList.innerHTML = languageManager.currentLang.kirchhoff.chooseCorrectEquation;

    eqs = eqs.map((eq, index) => ({
        equation: eq,
        isCorrect: index === 0 // always the correct equation at position 0
    }));

    shuffleArray(eqs);

    for (let [i, {equation, isCorrect}] of eqs.entries()) {
        let choice = document.createElement('li');
        choice.innerHTML = `
        <div class="form-check d-flex justify-content-center" style="gap: 5px">
            <input class="form-check-input" type="checkbox" id="option${i}" value="${isCorrect ? '1' : '0'}">
            <label class="form-check-label equation" for="option${i}">\\(${equation}\\)</label>
        </div>`;
        nextElementList.appendChild(choice);
    }
    await MathJax.typesetPromise();
}

function subtract1Live() {
    /*
    if (!state.gamification) return;

    let lives = document.getElementById("lives");
    state.lives = state.lives - 1;
    showBrokenHeart();
    lives.innerHTML = state.lives.toString();

    if (state.lives === 0) {
        setTimeout(() => {
            let msg = document.getElementById("alert-msg");
            if (msg !== null) {
                // for the error message that created the live subtraction
                msg.remove();
                document.removeEventListener("click", removeMsgHandler);
            }
            if (state.extraLiveUsed) {
                let modal = document.getElementById("gameOverModal");
                let modalInstance = bootstrap.Modal.getInstance(modal) || new bootstrap.Modal(modal);
                modalInstance.show();
            } else {
                setupModalQuestions();
                let modal = document.getElementById("extraLiveModal");
                let modalInstance = bootstrap.Modal.getInstance(modal) || new bootstrap.Modal(modal);
                modalInstance.show();
            }
        },0);

        document.getElementById("check-btn").classList.add("disabled");
        let cb1 = document.getElementById("option0");
        let cb2 = document.getElementById("option1");
        let cb3 = document.getElementById("option2");
        for (let cb of [cb1, cb2, cb3]) {
            if (cb !== null) cb.disabled = true;
        }
        let resetBtn = document.getElementById("reset-btn");
        if (resetBtn.classList.contains("disabled")) {
            resetBtn.classList.remove("disabled");
        }
    }
    */
}

function setupModalQuestions() {
    let questionParagraph = document.getElementById("extra-live-question");
    // Choose question
    // TODO random question
    let set = languageManager.currentLang.q1;

    let question = set.q;
    let answers = set.a;
    shuffleArray(answers);

    questionParagraph.innerHTML = question;

    let answerBox1 = document.getElementById("saveLive1");
    let answerBox2 = document.getElementById("saveLive2");
    let answerBox3 = document.getElementById("saveLive3");
    let answerBox4 = document.getElementById("saveLive4");
    for (let [i, eq] of [answerBox1, answerBox2, answerBox3, answerBox4].entries()) {
        eq.style.margin = "5px";
        eq.style.padding = "10px";
        eq.style.border = `1px solid ${colors.currentForeground}`;
        eq.style.borderRadius = "5px";
        eq.style.color = colors.currentForeground;
        eq.innerHTML = answers[i][0];
        eq.value = answers[i][1];

        eq.addEventListener("click", () => {
            if (eq.value === 1) {
                eq.style.border = `1px solid ${colors.keyYellow}`;
                eq.style.backgroundColor = colors.keyYellow;
                eq.style.color = colors.currentBackground;
                let img = document.getElementById("extra-live-mascot-img");
                img.src = "./src/resources/mascot/smiling.svg";
                img.style.transform = "rotate(-6deg)";
                let lives = document.getElementById("lives");
                state.lives = 1;
                lives.innerHTML = state.lives.toString();
                let modal = document.getElementById("extraLiveModal");
                let modalInstance = bootstrap.Modal.getInstance(modal);
                setTimeout(() => {
                    modalInstance.hide();
                }, 750);
                let checkBtnParallel = document.getElementById("check-btn-parallel");
                if (checkBtnParallel.classList.contains("disabled")) {
                    checkBtnParallel.classList.remove("disabled");
                }
                let checkBtnSeries = document.getElementById("check-btn-series");
                if (checkBtnSeries.classList.contains("disabled")) {
                    checkBtnSeries.classList.remove("disabled");
                }
                let checkBtn = document.getElementById("check-btn");
                if (checkBtn.classList.contains("disabled")) {
                    checkBtn.classList.remove("disabled");
                }
                state.extraLiveUsed = true;
            } else {
                eq.style.border = "1px solid #888";
                eq.style.color = "#888";
            }
        }, { once : true});
    }
}

function addLivesField() {
    let live = document.getElementById("lives");
    if (live === null) {
        let logo = document.getElementById("nav-logo");
        logo.hidden = true;
        let nav = document.getElementById("navbarSupportedContent");
        let heartDiv = document.createElement("div");
        heartDiv.id = "heart-container";
        heartDiv.innerHTML = `<svg id='hearts' xmlns=\"http://www.w3.org/2000/svg\" shape-rendering=\"geometricPrecision\" text-rendering=\"geometricPrecision\" image-rendering=\"optimizeQuality\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" viewBox=\"0 0 512 456.079\"><path fill=\"${colors.keyYellow}\" d=\"M253.647 83.481c130.392-219.054 509.908 65.493-.512 372.598-514.787-328.94-101.874-598.694.512-372.598z\"/><path fill=\"#F4B34A\" d=\"M344.488 10.579c146.33-39.079 316.839 185.127-65.021 429.133C561.646 215.547 470.393 36.15 344.488 10.579zM121.413.645C170.08-4.2 221.438 18.567 250.749 77.574a201.544 201.544 0 013.537 11.587c10.541 34.29.093 49.643-12.872 50.552-18.137 1.271-20.216-14.851-24.967-27.643C192.689 48.096 158.774 12.621 116.43 1.862c1.653-.434 3.315-.84 4.983-1.217z\"/><path fill=\"#FBE393\" d=\"M130.558 35.501c-42.657-4.246-87.652 23.898-99.173 66.067-7.868 25.593-.07 37.052 9.607 37.73 13.537.949 15.088-11.084 18.635-20.632 17.732-47.748 43.045-74.226 74.65-82.256a107.173 107.173 0 00-3.719-.909z\"/></svg>`;
        let heart = heartDiv.firstChild;
        heart.style.height = "15px";
        let lives = document.createElement("span");
        lives.id = "lives";
        lives.style.color = colors.currentForeground;
        lives.innerHTML = state.lives.toString();
        lives.style.fontFamily = "Roboto Condensed";
        lives.style.fontSize = "large";
        lives.style.fontWeight = "bold";
        lives.style.paddingLeft = "5px";
        lives.style.paddingTop = "5px";
        heartDiv.appendChild(lives);
        nav.insertAdjacentElement("beforebegin", heartDiv);
    } else {
        live.innerHTML = state.lives.toString();
    }
}

function showBrokenHeart() {
    // Create overlay in middle of the visible screen
    let hearts = document.getElementById("hearts");
    let overlay = document.createElement("div");
    overlay.style.position = "fixed";
    overlay.style.top = hearts.getBoundingClientRect().top + "px";
    overlay.style.left = hearts.getBoundingClientRect().left + "px";
    overlay.style.zIndex = "2000";
    overlay.innerHTML = `<svg xmlns=\"http://www.w3.org/2000/svg\" shape-rendering=\"geometricPrecision\" text-rendering=\"geometricPrecision\" image-rendering=\"optimizeQuality\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" viewBox=\"0 0 512 446.552\"><path fill=\"${colors.keyYellow}\" d=\"M274.352 55.023c142.916-160.902 456.84 102.665-4.677 390.935l3.115-65.418 31.764-47.077c2.92-4.337 3.598-10.039 1.291-15.155L258.8 214.786l45.415-56.166c3.296-4.106 4.434-9.784 2.507-15.098l-32.37-88.499zm-35.95 391.529c-481.053-317.395-103.859-575.206 7.958-377.206l27.999 76.552-45.933 56.8c-3.805 4.734-4.398 11.011-2.078 16.201l47.41 104.324-29.303 43.414a15.556 15.556 0 00-2.671 8.917l-3.382 70.998z\"/><path fill=\"#F4B34A\" d=\"M121.349.632c46.356-4.613 95.153 15.818 125.022 68.746l9.84 26.902 17.709 48.533c-34.378 2.414-53.845-26.353-65.657-52.676-23.124-51.495-54.164-80.699-91.898-90.285 1.654-.435 3.316-.841 4.984-1.22zM344.485 10.57c146.37-39.089 316.925 185.178-65.038 429.25C561.702 215.594 470.424 36.148 344.485 10.57z\"/><path fill=\"#FBE393\" d=\"M130.498 35.5c-42.67-4.248-87.676 23.904-99.2 66.084-7.87 25.6-.07 37.062 9.609 37.741 13.541.948 15.093-11.087 18.64-20.638 17.737-47.761 43.057-74.246 74.671-82.279a108.342 108.342 0 00-3.72-.908z\"/></svg>`;
    let svg = overlay.querySelector("svg");
    svg.style.height = "17px";
    // Ease in display of overlay
    overlay.style.opacity = "0";
    overlay.style.transition = "opacity 0.1s ease-in, transform 1s ease-in-out, scale 1s ease-in-out";
    document.body.appendChild(overlay);
    // Fade-in-Effect
    setTimeout(() => {
        overlay.style.opacity = "1";
    }, 50);

    setTimeout(() => {
        overlay.style.transition = "opacity 1s ease-in, transform 1s ease-in-out, scale 1s ease-in-out";
        overlay.style.transform = "translate(-400%, 400%) scale(5)";
        overlay.style.opacity = "0";
    }, 250);

    setTimeout(() => {
        overlay.remove();
    }, 2500);
}

function shuffleArray(array) {
    let currentIndex = array.length;
    // While there remain elements to shuffle...
    while (currentIndex !== 0) {
        // Pick a remaining element...
        let randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        // And swap it with the current element.
        [array[currentIndex], array[randomIndex]] = [
            array[randomIndex], array[currentIndex]];
    }
}

// The idea behind the variation is Skinner's variable ratio reinforcement which should make
// the whole process more exciting and less predictable.
// definitelyShowConfetti allows to disable the variation, e.g. for testing purposes or the tutorial
function showVariableConfetti(definitelyShowConfetti = true) {
    // Only show confetti about 30% of the time
    if (!definitelyShowConfetti && (Math.random() > 0.3)) return;
    confetti({
        particleCount: 150,
        angle: 90,
        spread: 60,
        scalar: 0.8,
        origin: { x: 0.5, y: 1}
    });
}

function speedModeTimeoutHandler() {
    // disable check btn
    let checkBtnParallel = document.getElementById("check-btn-parallel");
    checkBtnParallel?.classList.add("disabled");
    let checkBtnSeries = document.getElementById("check-btn-series");
    checkBtnSeries?.classList.add("disabled");
    let checkBtn = document.getElementById("check-btn");
    checkBtn?.classList.add("disabled");
    // Show message
    setTimeout(() => {showMessage(languageManager.currentLang.alerts.speedModeTooSlow, "warning")}, 0);
    let speedModeBar = document.getElementById("speedModeBar");
    speedModeBar?.remove();
    setTimeout(() => {
        state.selectedElements = [];
        SimplifierPage.clear();
        SimplifierPage.resetSolvers()
        if (state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.kirchhoff) {
            pageManager.pages.newKirchhoffPage.reset();
            state.solvers.kirchhoff.reset();
        }
        pageManager.changePage(pageManager.pages.newSelectPage)
    }, 1000);

}

function addSpeedModeTimeBar(duration, onComplete) {
    const contentCol = document.getElementById("content-col");
    const div = document.createElement("div");
    div.id = "speedModeBar";
    div.style.height = "5px";
    div.style.position = "fixed";
    div.style.zIndex = "5000";
    div.style.width = "100%";
    div.style.left = "50%";
    div.style.top = "56px"; // Directly beneath fixed navbar
    div.style.transform = "translateX(-50%)";
    div.style.backgroundColor = colors.keyYellow;
    let navbar = document.getElementById("navbar");
    navbar.insertAdjacentElement("beforebegin", div);

    const containerWidth = contentCol.offsetWidth;
    const start = performance.now();

    state.speedMode = {
        startTime: start,
        duration: duration,
        div: div,
        requestId: null,
        onComplete: onComplete
    };

    function animate(now) {
        const elapsed = now - state.speedMode.startTime;
        const progress = Math.min(elapsed / state.speedMode.duration, 1);
        const newWidth = containerWidth * (1 - progress);
        state.speedMode.div.style.width = newWidth + "px";

        if (progress < 1) {
            state.speedMode.requestId = requestAnimationFrame(animate);
        } else {
            state.speedMode.requestId = null;
            if (state.speedMode.onComplete) state.speedMode.onComplete();
        }

        const timeLeft = state.speedMode.duration - elapsed;
        if (timeLeft <= 2750) {
            const cycleTime = 1000;
            const redPhase = 250;
            const cyclePosition = timeLeft % cycleTime;

            const isRed = cyclePosition <= redPhase;
            state.speedMode.div.style.backgroundColor = isRed ? "#ff3333" : colors.keyYellow;
        } else {
            state.speedMode.div.style.backgroundColor = colors.keyYellow;
        }
    }

    state.speedMode.requestId = requestAnimationFrame(animate);
}

function stopSpeedModeTimer() {
    if (state.speedMode?.requestId) {
        cancelAnimationFrame(state.speedMode.requestId);
        state.speedMode.requestId = null;
    }

    if (state.speedMode?.div) {
        state.speedMode.div.remove();
        state.speedMode.div = null;
    }

    state.speedMode = null;
}

function pauseSpeedMode() {
    if (!state.speedMode || state.speedMode.paused) return;

    state.speedMode.paused = true;
    cancelAnimationFrame(state.speedMode.requestId);

    const now = performance.now();
    return now - state.speedMode.startTime;
}

function resumeSpeedMode() {
    if (!state.speedMode || !state.speedMode.paused) return;

    const containerWidth = document.getElementById("content-col").offsetWidth;
    state.speedMode.startTime = performance.now();
    state.speedMode.paused = false;

    function animate(now) {
        if (state.speedMode.paused) return;

        const elapsed = now - state.speedMode.startTime;
        const progress = Math.min(elapsed / state.speedMode.remaining, 1);
        const newWidth = containerWidth * (1 - progress);
        state.speedMode.div.style.width = newWidth + "px";

        if (progress < 1) {
            state.speedMode.requestId = requestAnimationFrame(animate);
        } else {
            state.speedMode.requestId = null;
            if (state.speedMode.onComplete) state.speedMode.onComplete();
        }

        const timeLeft = state.speedMode.remaining - elapsed;
        if (timeLeft <= 2750) {
            const cycleTime = 1000;
            const redPhase = 250;
            const cyclePosition = timeLeft % cycleTime;
            const isRed = cyclePosition <= redPhase;
            state.speedMode.div.style.backgroundColor = isRed ? "#ff3333" : colors.keyYellow;
        } else {
            state.speedMode.div.style.backgroundColor = colors.keyYellow;
        }
    }

    state.speedMode.requestId = requestAnimationFrame(animate);
}

function resetLives() {
    if (!state.gamification) return;

    state.lives = 3;
    state.extraLiveUsed = false;
    let lives = document.getElementById("lives");
    if (lives !== null) {
        lives.innerHTML = state.lives.toString();
    }
}

function resetExtraLiveModal() {
    if (state.gamification) {
        let img = document.getElementById("extra-live-mascot-img");
        img.src = "./src/resources/mascot/sad.svg";
        img.style.transform = "rotate(6deg) scale(0.5)";
        let eq1 = document.getElementById("saveLive1");
        let eq2 = document.getElementById("saveLive2");
        let eq3 = document.getElementById("saveLive3");
        let eq4 = document.getElementById("saveLive4");
        for (let eq of [eq1, eq2, eq3, eq4]) {
            eq.style.border = `1px solid ${colors.currentForeground}`;
            eq.style.backgroundColor = "transparent";
            eq.style.color = colors.currentForeground;
            eq.value = 0;
        }
    }
}




// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\applications\common\helpers.js ********************************
// *********************************************************************************************************************
function showWaitingNote() {
    const note = document.getElementById("progress-bar-note");
    note.style.color = colors.currentForeground;
    note.innerHTML = languageManager.currentLang.selector.selectorWaitingNote;
    return note;
}

function disableStartBtnAndSimplifierLink() {
    document.getElementById("nav-select").classList.add("disabled");
    document.getElementById("start-button").classList.add("disabled");
    document.getElementById("start-button").style.animation = "";
}

/**
 * Get all elements (V1, R1, C2, L3, Z4, ...) from the SVG container
 * These elements will get an event listener to be clickable
 * @param svgContainer {HTMLDivElement}
 * @returns {Array<SVGElement>}
 */
function getElementsFromSvgContainer(svgContainer) {
    const pathElements = svgContainer.querySelectorAll('path');
    return Array.from(pathElements).filter(path =>
        (path.getAttribute('class') !== 'na')
        && (path.getAttribute('class') !== null)
        && (path.getAttribute('class') !== 'undefined')
        && (!path.getAttribute('class').includes("arrow")));
}

function getClassAndEmoji(prio) {
    let bootstrapAlert;
    let emoji;
    if (prio === "only2") {
        emoji = window.definitions.onlyChoose2Emojis[Math.floor(Math.random() * window.definitions.onlyChoose2Emojis.length)];
        bootstrapAlert = "warning";
    } else if (prio === "warning") {
        emoji = window.definitions.badEmojis[Math.floor(Math.random() * window.definitions.badEmojis.length)];
        bootstrapAlert = "warning";
    } else if (prio === "success") {
        emoji = window.definitions.goodEmojis[Math.floor(Math.random() * window.definitions.goodEmojis.length)];
        bootstrapAlert = "success";
    } else if (prio === "info") {
        emoji = "";
        bootstrapAlert = "secondary";
    } else if (prio === "danger" || prio === "error") {
        emoji = "";
        bootstrapAlert = "danger";
    } else {
        emoji = "";
        bootstrapAlert = "secondary";
    }
    return {bootstrapAlert, emoji};
}

function createAlert(bootstrapAlert, id = "alert-msg") {
    const msg = document.createElement('div');
    msg.id = id;
    msg.classList.add("alert", `alert-${bootstrapAlert}`);
    msg.style.position = "fixed";
    msg.style.zIndex = "2000";
    msg.style.top = "50%";
    msg.style.left = "50%";
    msg.style.transform = "translate(-50%, -50%)";
    msg.style.width = "90%";
    msg.style.maxWidth = "400px";
    msg.style.textAlign = "center";
    return msg;
}

function removeMsgHandler() {
    let body = document.getElementsByTagName("body")[0];
    let msg = document.getElementById("alert-msg");
    if (document.contains(msg)) {
        body.removeChild(msg);
    }
}

/**
 * @param message {string} message to display
 * @param prio {"warning" | "danger" | "error" | "info"} priority, severity
 * @param autoHide {boolean} true by default, if false message has to be discarded by the user
 * @param id {string} id of the element to use, default is alert-msg
 * */
function showMessage(message, prio = "warning", autoHide = true, id = "alert-msg") {
    let body = document.getElementsByTagName("body")[0];
    let {bootstrapAlert, emoji} = getClassAndEmoji(prio);
    let msg = createAlert(bootstrapAlert, id);

    if (emoji !== "") {
        /** @type {HTMLSpanElement} */
        let emojiSpan = document.createElement('span');
        emojiSpan.style.fontSize = '1.66em';
        emojiSpan.innerHTML = emoji;
        msg.appendChild(emojiSpan);
        msg.appendChild(document.createElement('br'));
    }

    /** @type {HTMLSpanElement} */
    let msgSpan = document.createElement('span');
    if (prio === "error" || prio === "danger") {
        msgSpan.innerHTML = languageManager.currentLang.alerts.error + message;
    } else {
        msgSpan.innerHTML = message;
    }
    msgSpan.style.whiteSpace = "pre-line";
    msg.appendChild(msgSpan);
    body.appendChild(msg);

    // Remove the message when the user clicks anywhere
    if (autoHide) {
        document.addEventListener("click", removeMsgHandler, { once: true });
        // Remove the message after 3 seconds if not clicked already
        setTimeout(() => {
            if (body.contains(msg)) {
                body.removeChild(msg);
            }
        }, 3000);

    } else {
        msg.classList.add("alert-dismissible", "fade", "show");
        const closeButton = document.createElement('button');
        closeButton.classList.add("btn-close");
        closeButton.setAttribute("data-bs-dismiss", "alert");
        closeButton.setAttribute("aria-label", "Close");
        msg.appendChild(closeButton);
    }
}


function setPgrBarTo(percent) {
    let progressBar = document.getElementById("pgr-bar");
    progressBar.style.width = `${percent}%`;
}

function scrollBodyToTop() {
    window.scrollTo(0,0);
}

async function clearSolutionsDir() {
    if (state.pyodideReady) {
        try {
            //An array of file names representing the solution files in the Solutions directory.
            //let solutionFiles = await state.pyodide.FS.readdir(`${conf.pyodide.paths.solutions}`);
            let [status, solutionFiles] = await state.apis.pyodide.readDir(conf.pyodide.paths.solutions);
            solutionFiles.forEach(file => {
                if (file !== "." && file !== "..") {
                    worker.postMessage({action: "unlink", data: {path: `${conf.pyodide.paths.solutions}/${file}`}});
                    //state.pyodide.FS.unlink(`${conf.pyodide.paths.solutions}/${file}`);
                }
            });
        } catch (error) {
            console.trace(error)
            console.log("%cSolutions directory not found or already cleared", "color: gray;");
        }
    }
}

function resetNextElementsTextAndList(nextElementsContainer) {
    const nextElementList = nextElementsContainer.querySelector('ul');
    if (nextElementList) {
        nextElementList.innerHTML = '';
    } else {
        console.warn('nextElementsContainer ul-list not found');
    }
    state.selectedElements = [];
}

function resetHighlightedBoundingBoxes(svgDiv) {
    const boundingBoxes = svgDiv.querySelectorAll('.bounding-box');
    if (boundingBoxes.length > 0) {
        boundingBoxes.forEach(box => box.remove());
    }
}

/** @param circuitSet {CircuitSet} */
function moreThanOneCircuitInSet(circuitSet) {
    return circuitSet.circuitMaps.length > 1;
}

function simplifierPageCurrentlyVisible() {
    return document.getElementById("simplifier-page-container").style.display === "block";
}

function removeLivesAndShowLogo() {
    let logo = document.getElementById("nav-logo");
    logo.hidden = false;
    let heartContainer = document.getElementById("heart-container");
    if (heartContainer !== null) {
        heartContainer.remove();
    }
}

function checkIfSimplifierPageNeedsReset() {
    if (simplifierPageCurrentlyVisible()) {
        // Reset applications
        pageManager.pages.newStepwisePage.reset();
        pageManager.pages.newKirchhoffPage.reset();
        pageManager.pages.newWheatstonePage.reset();
        pageManager.pages.newMagneticPage.reset();

        // Hide dropdown and lives if gamification is enabled
        /*if (state.gamification) {
            removeLivesAndShowLogo();
            state.extraLiveUsed = false;
        }*/
        resetExtraLiveModal();
        document.getElementById("alert-msg")?.remove();
    }
    if (state.gamification) {
        stopSpeedModeTimer();
        let speedModeBar = document.getElementById("speedModeBar");
        speedModeBar?.remove();
    }
    if (state.sessionId) {
        sendEventToDB(circuitActions.Closing);
        // Reset session ID, finished with circuit
        state.sessionId = null;
    }

}

function resetNextElements(svgDiv, nextElementsContainer) {
    resetHighlightedBoundingBoxes(svgDiv);
    resetNextElementsTextAndList(nextElementsContainer);
}

function whenAvailable(name, callback) {
    var interval = 10; // ms
    window.setTimeout(function() {
        if (window[name]) {
            callback(window[name]);
        } else {
            whenAvailable(name, callback);
        }
    }, interval);
}

function modalConfig() {
    // This is to prevent the focus from staying on the modal when it is closed
    document.addEventListener('hide.bs.modal', function (event) {
        if (document.activeElement) {
            document.activeElement.blur();
        }
    });
}

function currentCircuitIsSymbolic() {
    return state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.symbolic;
}

// TODO, currently only the first source is used!
function getSourceVoltageVal() {
    return state.step0Data.sources[0].U.val;
}

function getSourceCurrentVal() {
    return state.step0Data.sources[0].I.val;
}

function getSourceFrequency() {
    return state.step0Data.sources[0].frequency;
}

function sourceIsAC() {
    return getSourceFrequency() !== "0";
}

function updateStartBtnLoadingPgr(newValue) {
    let startBtns = document.getElementsByClassName("circuitStartBtn");
    for (let btn of startBtns) {
        let rounded = Math.floor(newValue);
        //btn.style.background = `linear-gradient(to right, ${colors.keyYellow} ${Math.floor(newValue)}%, gray ${Math.floor(newValue)}%)`;
        //btn.style.backgroundImage = `linear-gradient(to right, ${colors.keyYellow} ${rounded}%, gray ${rounded}%)`;
        let fillLayer = btn.querySelector(".fill-layer");
        if (fillLayer) {
            fillLayer.style.width = `${rounded}%`;
        }
        let stripeOverlay = btn.querySelector(".progress-stripes");
        if (stripeOverlay) {
            stripeOverlay.style.width = `${rounded}%`;
        }
    }
}

function showSpinnerLoadingCircuit() {
    let contentCol = document.getElementById("content-col");
    let spinner = document.createElement("div");
    spinner.id = "loading-spinner";
    spinner.classList.add("spinner-border", "text-warning", "mt-5");
    spinner.setAttribute("role", "status");
    contentCol.appendChild(spinner);
}

function hideSpinnerLoadingCircuit() {
    let contentCol = document.getElementById("content-col");
    let spinner = contentCol.querySelector("#loading-spinner");
    if (spinner) {
        contentCol.removeChild(spinner);
    }
}

function scrollContainerToTop(div) {
    setTimeout(() => {
        const y = div.getBoundingClientRect().top + window.scrollY;

        const navBar = document.getElementById("navbar");
        let offset = navBar.offsetHeight + 2;  // with a little bit of margin

        window.scrollTo({top: y - offset, behavior: "smooth"});
    }, 100);
}

function createNextCircuitButton() {
    let nextCircuitBtn = document.createElement("button");
    nextCircuitBtn.id = "nextCircuitBtn";
    nextCircuitBtn.classList.add("btn", "btn-primary", "mt-3", "mx-auto");
    nextCircuitBtn.style.backgroundColor = colors.keyYellow;
    nextCircuitBtn.style.border = "none";
    nextCircuitBtn.style.color = colors.keyDark;
    nextCircuitBtn.style.width = "fit-content";
    nextCircuitBtn.innerHTML = languageManager.currentLang.simplifier.nextCircuit;

    nextCircuitBtn.addEventListener("click", () => {
        state.currentCircuitMap = state.currentCircuitMap.nextCircuitMap()

        if (state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.kirchhoff) {
            pageManager.pages.newKirchhoffPage.reset();
            pageManager.changePage(pageManager.pages.newKirchhoffPage, true)
        } else {
            pageManager.pages.newStepwisePage.reset();
            pageManager.changePage(pageManager.pages.newStepwisePage, true);
        }
    });
    return nextCircuitBtn;
}

/** @typedef {"volt" | "total"} ParamMapKeys */
/** @typedef {Map<ParamMapKeys, string>} ParamMap */
/** @returns {ParamMap} */
function createParamMap() {
    /** @type {ParamMap} */
    let paramMap = new Map();
    paramMap.set("volt", languageManager.currentLang.simplifier.voltageSymbol);
    paramMap.set("total", languageManager.currentLang.simplifier.totalSuffix);
    return paramMap;
}

function dataURLtoBlob(dataurl) {
    let arr = dataurl.split(','),
        mime = arr[0].match(/:(.*?);/)[1],
        bstr = atob(arr[1]),
        n = bstr.length,
        u8arr = new Uint8Array(n);
    while(n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], {type:mime});
}

function isValidLink(str) {
    let pattern = new RegExp('^(https?:\\/\\/)?'+ // protocol
        '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|'+ // domain name
        '((\\d{1,3}\\.){3}\\d{1,3}))'+ // OR ip (v4) address
        '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*'+ // port and path
        '(\\?[;&a-z\\d%_.~+=-]*)?'+ // query string
        '(\\#[-a-z\\d_]*)?$','i'); // fragment locator
    return !!pattern.test(str);
}

async function startFromQrCode(qrInfo) {
    // hash is something like #sel=selector&net=......
    console.log("Found session ID: " + qrInfo.id);
    state.sessionId = qrInfo.id;
    sendEventToDB(`Scanned QR Code with session ID: ${qrInfo.id}`);

    // Remove hash
    history.replaceState(null, null, window.location.pathname + window.location.search);

    // Decompress netlist
    const netlist = LZString.decompressFromEncodedURIComponent(qrInfo.net);

    setTimeout(() => {showMessage(languageManager.currentLang.toolsPage.QRloadingNote,
        "info", false, "waiting-note-backend")}, 1000);

    // Show loading page, add pyodide progress bar

    let contentCol = document.getElementById("content-col");
    contentCol.innerHTML =
        `<div class="circuitStartBtn mx-auto" style="height: 10px;">
            <div class="fill-layer"></div>
            <div class="progress-stripes"></div>
        </div>`;
    
    // Disable burger navigation
    let btn = document.getElementById("nav-toggler");
    if (btn) {
        btn.disabled = true;
    }
    // Remove event listener from logo by cloning it
    let logo = document.getElementById("nav-logo");
    if (logo) {
        let newLogo = logo.cloneNode(true);
        logo.parentNode.replaceChild(newLogo, logo);
        logo = newLogo; // Update logo variable to the new logo
    }

    // Wait for pyodide to be ready before continuing
    while (!state.pyodideReady) {
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Close Message
    let msg = document.getElementById("waiting-note-backend");
    if (msg) {
        msg.remove();
    }

    // write fileContent to a default file in pyodide
    state.currentCircuitMap = (new CircuitMap()).initForScan(netlist);

    if (qrInfo.sel === pageManager.pages.newStepwisePage.simplifierQRSelector) {
        state.currentCircuitMap.selectorGroup = window.definitions.selectorIDs.simplifier;
    } else if (qrInfo.sel === pageManager.pages.newStepwisePage.kirchhoffQRSelector) {
        state.currentCircuitMap.selectorGroup = window.definitions.selectorIDs.kirchhoff;
    } else {
        console.error("Unknown selector: " + qrInfo.sel);
    }

    await selectorBuilder.circuitSelectorStartButtonPressed(state.currentCircuitMap, window.definitions.mode.qr);
    // Enable burger navigation again
    btn.disabled = false;
    // Add event listener to logo again
    logo.addEventListener("click", () => {
        checkIfSimplifierPageNeedsReset();
        pageManager.pages.newNavigation.close();
        pageManager.changePage(pageManager.pages.newLoadingPage);
    })
}

function saveFinishedCircuitAndUpdateSelectorCounters() {
    let identifier = state.currentCircuitMap.selectorGroup;

    // Handling wheatstone options
    const wheat_key = window.definitions.selectorIDs.wheatstone
    const quick_key = window.definitions.selectorIDs.quickstart
    if (state.currentCircuitMap.selectorGroup === wheat_key) {
        // Add option to storage doneCircuits-wheat
        // Option name = option_{state.currentOption}
        let doneCircuits = storageManager.circuitsDone.loadValue(wheat_key)
        let optionName = `option_${state.currentOption}`;
        if (doneCircuits.includes(optionName)) {
            return; // already finished once
        }
        storageManager.circuitsDone.addValue(wheat_key, optionName);
    } else {
        // Rest of selector groups if not quickstart
        if (state.currentCircuitMap.selectorGroup !== quick_key) {
            // Add circuitfilename to storage doneCircuits-identifier
            let doneCircuits = storageManager.circuitsDone.loadValue(identifier)
            if (doneCircuits.includes(state.currentCircuitMap.circuitFile)) {
                return; // already finished once
            }
            storageManager.circuitsDone.addValue(identifier, state.currentCircuitMap.circuitFile)
        }
    }
    /** @type {SelectionSB} */
    let mainSelector = pageManager.pages.newSelectPage.content.accordion.selector
    mainSelector.updateSelectorCounters()
}

function printHello() {
    console.log(`
             ____ ___ __  __ ____  _     ___ ____  _______   __
            / ___|_ _|  \\/  |  _ \\| |   |_ _|  _ \\|  ___\\ \\ / /
            \\___ \\| || |\\/| | |_) | |    | || |_) | |_   \\ V / 
             ___) | || |  | |  __/| |___ | ||  __/|  _|   | |  
            |____/___|_|  |_|_|   |_____|___|_|   |_|     |_|  `);
}

async function loadFile(src){
    return new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = src;
        s.defer = true; // prevents blocking
        s.onload = () => resolve(src);
        s.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.head.appendChild(s);
    });
}

function extractCommentsAndNetlist(netlist) {
    // options start with a #, should always be in line 1 and be only one line
    let lines = netlist.split("\n");
    let optionsString = "";
    if (lines[0].trim().startsWith("#")) {
        optionsString = lines[0].trim();
        lines.shift(); // remove first line
    }
    let rawNetlist = lines.join("\n").trim().replaceAll("\r", "");
    return [optionsString, rawNetlist];
}

/**
 * executes a function when a value changes to true
 * @param val {function | boolean} wait until val is true
 * @param fn {function} function to execute when val turns true
 * @param interval {int} checking interval in ms, default = 100
 */
function awaitVal(val, fn, interval = 100) {
    return new Promise((resolve, reject) => {
        const timer = setInterval(async () => {
            try {
                const condition = typeof val === "function" ? val() : val;

                if (await condition) { // works with promises & functions
                    clearInterval(timer);

                    const result = fn ? await fn() : undefined;
                    resolve(result);
                }
            } catch (err) {
                clearInterval(timer);
                reject(err);
            }
        }, interval);
    });
}


// *********************************************************************************************************************
// ***************************** Bundle: src\scripts\applications\common\svgManipulation.js ****************************
// *********************************************************************************************************************
function setSvgWidthTo(svgData, width) {
    // Search the string: width="dd.ddddpt"
    let match = svgData.match(/width="(\d*.\d*pt)"/);
    let foundWidth = match[1];   // dd.dddd
    return svgData.replace(foundWidth, width);   // replace dd.ddd with width
}

function showArrows(svgDiv) {
    // Show arrows and symbol labels
    let arrows = svgDiv.querySelectorAll(".arrow");
    for (let arrow of arrows) {
        arrow.style.display = "block";
        if (colors.currentForeground === colors.keyDark) {
            arrow.style.opacity = "1"; // to make them more visible
        }
    }
}

function hideVoltageArrows(svgDiv) {
    let voltageArrows = svgDiv.querySelectorAll(".arrow.voltage-label");
    for (let arrow of voltageArrows) {
        arrow.style.display = "none";
    }
}

function hideItotArrow(svgDiv) {
    let itotArrow = svgDiv.querySelectorAll(`.current-label.arrow.I${languageManager.currentLang.simplifier.totalSuffix}`);
    for (let arrow of itotArrow) {
        arrow.style.display = "none";
    }
}

function showVoltageArrows(svgDiv) {
    let voltageArrows = svgDiv.querySelectorAll(".arrow.voltage-label");
    for (let arrow of voltageArrows) {
        arrow.style.display = "block";
    }
}

function hideCurrentArrows(svgDiv) {
    let currentArrows = svgDiv.querySelectorAll(".arrow.current-label");
    for (let arrow of currentArrows) {
        arrow.style.display = "none";
    }
}

function showCurrentArrows(svgDiv) {
    let currentArrows = svgDiv.querySelectorAll(".arrow.current-label");
    for (let arrow of currentArrows) {
        arrow.style.display = "block";
    }
}

function hideSourceLabel(svgDiv, toHide=["V1"]) {
    for (let label of toHide){
        let sourceLabel = svgDiv.querySelector(`.element-label.${label}`);
        if (sourceLabel !== null) {
            sourceLabel.style.display = "none";
        }
    }
}

function hideElementLabels(svgDiv) {
    let labels = svgDiv.querySelectorAll(".element-label");
    labels.forEach(label => label.style.display = "none");
}

function hideLabels(svgDiv) {
    let labels = svgDiv.querySelectorAll(".element-label");
    labels.forEach(label => label.style.display = "none");
}

function hideSvgArrows(circuitDiv) {
    let arrows = circuitDiv.getElementsByClassName("arrow");
    for (let arrow of arrows) arrow.style.display = "none";
}

class SimplifierSVG {
    /** @type {HTMLDivElement} */
    div
    /** @param svg {string} the svg as a string
     * @param idIdentifier {string} may be empty, id is build like this: svgDiv${idIdentifier}${state.pictureCounter}
     */
    constructor(svg, idIdentifier= "") {
        /** @type {HTMLDivElement} */
        this.div = document.createElement('div');

        this.div.id = `svgDiv${idIdentifier}${state.pictureCounter}`;

        this.div.classList.add("svg-container", "p-2");
        this.div.innerHTML = svg;
        this.setSvgWidthTo(100);
        this.div.style.border = `1px solid ${colors.currentForeground}`;
        this.div.style.borderRadius = "6px";
        this.div.style.width = "350px";
        this.div.style.maxWidth = "350px;";
        this.div.style.position = "relative";
    }

    updateSvg(svgString){
        this.div.innerHTML = svgString;
    }

    /** @returns {HTMLDivElement} returns div element with bootsrap classes set for svg and the inner html of this.svgString */
    get div(){
        return this.div
    }

    /** @param width {int} sets the width in % from 0 to 100 */
    setSvgWidthTo(width) {
        // Search the string: width="dd.ddddpt"
        let svgData = this.div.innerHTML;
        let match = svgData.match(/width="(\d*.\d*pt)"/);
        let foundWidth = match[1];   // dd.dddd
        this.div.innerHTML = svgData.replace(foundWidth, width.toString() + "%"); // replace dd.ddd with width
    }

    updateColor(){
        this.updateSvg(this.div.innerHTML.replaceAll(colors.getOldSvgForegroundColor, colors.currentForeground));
    }

    showArrows() {
        // Show arrows and symbol labels
        let arrows = this.div.querySelectorAll(".arrow");
        for (let arrow of arrows) {
            arrow.style.display = "block";
            if (colors.currentForeground === colors.keyDark) {
                arrow.style.opacity = "1"; // to make them more visible
            }
        }
    }

    hideVoltageArrows() {
        let voltageArrows = this.div.querySelectorAll(".arrow.voltage-label");
        for (let arrow of voltageArrows) {
            arrow.style.display = "none";
        }
    }

    hideItotArrow() {
        let itotArrow = this.div.querySelectorAll(`.current-label.arrow.I${languageManager.currentLang.simplifier.totalSuffix}`);
        for (let arrow of itotArrow) {
            arrow.style.display = "none";
        }
    }

    showVoltageArrows() {
        let voltageArrows = this.div.querySelectorAll(".arrow.voltage-label");
        for (let arrow of voltageArrows) {
            arrow.style.display = "block";
        }
    }

    hideCurrentArrows() {
        let currentArrows = this.div.querySelectorAll(".arrow.current-label");
        for (let arrow of currentArrows) {
            arrow.style.display = "none";
        }
    }

    showCurrentArrows() {
        let currentArrows = this.div.querySelectorAll(".arrow.current-label");
        for (let arrow of currentArrows) {
            arrow.style.display = "block";
        }
    }

    hideSourceLabel(toHide=["V1"]) {
        for (let label of toHide){
            let sourceLabel = this.div.querySelector(`.element-label.${label}`);
            if (sourceLabel !== null) {
                sourceLabel.style.display = "none";
            }
        }
    }

    hideElementLabels() {
        let labels = this.div.querySelectorAll(".element-label");
        labels.forEach(label => label.style.display = "none");
    }

    hideLabels() {
        let labels = this.div.querySelectorAll(".element-label");
        labels.forEach(label => label.style.display = "none");
    }

    hideSvgArrows() {
        let arrows = this.div.getElementsByClassName("arrow");
        for (let arrow of arrows) arrow.style.display = "none";
    }

    fillLabels(){
        fillLabels(this.div);
    }

    increaseLabelFontSize() {
        let labels = this.div.querySelectorAll("text.arrow");
        labels.forEach(label => label.style.fontSize = "20px");
    }

}


// *********************************************************************************************************************
// ******************************* Bundle: src\scripts\applications\tools\liveDrawing.js *******************************
// *********************************************************************************************************************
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


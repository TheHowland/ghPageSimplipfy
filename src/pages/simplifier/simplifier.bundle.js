// *********************************************************************************************************************
// ******************************** Bundle: src\pages\simplifier\kirchhoff\kirchhoff.js ********************************
// *********************************************************************************************************************
// ####################################################################################################################
// #################################### Key function for kirchhoff circuits ###########################################
// ####################################################################################################################

/**
 * This function generates a new voltage step for kirchhoff
 */
async function nextKirchhoffVoltStep() {
    state.pictureCounter++;

    appendKirchhoffValuesToAllValuesMap();

    const {circuitContainer, svgContainer} = setupKirchhoffStep("volt");
    const contentCol = document.getElementById("content-col");

    if (state.pictureCounter === 1) {
        let voltHeading = createVoltHeading();
        contentCol.appendChild(voltHeading);
    }
    contentCol.append(circuitContainer);

    let equationsContainer = createEquationsContainer();
    equationsContainer.appendChild(getEquationsTable(state.voltEquations));
    contentCol.append(equationsContainer);

    const nextElementsContainer = setupNextElementsVoltageLawContainer();

    let arrows = svgContainer.querySelectorAll("text.arrow.voltage-label");
    makeElementsClickableForKirchhoff(svgContainer, nextElementsContainer, arrows, "volt");
    prepareNextElementsContainer(contentCol, nextElementsContainer);
    await MathJax.typesetPromise();

    if (state.gamification && state.pictureCounter === 1) {
        const duration = state.kirchhoffBaseTime;

        addSpeedModeTimeBar(duration, () => {
            speedModeTimeoutHandler();
        });
    }

    if (state.gamification && state.pictureCounter > 1 && state.speedMode?.paused) {
        resumeSpeedMode();
    }
}

/**
 * This function generates a new current step for kirchhoff
 */
async function nextKirchhoffCurrStep(first=false) {
    state.pictureCounter++;
    const {circuitContainer, svgContainer} = setupKirchhoffStep("curr", first);
    const contentCol = document.getElementById("content-col");
    if (first) {
        let currentHeading = createCurrentHeading();
        contentCol.append(currentHeading);
    }
    contentCol.append(circuitContainer);

    const nextElementsContainer = setupNextElementsCurrentLawContainer();

    let arrows = svgContainer.querySelectorAll("text.arrow.current-label");
    makeElementsClickableForKirchhoff(svgContainer, nextElementsContainer, arrows, "curr");
    prepareNextElementsContainer(contentCol, nextElementsContainer);

    let equations = await createEquationsOverviewContainer();
    contentCol.append(equations);
    await MathJax.typesetPromise();

    if (state.gamification && state.speedMode?.paused) {
        resumeSpeedMode();
    }
}

// ####################################################################################################################
// ############################################# Helper functions #####################################################
// ####################################################################################################################

/**
 * Function for checking the selected voltage loop
 */
async function checkVoltageLoop() {
    let svgDiv = document.getElementById(`svgDivVolt${state.pictureCounter}`);

    // At least two elements must be selected
    if (state.selectedElements.length <= 1) {
        // Timeout so that the message is shown after the click event
        setTimeout(() => {
            showMessage(languageManager.currentLang.alerts.chooseAtLeastTwoElements, "warning");
        }, 0);
        resetArrowHighlights(document.getElementById(`svgDivVolt${state.pictureCounter}`), "volt");
        const nextElementList = document.getElementById("next-elements-list");
        nextElementList.innerHTML = '';
        state.selectedElements = [];
        return;
    }

    let elapsed;
    if (state.gamification) {
        elapsed = pauseSpeedMode();
    }
    let now = performance.now();

    // Calling the backend function to check the voltage loop (selectedElements containing the IDs of the selected elements, i.e. R1, R2, C1)
    let [errorCode, eq] = await state.solvers.kirchhoff.checkVoltageLoopRule(state.selectedElements);

    // adjust start time for duration of calulation
    let elapsedTime = performance.now() - now;
    if (state.speedMode && state.speedMode?.startTime) {
        state.speedMode.startTime += elapsedTime;
    }

    // Only add time if correct, otherwise directly resume
    if (state.gamification && !errorCode && state.speedMode) {
        // Get number of elements in the current circuit
        const svgDiv = document.getElementById(`svgDivVolt${state.pictureCounter}`);
        let electricElements = getElementsFromSvgContainer(svgDiv);
        state.speedMode.duration -= elapsed;
        state.speedMode.duration += state.kirchhoffAddTime * electricElements.length;
        state.speedMode.remaining = Math.max(0, state.speedMode.duration);
    }
    if (state.gamification && state.speedMode && state.speedMode?.paused && errorCode) {
        // remaining time is time from before
        state.speedMode.duration -= elapsed;
        state.speedMode.remaining = Math.max(0, state.speedMode.duration);
        resumeSpeedMode();
    }

    if (errorCode) {
        handleVoltageError(errorCode, svgDiv);
        resetArrowHighlights(document.getElementById(`svgDivVolt${state.pictureCounter}`), "volt");
        const nextElementList = document.getElementById("next-elements-list");
        nextElementList.innerHTML = '';
        state.selectedElements = [];
        return;
    }

    // Save the new voltage equation
    state.voltEquations.push(eq);
    let eqNr = state.voltEquations.length;
    addEquationToSvg(svgDiv, eqNr, eq, colors.voltageBlue);
    await MathJax.typesetPromise();
    // Equation is added to svg, remove to container where old equations are shown
    let equationsContainer = document.getElementById("equations-container");
    equationsContainer.remove();

    // Make the elements in the old container not clickable anymore
    removeSvgEventHandlers(`svgDivVolt${state.pictureCounter}`);

    markVoltagesDone();
    state.selectedElements = [];

    await nextKirchhoffVoltStep();
    scrollContainerToTop(document.getElementById(`svgDivVolt${state.pictureCounter}`));
}

/**
 * Function for checking the selected current junction
 */
async function checkJunctionLaw() {
    let svgDiv = document.getElementById(`svgDivCurr${state.pictureCounter}`);
    let checkBtn = document.getElementById("check-btn");
    checkBtn.classList.add("disabled");

    // At least two elements must be selected
    if (state.selectedElements.length <= 1) {
        // Timeout so that the message is shown after the click event
        setTimeout(() => {
            showMessage(languageManager.currentLang.alerts.chooseAtLeastTwoElements, "warning");
        }, 0);
        resetArrowHighlights(document.getElementById(`svgDivCurr${state.pictureCounter}`), "curr");
        checkBtn.classList.remove("disabled");
        document.getElementById("check-btn").innerHTML = "check";
        const nextElementList = document.getElementById("next-elements-list");
        nextElementList.innerHTML = '';
        state.selectedElements = [];
        return;
    }
    let nextElementsContainer = document.getElementById("nextElementsContainer");
    nextElementsContainer.querySelector("#reset-btn").classList.remove("disabled");

    let elapsed;
    if (state.gamification) {
        elapsed = pauseSpeedMode();
    }
    let now = performance.now();

    // Calling the backend function to check the junction
    let [errorCode, eqs] = await state.solvers.kirchhoff.checkJunctionRule(state.selectedElements);

    // adjust start time for duration of calulation
    let elapsedTime = performance.now() - now;
    if (state.speedMode && state.speedMode?.startTime) {
        state.speedMode.startTime += elapsedTime;
    }

    // Directly resume if error
    if (state.gamification && state.speedMode && state.speedMode?.paused && errorCode) {
        // remaining time is time from before
        state.speedMode.duration -= elapsed;
        state.speedMode.remaining = Math.max(0, state.speedMode.duration);
        resumeSpeedMode();
    }

    if (errorCode) {
        handleJunctionError(errorCode, svgDiv);
        resetArrowHighlights(document.getElementById(`svgDivCurr${state.pictureCounter}`), "curr");
        checkBtn.classList.remove("disabled");
        checkBtn.innerHTML = "check";
        const nextElementList = document.getElementById("next-elements-list");
        nextElementList.innerHTML = '';
        state.selectedElements = [];
        return;
    }

    // Multiple choice for different junction law equations
    generateMultipleChoiceEquations(eqs);

    // Check if speed mode is active, correct equation is select here
    if (state.gamification && state.speedMode) {
        // Get number of elements in the current circuit
        const svgDiv = document.getElementById(`svgDivCurr${state.pictureCounter}`);
        let electricElements = getElementsFromSvgContainer(svgDiv);
        state.speedMode.duration -= elapsed;
        state.speedMode.duration += state.kirchhoffAddTime * electricElements.length;
        state.speedMode.remaining = Math.max(0, state.speedMode.duration);
        resumeSpeedMode();
    }

    await waitForCorrectSelection();
    // Correct equation selected
    await updateEquations();
    checkBtn.classList.remove("disabled");

    let nr = await getCurrentEquationNr();
    addEquationToSvg(svgDiv, nr, eqs[0], colors.currentRed);
    await MathJax.typesetPromise();

    // Make the elements in the old container not clickable anymore
    removeSvgEventHandlers(`svgDivCurr${state.pictureCounter}`); // old picture counter

    let overview = document.getElementById("equations-overview-container");
    overview.remove();

    markCurrentsDone();
    state.selectedElements = [];

    await nextKirchhoffCurrStep(); // will increment pictureCounter
    scrollContainerToTop(document.getElementById(`svgDivCurr${state.pictureCounter}`));
}

async function finishKirchhoff(contentCol) {
    if (state.gamification) {
        stopSpeedModeTimer();
        let speedModeBar = document.getElementById("speedModeBar");
        speedModeBar?.remove();
    }
    pushCircuitEventMatomo(circuitActions.Finished);
    // Remove last curr svg if it exists
    if (document.getElementById("junctionHeading") !== null) {
        let svgDiv = document.getElementById(`svgDivCurr${state.pictureCounter}`).parentElement;
        svgDiv.remove();
        removeSvgEventHandlers(`svgDivCurr${state.pictureCounter}`);
    }
    // Remove text above equations
    let equationContainer = document.getElementById("equations-overview-container");
    if (equationContainer !== null) {
        equationContainer.innerHTML = "";

        function headingElement(headingText){
            /** @type {HTMLParagraphElement} */
            let heading = document.createElement("p")
            heading.style.color = colors.currentForeground;
            heading.style.background = colors.currentBsBackground;
            heading.innerHTML = headingText;

            return heading;
        }

        equationContainer.appendChild(headingElement(languageManager.currentLang.kirchhoff.equationsHeading));
        equationContainer.appendChild(getEquationsTable(await state.solvers.kirchhoff.equations()));
        equationContainer.appendChild(headingElement(languageManager.currentLang.kirchhoff.equationsURIHeading));
        equationContainer.appendChild(getEquationsTable(await state.solvers.kirchhoff.equationsURI()));
    }
    showVariableConfetti();
    document.getElementById("nextElementsContainer").remove();

    // Show values and solutions button
    let valuesContainer = createValuesContainer();
    contentCol.appendChild(valuesContainer);
    const solBtnContainer = createKirchhoffSolutions();
    contentCol.appendChild(solBtnContainer);
    appendResetBtn(contentCol);
    // Add next circuit button if not from QR scan
    if (!state.currentCircuitFromQrScan) {
        let nextCircuitBtn = createNextCircuitButton();
        contentCol.appendChild(nextCircuitBtn);
        // Add finished circuit to localStorage
        if (!state.currentCircuitFromUserZip) {
            saveFinishedCircuitAndUpdateSelectorCounters();
        }
    }
    await MathJax.typesetPromise();
}



// *********************************************************************************************************************
// ***************************** Bundle: src\pages\simplifier\kirchhoff\kirchhoffHelper.js *****************************
// *********************************************************************************************************************
function setupNextElementsVoltageLawContainer() {
    const nextElementsContainer = document.createElement('div');
    nextElementsContainer.className = 'next-elements-container';
    nextElementsContainer.id = "nextElementsContainer";
    nextElementsContainer.classList.add("text-center", "py-1", "mb-3");
    nextElementsContainer.style.color = colors.currentForeground;
    nextElementsContainer.innerHTML = `
        <h5>${languageManager.currentLang.kirchhoff.nextElementsVoltLawHeading}</h5>
        <ul class="px-0" id="next-elements-list"></ul>
        <div class="mb-3">
            <button class="btn btn-secondary mx-1 ${state.pictureCounter===1?"disabled":""}" id="reset-btn">reset</button>
            <button class="btn btn-primary mx-1 ${state.lives === 0 ? "disabled" : ""}" id="check-btn">check</button>
        </div>  
        <button class="btn btn-secondary mx-1" id="next-btn">${languageManager.currentLang.kirchhoff.junctionBtn}</button>
    `;
    nextElementsContainer.querySelector("#reset-btn").addEventListener('click', () => {
        pushCircuitEventMatomo(circuitActions.Reset, state.pictureCounter);
        pageManager.pages.newKirchhoffPage.resetBtn();
        if (state.gamification) {
            // Reset speed mode
            stopSpeedModeTimer();
            let speedModeBar = document.getElementById("speedModeBar");
            if (speedModeBar) {
                speedModeBar.remove();
            }
        }
    });
    let checkBtn = nextElementsContainer.querySelector("#check-btn");
    checkBtn.addEventListener('click', async () => {
        if (state.checkBtnAlreadyClicked) return;
        state.checkBtnAlreadyClicked = true;

        const btn = document.getElementById("check-btn");
        btn.classList.add("disabled");
        btn.innerHTML = "<span class='spinner-border spinner-border-sm'></span>";

        try {
            await checkVoltageLoop();
        } finally {
            state.checkBtnAlreadyClicked = false;
            btn.classList.remove("disabled");
            btn.innerHTML = "check";
        }
    });
    let nextBtn = nextElementsContainer.querySelector("#next-btn");
    nextBtn.addEventListener('click', async () => {
        if (await state.solvers.kirchhoff.foundAllVoltEquations()) {
            // Remove last svg
            let svgDiv = document.getElementById(`svgDivVolt${state.pictureCounter}`).parentElement;
            svgDiv.remove();
            //for (let i = 0; i <= state.pictureCounter; i++) {
             //   removeSvgEventHandlers(`svgDivVolt${i}`);
            //}
            // Finish circuit if enough equations found
            if (await state.solvers.kirchhoff.foundAllEquations()) {
                let contentCol = document.getElementById("content-col");
                finishKirchhoff(contentCol);
                pushCircuitEventMatomo(circuitActions.Finished, state.pictureCounter);
                setTimeout(() => {showMessage(languageManager.currentLang.kirchhoff.foundEnoughVoltLoops, "success", false);});
            } else {
                    pushCircuitEventMatomo(circuitActions.FinishedVoltages);
                    state.selectedElements = [];
                    await nextKirchhoffCurrStep(true);
                    scrollContainerToTop(document.getElementById("junctionHeading"));
            }
        } else {
            setTimeout(() => {
                showMessage(languageManager.currentLang.alerts.notAllVoltLoopsFound, "warning");
            });
        }
    });

    return nextElementsContainer;
}

function setupNextElementsCurrentLawContainer() {
    const nextElementsContainer = document.createElement('div');
    nextElementsContainer.className = 'next-elements-container';
    nextElementsContainer.id = "nextElementsContainer";
    nextElementsContainer.classList.add("text-center", "py-1", "mb-3");
    nextElementsContainer.style.color = colors.currentForeground;
    nextElementsContainer.innerHTML = `
        <h5>${languageManager.currentLang.kirchhoff.nextElementsCurrentHeading}</h5>
        <ul class="px-0" id="next-elements-list"></ul>
        <div class="mb-3">
            <button class="btn btn-secondary mx-1" id="reset-btn">reset</button>
            <button class="btn btn-primary mx-1 ${state.lives === 0 ? "disabled" : ""}" id="check-btn">check</button>
        </div>
        <button class="btn btn-secondary mx-1" id="finish-btn">${languageManager.currentLang.kirchhoff.finishBtn}</button>
    `;
    nextElementsContainer.querySelector("#reset-btn").addEventListener('click', () => {
        pushCircuitEventMatomo(circuitActions.Reset, state.pictureCounter);
        pageManager.pages.newKirchhoffPage.resetBtn();
        if (state.gamification) {
            // Reset speed mode
            stopSpeedModeTimer();
            let speedModeBar = document.getElementById("speedModeBar");
            if (speedModeBar) {
                speedModeBar.remove();
            }
        }
    });
    let checkBtn = nextElementsContainer.querySelector("#check-btn");
    checkBtn.addEventListener('click', async () => {
        checkJunctionLaw();
    });
    let finishBtn = nextElementsContainer.querySelector("#finish-btn");
    finishBtn.addEventListener('click', async () => {
        checkFinishKirchhoff();
    });
    return nextElementsContainer;
}

async function checkFinishKirchhoff() {
    let contentCol = document.getElementById("content-col");
    let allEqsFound = await state.solvers.kirchhoff.foundAllEquations();
    if (allEqsFound) {
        finishKirchhoff(contentCol);
    } else {
        setTimeout(() => {
            showMessage(languageManager.currentLang.alerts.notAllEquationsFound, "warning");
        }, 0);
    }
}

async function solveFirstStep() {
    state.step0Data = await state.solvers.stepwise.createStep0();
    state.currentStep = 0;
}

function showWrongSelection(checkBoxId) {
    setTimeout(() => {
        let nextElementList = document.querySelector('#nextElementsContainer ul');
        let checkBox = nextElementList.querySelector(`#${checkBoxId}`);
        checkBox.style.backgroundColor = colors.wrongEquationColor;
        checkBox.style.borderColor = colors.wrongEquationColor;
        checkBox.disabled = true;
        subtract1Live();

    }, 250);
}

function adaptTranslation(checkBox) {
    // Adapt equation float to the correct height (kirchhoff current equation animation)
    const sheet = Array.from(document.styleSheets).find(sheet =>
        Array.from(sheet.cssRules).some(rule => rule instanceof CSSKeyframesRule && rule.name === 'floatAndFadeOut')
    );

    const keyframesRule = Array.from(sheet.cssRules).find(
        rule => rule instanceof CSSKeyframesRule && rule.name === 'floatAndFadeOut'
    );

    if (keyframesRule) {
        const toRule = Array.from(keyframesRule.cssRules).find(rule => rule.keyText === '100%');
        if (toRule) {
            // get the correct translation, being the difference between the correct equation
            // and the bottom of the last svg + offset
            let y;
            let equationPos = checkBox.getBoundingClientRect().top + checkBox.getBoundingClientRect().height / 2;
            let goalPos = document.getElementById(`svgDivCurr${state.pictureCounter}`).getBoundingClientRect().bottom;
            y = equationPos - goalPos + 60;
            toRule.style.transform = `translateY(${y})`;
        }
    }
}

async function showCorrectSelection(checkBoxId) {
    let nextElementList = document.querySelector('#nextElementsContainer ul');
    let checkBox = nextElementList.querySelector(`#${checkBoxId}`);
    let label = document.querySelector(`label[for=${checkBoxId}]`);

    // Adapt translation for the correct equation
    adaptTranslation(checkBox);

    setTimeout(() => {
        checkBox.style.backgroundColor = colors.correctEquationColor;
        checkBox.style.borderColor = colors.correctEquationColor;
    }, 250);
    await new Promise(resolve => setTimeout(resolve, 250)); // Wait for animation to start
    label.classList.add("fade-out");
    await new Promise(resolve => setTimeout(resolve, 750)); // Wait for animation to fade out
}

async function showEquations(contentCol) {
    //let equationsContainer = document.getElementById("equations-container");
    //equationsContainer.innerHTML = "";
    let equations = await createEquationsOverviewContainer();
    contentCol.append(equations);
}

async function getCurrentEquationNr() {
    let equations = await state.solvers.kirchhoff.equations();
    // get nr of equation from this list where the element is not "-"
    let eqNr = 0;
    for (let i = 0; i < equations.length; i++) {
        if (equations[i] !== "-") {
            eqNr++;
        }
    }
    return eqNr;
}

async function updateEquations() {
    let equationContainer = document.getElementById("equations-overview-container");
    equationContainer.innerHTML = languageManager.currentLang.kirchhoff.missingEquations;
    equationContainer.appendChild(getEquationsTable(await state.solvers.kirchhoff.equations()));
}

async function waitForCorrectSelection() {
    for (let i = 0; i < 10; i++) {
        const {checkBoxId, isCorrectEq} = await waitForCheckboxSelection();

        if (isCorrectEq) {
            await showCorrectSelection(checkBoxId);
            break;
        } else {
            showWrongSelection(checkBoxId);
            pushCircuitEventMatomo(circuitActions.WrongCurrentEquation);
        }
    }
}

function waitForCheckboxSelection() {
    let nextElementsContainer = document.getElementById("nextElementsContainer");
    let nextElementList = nextElementsContainer.querySelector('ul');
    return new Promise(resolve => {
        nextElementList.addEventListener('change', function handler(event) {
            if (event.target.classList.contains('form-check-input')) {
                const selectedValue = event.target.value;
                const selectedId = event.target.id;
                resolve({checkBoxId: selectedId, isCorrectEq: selectedValue === "1"});
                nextElementList.removeEventListener('change', handler);
            }
        });
    });
}

function handleVoltageError(errorCode, svgDiv) {
    let msg
    if (errorCode === 1) {
        // Equation already exists
        msg = languageManager.currentLang.alerts.loopAlreadyExists
        pushCircuitEventMatomo(circuitActions.LoopAlreadyExists);
        subtract1Live();
    } else if (errorCode === 2) {
        // Invalid selection
        msg = languageManager.currentLang.alerts.invalidVoltageLoop
        pushCircuitEventMatomo(circuitActions.InvalidVoltageLoop);
        subtract1Live();
    } else if (errorCode === 3) {
        // Only for junction law
        return
    } else if (errorCode === 4) {
        // Not a valid loop order
        msg = languageManager.currentLang.alerts.invalidLoopOrder
    } else if (errorCode === 5){
        msg = languageManager.currentLang.alerts.dependentEquation
    } else{
        msg = languageManager.currentLang.alerts.somethingIsWrong
    }
    setTimeout(() => {
        showMessage(msg, "warning");
    }, 0);
}

function handleJunctionError(errorCode, svgDiv) {
    if (errorCode === 1) {
        // Equation already exists
        setTimeout(() => {
            showMessage(languageManager.currentLang.alerts.junctionAlreadyExists, "warning");
        }, 0);
        pushCircuitEventMatomo(circuitActions.JunctionAlreadyExists);
        subtract1Live();
    } else if (errorCode === 2) {
        // Invalid selection
        setTimeout(() => {
            showMessage(languageManager.currentLang.alerts.invalidJunction, "warning");
        }, 0);
        pushCircuitEventMatomo(circuitActions.InvalidJunction);
        subtract1Live();
    } else if (errorCode === 3) {
        // Only for junction law, if more than 2 elements in series are chosen we can't generate
        // one equation but two, I1 = I2 = I3, but we want I1 = I2 and I2 = I3
        // So throw error if more than 2 series elements are chosen
        setTimeout(() => {
            showMessage(languageManager.currentLang.alerts.tooManyJunctionNodes, "warning");
        }, 0);
        subtract1Live();
    } else if (errorCode === 4) {
        // Only for voltage law
    } else {
        // Default error
        setTimeout(() => {
            showMessage(languageManager.currentLang.alerts.somethingIsWrong, "warning");
        }, 0);
    }
}

async function initSolverObjects(circuitMap) {
    SimplifierPage.resetSolvers();
    SimplifierPage.initSolvers(circuitMap);
}

function createVoltHeading() {
    let voltHeading = document.createElement("div");
    voltHeading.classList.add("h5");
    voltHeading.innerHTML = languageManager.currentLang.kirchhoff.voltageHeading;
    voltHeading.style.color = colors.currentForeground;
    voltHeading.style.marginTop = "15px";
    voltHeading.style.width = "350px";
    voltHeading.style.position = "relative";
    voltHeading.style.margin = "auto";
    voltHeading.id = "volt-heading";
    return voltHeading;
}

function createEquationsContainer() {
    let equationsContainer = document.createElement("div");
    equationsContainer.id = "equations-container";
    equationsContainer.style.color = colors.currentForeground;
    return equationsContainer;
}

async function createEquationsOverviewContainer() {
    let equations = document.createElement("div");
    equations.id = "equations-overview-container";
    equations.style.color = colors.currentForeground;
    equations.classList.add("text-center", "py-1", "mb-3", "mx-auto");
    let text = document.createElement("p");
    text.classList.add("text-center", "my-3", "mx-auto");
    text.innerHTML = languageManager.currentLang.kirchhoff.missingEquations;
    text.style.color = colors.currentForeground;
    text.style.maxWidth = "350px";
    equations.appendChild(text);
    let eqs = await state.solvers.kirchhoff.equations();
    // Filter out "-" equations
    eqs = eqs.filter(eq => eq !== "-");
    equations.appendChild(getEquationsTable(eqs));

    return equations;
}

function createCurrentHeading() {
    let currentHeading = document.createElement("div");
    currentHeading.classList.add("h5");
    currentHeading.innerHTML = languageManager.currentLang.kirchhoff.currentHeading;
    currentHeading.style.color = colors.currentForeground;
    currentHeading.style.marginTop = "15px";
    currentHeading.style.width = "350px";
    currentHeading.style.position = "relative";
    currentHeading.style.margin = "auto";
    currentHeading.id = "current-heading";
    return currentHeading;
}

function addVoltageSourceToElements(svgContainer, electricalElements) {
    // Add voltage source in kirchhoff because it needs to be clickable as well
    let sources = svgContainer.querySelectorAll("circle");
    for (let source of sources) {
        const classAttr = source.getAttribute("class");
        if (classAttr && classAttr !== "na" && classAttr.includes("V")) {
            electricalElements.push(source);
        }
    }
}

function appendKirchhoffValuesToAllValuesMap() {
    for (let component of state.step0Data.allComponents) {
        addKirchhoffComponentValues(component);
    }
    for (let src of state.step0Data.sources) {
        state.allValuesMap.set("element_" + src.U.name, src.Z.name); // TODO U.name matching Z.name?
        state.allValuesMap.set("element_" + src.I.name, src.Z.name);
        state.allValuesMap.set("volt_" + src.Z.name, src.U.name);
        state.allValuesMap.set("curr_" + src.Z.name, src.I.name);
    }
}

function addKirchhoffComponentValues(component) {
    if (component.Z.name !== null && component.Z.name !== undefined) {
        if (component.hasConversion) {
            state.allValuesMap.set(component.Z.name, component.Z.val);
        } else {
            state.allValuesMap.set(component.Z.name, component.Z.impedance);
        }
        if (state.step0Data.componentTypes === "RLC") {
            state.allValuesMap.set(`Z_{${component.Z.name}}`, component.Z.cpxVal);
            state.allValuesMap.set(`Zpolar_{${component.Z.name}}`, toPolar(component.Z.impedance, component.Z.phase));
            state.allValuesMap.set(component.U.name, toPolar(component.U.val, component.U.phase));
            state.allValuesMap.set(component.I.name, toPolar(component.I.val, component.I.phase));
        } else {
            state.allValuesMap.set(component.U.name, component.U.val);
            state.allValuesMap.set(component.I.name, component.I.val);
        }
        // To map U1 to R1, I1 to R1
        state.allValuesMap.set(`element_${component.U.name}`, component.Z.name);
        state.allValuesMap.set(`element_${component.I.name}`, component.Z.name);
        // To map from R1 to U1, R1 to I1
        state.allValuesMap.set(`volt_${component.Z.name}`, component.U.name);
        state.allValuesMap.set(`curr_${component.Z.name}`, component.I.name);
    }
}

function makeElementsClickableForKirchhoff(svgContainer, nextElementsContainer, electricalElements, selector) {
    const nextElementsList = nextElementsContainer.querySelector(`#next-elements-list`);
    electricalElements.forEach(element => setKirchhoffStyleAndEvent(svgContainer, element, nextElementsList, selector));
}

function setKirchhoffStyleAndEvent(svgContainer, element, nextElementsList, selector) {
    element.style.cursor = "pointer";
    element.addEventListener('click', () => {
        chooseKirchhoffElement(svgContainer, element, nextElementsList, selector);
    });
}

function checkIfAlreadySelected(nextElementsList, element) {
    let alreadyClicked = false,
        nextElements = nextElementsList.querySelectorAll("li");
    for (let nextElement of nextElements) {
        let id = "li-" + element.classList[2];
        if (nextElement.id === id) {
            alreadyClicked = true;
            break;
        }
    }
    return alreadyClicked;
}

function selectKirchArrow(svgContainer, element) {
    highlightElement(element);
    let arrows = svgContainer.querySelectorAll(`path.arrow.${element.classList[2]}`);
    for (let arrow of arrows) {
        highlightElement(arrow);
    }
}

async function chooseKirchhoffElement(svgContainer, element, nextElementsList, selector) {
    let alreadyClicked = checkIfAlreadySelected(nextElementsList, element);
    if (alreadyClicked) {
        unselectKirchArrow(svgContainer, element, selector);
    } else {
        selectKirchArrow(svgContainer, element);
        addKirchhoffElementToTextBox(element, nextElementsList);
    }
    await MathJax.typesetPromise();
}

function resetArrowHighlights(svgDiv, selector) {
    let arrows = svgDiv.querySelectorAll(".arrow");
    for (let arrow of arrows) {
        if (elementMarkedDone(arrow, selector)) {
            lightHighlightElement(svgDiv, arrow, selector);
        } else {
            removeHighlight(arrow);
        }
    }
}

function highlightElement(element) {
    element.style.fontWeight = "bold";
    if (element.classList.contains("voltage-label")) {
        element.style.color = "#9898ff";
        element.style.stroke = "#9898ff";
        element.style.fill = "#9898ff";
    } else {
        element.style.color = "red";
        element.style.stroke = "red";
        element.style.fill = "red";
    }
}

function lightHighlightElement(svgDiv, element, selector) {
    // Check if element is of type string
    let volt_name = "";
    let curr_name = "";

    if (typeof element === "string") {
        let id = element;
        // Translate Rx to Ux
        if (selector === "volt") {
            volt_name = state.allValuesMap.get("volt_" + id);
        } else {
            curr_name = state.allValuesMap.get("curr_" + id);
        }
    } else {
        // Element is node (for example arrow), symbol is in class name
        if (selector === "volt") {
            volt_name = element.classList[2];
        } else {
            curr_name = element.classList[2];
        }
    }
    if (selector === "volt") {
        let ele = svgDiv.querySelectorAll(`.voltage-label.arrow.${volt_name}`);
        for (let e of ele) {
            e.style.fontWeight = "normal";
            e.style.color = colors.lightVoltageBlue;
            e.style.stroke = colors.lightVoltageBlue;
            e.style.fill = colors.lightVoltageBlue;
        }
    } else if (selector === "curr") {
        let ele = svgDiv.querySelectorAll(`.current-label.arrow.${curr_name}`);
        for (let e of ele) {
            e.style.fontWeight = "normal";
            e.style.color = colors.lightCurrentRed;
            e.style.stroke = colors.lightCurrentRed;
            e.style.fill = colors.lightCurrentRed;
        }
    }
}

function grayOutElement(element) {
    element.style.fontWeight = "normal";
    element.style.color = colors.kirchhoffGray;
    element.style.stroke = colors.kirchhoffGray;
    element.style.fill = colors.kirchhoffGray;
}

function removeHighlight(element) {
    element.style.fontWeight = "normal";
    element.style.color = colors.currentForeground;
    element.style.stroke = colors.currentForeground;
    element.style.fill = colors.currentForeground;
}

function elementMarkedDone(element, selector) {
    let elementId = "";
    if (selector === "volt") {
        elementId = state.allValuesMap.get("element_" + element.classList[2]);
    } else {
        elementId = state.allValuesMap.get("element_" + element.classList[2]);
    }
    if (selector === "volt") {
        return state.doneVoltages.includes(elementId);
    } else if (selector === "curr") {
        return state.doneCurrents.includes(elementId);
    }
}

function unselectKirchArrow(svgContainer, element, selector) {
    let arrows = svgContainer.querySelectorAll(`path.arrow.${element.classList[2]}`);

    if (elementMarkedDone(element, selector)) {
        lightHighlightElement(svgContainer, element, selector);
        for (let arrow of arrows) {
            lightHighlightElement(svgContainer, arrow, selector);
        }
    } else {
        removeHighlight(element);
        for (let arrow of arrows) {
            removeHighlight(arrow);
        }
    }

    const listItem = document.querySelector(`#li-${element.classList[2]}`);
    if (listItem) {
        listItem.remove();
        let correspondingElement = state.allValuesMap.get("element_" + element.classList[2]);
        state.selectedElements = state.selectedElements.filter(e => e !== correspondingElement);
    }
}

function addKirchhoffElementToTextBox(element, nextElementsList) {
    let name = element.classList[2];
    let listItem = document.createElement('li');
    listItem.innerHTML = `\\(${name}\\)`;
    listItem.setAttribute("id", "li-" + name);
    nextElementsList.appendChild(listItem);
    // Solver expects R1, R2, C1, ... but chosen element is U1, get element R1 for U1 for element_U1
    state.selectedElements.push(state.allValuesMap.get("element_" + name));
}

function getEquationsTable(equations) {
    /** @type {HTMLTableElement} */
    let table = document.createElement("table");
    table.classList.add("table", "table-borderless", "mx-auto");
    table.classList.add(`table-${colors.currentBsColorScheme}`);
    table.style.width = "fit-content";
    for (let [i, eq] of equations.entries()) {
        let row = table.insertRow();
        let cell = row.insertCell();
        cell.innerHTML = `\\(\\mathrm{${romanNumbersMap.get(i+1)}})\\)`;
        cell = row.insertCell();
        cell.innerHTML = `\\(${eq}\\)`;
    }
    table.querySelectorAll("td").forEach(td => td.style.textAlign = "left");
    return table;
}

function appendResetBtn(contentCol) {
    let resetContainer = document.createElement("div");
    resetContainer.classList.add("text-center", "justify-content-center", "mt-4");
    resetContainer.innerHTML = `
                    <button class="btn btn-secondary mx-1" id="reset-btn">reset</button>
                `;
    resetContainer.querySelector("#reset-btn").addEventListener('click', () => {
        pushCircuitEventMatomo(circuitActions.Reset, state.pictureCounter);
        pageManager.pages.newKirchhoffPage.resetBtn();
    });
    contentCol.appendChild(resetContainer);
}

function createValuesContainer() {
    const valuesContainer = document.createElement("div");
    valuesContainer.id = "valuesContainer";
    valuesContainer.classList.add("container", "mb-5", "justify-content-center");
    valuesContainer.style.color = colors.currentForeground;

    let list = document.createElement("ul");
    list.style.lineHeight = "2";
    list.style.padding = "0";

    let given = document.createElement("li");
    given.innerHTML = languageManager.currentLang.kirchhoff.givenValues;
    list.appendChild(given);

    let source = document.createElement("li");
    source.innerHTML = `\\(${languageManager.currentLang.simplifier.voltageSymbol}${languageManager.currentLang.simplifier.totalSuffix}=${getSourceVoltageVal()}\\)`;
    list.appendChild(source);

    for (let element of state.step0Data.allComponents) {
        let liElement = document.createElement("li");
        liElement.innerHTML = `\\(${element.Z.name}=${element.Z.val}\\)`;
        list.appendChild(liElement);
    }
    valuesContainer.appendChild(list);
    return valuesContainer;
}

function createKirchhoffSolutions() {
    const solBtnContainer = createSolutionsBtnContainer();
    const solutionsBtn = createSolutionsBtn();
    solBtnContainer.appendChild(solutionsBtn);
    prepareAllValuesMap();
    let table = generateSolutionsTable();
    let results = document.createElement("div");
    results.classList.add("circuit-container", "row", "justify-content-center");
    results.appendChild(table);
    solutionsBtn.addEventListener("click", async () => {
        if (solutionsBtn.textContent === languageManager.currentLang.simplifier.solutionsBtn) {
            // Open explanation
            solutionsBtn.textContent = languageManager.currentLang.simplifier.hideVoltageBtn;
            solBtnContainer.appendChild(results);
            await MathJax.typesetPromise();
            pushCircuitEventMatomo(circuitActions.ViewSolutions);
        } else {
            // Close explanation
            solutionsBtn.textContent = languageManager.currentLang.simplifier.solutionsBtn;
            solBtnContainer.removeChild(results);
        }
    })
    return solBtnContainer;
}

function removeSvgEventHandlers(id) {
    let svgDiv = document.getElementById(id);
    if (svgDiv === null) return;
    let svg = svgDiv.querySelector("svg");
    let svgClone = svg.cloneNode(true);
    svgDiv.replaceChild(svgClone, svg);
}

function allVoltagesDone(svgDiv) {
    // Check if all elements including the source are grayed out
    let arrows = svgDiv.querySelectorAll("text.voltage-label.arrow");
    for (let arrow of arrows) {
        if (arrow.getAttribute("value") !== "done") {
            return false;
        }
    }
    return true;
}

function markVoltagesDone() {
    for (let elementId of state.selectedElements) {
        state.doneVoltages.push(elementId);
    }
}

function markCurrentsDone() {
    for (let elementId of state.selectedElements) {
        state.doneCurrents.push(elementId);
    }
}

function createSolutionsContainer() {
    let solutionsContainer = document.createElement("div");
    solutionsContainer.id = "solutions-container";
    solutionsContainer.style.color = colors.currentForeground;
    solutionsContainer.classList.add("text-center", "py-1", "mb-3", "mx-auto");
    solutionsContainer.innerHTML = "languageManager.currentLang.solutions";
    return solutionsContainer;
}

function setupKirchhoffStep(selector, first=false) {
    const circuitContainer = document.createElement('div');
    circuitContainer.classList.add("circuit-container", "row", "justify-content-center", "mt-4", "mb-2");
    const svgContainer = setupKirchhoffSVGandData(selector, state.step0Data, first);
    circuitContainer.appendChild(svgContainer)
    return {circuitContainer, svgContainer};
}

function setupKirchhoffSVGandData(selector, stepObject, first) {
    let svgData = stepObject.svgData;
    const svgDiv = document.createElement('div');
    if (selector === "volt") {
        svgDiv.id = `svgDivVolt${state.pictureCounter}`;
    } else if (selector === "curr") {
        svgDiv.id = `svgDivCurr${state.pictureCounter}`;
    }
    svgDiv.classList.add("svg-container", "p-2");
    svgData = setSvgWidthTo(svgData, "100%");
    svgDiv.style.border = `1px solid ${colors.currentForeground}`;
    svgDiv.style.borderRadius = "6px";
    svgDiv.style.width = "350px";
    svgDiv.style.maxWidth = "350px;";
    svgDiv.style.position = "relative";

    // Svg manipulation
    svgData = setKirchSvgColorToGray(svgData);
    svgDiv.innerHTML = svgData;
    let containsZ = divContainsZLabels(svgDiv);

    if (svgDiv.id === "svgDivVolt1" || containsZ) {
        // First svg, set valuesShown to false
        // Also set to zero if labels contain Z because they can't be toggled
        state.valuesShown.set(svgDiv.id, false);
    } else {
        // Set valuesShown to the previous state
        if (selector === "volt") {
            state.valuesShown.set(svgDiv.id, state.valuesShown.get(`svgDivVolt${state.pictureCounter - 1}`));
        } else if (selector === "curr") {
            state.valuesShown.set(svgDiv.id, state.valuesShown.get(`svgDivCurr${state.pictureCounter - 1}`));
        }
    }

    fillLabels(svgDiv);
    colorArrows(svgDiv);

    increaseLabelFontSize(svgDiv);

    let toHide = [];
    for (let source of state.step0Data.sources) {
        toHide.push(source.Z.name);
    }

    hideSourceLabel(svgDiv);
    hideElementLabels(svgDiv);

    if (selector === "volt") {
        hideCurrentArrows(svgDiv);
        for (let element of state.doneVoltages) {
            lightHighlightElement(svgDiv, element, selector);
        }
    } else if (selector === "curr") {
        hideVoltageArrows(svgDiv);
        hideItotArrow(svgDiv);
        for (let element of state.doneCurrents) {
            lightHighlightElement(svgDiv, element, selector);
        }
    }

    // SVG Data written, now add eventListeners, only afterward because they would be removed on rewrite of svgData
    // Add button on first voltage and first current svg
    if (state.pictureCounter === 1 || first) {
        addKirchhoffInfoHelpButton(svgDiv);
    }

    return svgDiv;
}

function addEquationToSvg(svgDiv, nr, eq, color) {
    let overlay = document.createElement("div");
    overlay.id = `equation-overlay${state.pictureCounter}`;
    let table = document.createElement("table");
    table.classList.add("table", "table-borderless", "mx-auto");
    if (colors.currentBackground === colors.keyDark) {
        table.classList.add("table-dark");
    } else {
        table.classList.add("table-light");
    }
    table.style.width = "fit-content";
    let row = table.insertRow();
    let cell = row.insertCell();
    cell.innerHTML = `\\(\\mathrm{${romanNumbersMap.get(nr)}})\\)`;
    cell = row.insertCell();
    cell.innerHTML = `\\(${eq}\\)`;
    table.querySelectorAll("td").forEach(td => {
            td.style.textAlign = "left";
            td.style.color = color;
        }
    );
    overlay.appendChild(table);
    svgDiv.appendChild(overlay);
}

function colorArrows(svgDiv) {
    let labels = svgDiv.querySelectorAll(".arrow");
    for (let label of labels) {
        if (label.classList.contains("voltage-label")) {
            label.style.color = colors.currentForeground;
            label.style.stroke = colors.currentForeground;
            label.style.fill = colors.currentForeground;
        } else if (label.classList.contains("current-label")) {
            label.style.color = colors.currentForeground;
            label.style.stroke = colors.currentForeground;
            label.style.fill = colors.currentForeground;
        }
    }
}

function increaseLabelFontSize(svgDiv) {
    let labels = svgDiv.querySelectorAll("text.arrow");
    labels.forEach(label => label.style.fontSize = "20px");
}

function addLoopDirectionBtn(svgDiv) {
    const dirBtn = document.createElement("button");
    dirBtn.type = "button";
    dirBtn.id = `loop-dir-btn`;
    dirBtn.classList.add("btn", "btn-secondary");
    dirBtn.style.position = "absolute";
    dirBtn.style.bottom = "5px";
    dirBtn.style.left = "5px";
    dirBtn.style.zIndex = "1000";
    dirBtn.style.color = colors.currentForeground;
    dirBtn.style.border = `1px solid ${colors.currentForeground}`;
    dirBtn.style.background = "none";
    dirBtn.innerText = kirchhoffLoopDirectionSymbol.clockwise;

    dirBtn.onclick = () => {
        if (dirBtn.innerText === kirchhoffLoopDirectionSymbol.clockwise) {
            dirBtn.innerText = kirchhoffLoopDirectionSymbol.counterclockwise;
        } else {
            dirBtn.innerText = kirchhoffLoopDirectionSymbol.clockwise;
        }
    };
    svgDiv.insertAdjacentElement("afterbegin", dirBtn);
}

function addKirchhoffInfoHelpButton(svgDiv) {
    /** @type {HTMLButtonElement} */
    let infoBtn = document.createElement("button");
    infoBtn.type = "button";
    infoBtn.classList.add("btn", "btn-primary", "open-info-gif-btn");
    infoBtn.style.position = "absolute";
    infoBtn.style.top = "5px";
    infoBtn.style.left = "5px";
    infoBtn.style.float = "left";
    infoBtn.style.color = colors.keyYellow;
    infoBtn.style.border = `1px solid ${colors.keyYellow}`;
    infoBtn.style.background = "none";
    infoBtn.style.fontWeight = "bold";
    infoBtn.innerText = "?";
    infoBtn.setAttribute("data-bs-toggle", "modal");
    if (state.pictureCounter === 1) {
        // Add explanation for voltage law
        infoBtn.setAttribute("data-bs-target", "#kirchhoffVInfoGif");
        infoBtn.id = "open-info-gif-btn-1";
    } else {
        // Add explanation for current law
        infoBtn.setAttribute("data-bs-target", "#kirchhoffIInfoGif");
        infoBtn.id = "open-info-gif-btn-2";
    }
    infoBtn.onclick = () => {infoBtn.blur()};  // make sure focus is removed when opening modal
    svgDiv.insertAdjacentElement("afterbegin", infoBtn);
}

function setKirchSvgColorToGray(svgData) {
    return svgData.replaceAll(colors.lightModeSvgStrokeColor, "gray");
}

// *********************************************************************************************************************
// ***************************** Bundle: src\pages\simplifier\kirchhoff\kirchhoffIModal.js *****************************
// *********************************************************************************************************************
class KirchhoffIModal extends Modal {
    constructor() {
        let idLangMap = new Map([
            ["kirchV-info-gif-title", () => languageManager.currentLang.kirchhoff.VInfoGifHeading],
            ["kirchV-info-gif-text", () => languageManager.currentLang.kirchhoff.VInfoGifText],
            ["kirchV-info-gif-close-btn", () => languageManager.currentLang.simplifier.closeBtn],
            ["kirchI-info-gif-title", () => languageManager.currentLang.kirchhoff.IInfoGifHeading],
            ["kirchI-info-gif-text", () => languageManager.currentLang.kirchhoff.IInfoGifText],
            ["kirchI-info-gif-close-btn", () => languageManager.currentLang.simplifier.closeBtn],
        ])
        super(idLangMap, "kirchhoffIInfoGif");
    }

    get html() {
        return `
            <div class="modal modal-sm fade" id="kirchhoffIInfoGif" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header justify-content-center" id="kirchI-info-gif-header">
                            <h5 class="modal-title" id="kirchI-info-gif-title"></h5>
                        </div>
                        <div class="modal-body" id="kirchI-info-gif-body">
                            <p id="kirchI-info-gif-text" class="text-center"></p>
                            <img loading="lazy" class="img-fluid rounded mx-auto d-block" src="./src/resources/simplifier/kirchhoff_i.gif" alt="select currents at nodes">
                        </div>
                        <div class="modal-footer justify-content-center" id="kirchI-info-gif-footer">
                            <button id="kirchI-info-gif-close-btn" type="button" class="btn btn-secondary" data-bs-dismiss="modal">Schlie&szligen</button>
                        </div>
                    </div>
                </div>
            </div>`;
    }

    setup() {
        let template = document.createElement("template");
        template.innerHTML = this.html.trim();

        document.body.appendChild(template.content.firstElementChild)
        // a fragment can be added via document.appendChild() without error and does not add anything to the dom to keep
        // the implementation of setup consistent
        return new DocumentFragment()
    }
}

// *********************************************************************************************************************
// ***************************** Bundle: src\pages\simplifier\kirchhoff\kirchhoffVModal.js *****************************
// *********************************************************************************************************************
class KirchhoffVModal extends Modal{
    constructor()
    {
        let idLangMap = new Map([
            ["kirchV-info-gif-title", () => languageManager.currentLang.kirchhoff.VInfoGifHeading],
            ["kirchV-info-gif-text", () => languageManager.currentLang.kirchhoff.VInfoGifText],
            ["kirchV-info-gif-close-btn", () => languageManager.currentLang.simplifier.closeBtn],
            ["kirchI-info-gif-title", () => languageManager.currentLang.kirchhoff.IInfoGifHeading],
            ["kirchI-info-gif-text", () => languageManager.currentLang.kirchhoff.IInfoGifText],
            ["kirchI-info-gif-close-btn", () => languageManager.currentLang.simplifier.closeBtn],
        ])
        super(idLangMap, "kirchhoffVInfoGif");
    }

    get html()
    {
        return `
        <div class="modal modal-sm fade" id=${this.mainID} tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header justify-content-center" id="kirchV-info-gif-header">
                        <h5 class="modal-title" id="kirchV-info-gif-title"></h5>
                    </div>
                    <div class="modal-body" id="kirchV-info-gif-body">
                        <p id="kirchV-info-gif-text" class="text-center"></p>
                        <img loading="lazy" class="img-fluid rounded mx-auto d-block" src="./src/resources/simplifier/kirchhoff_v.gif" alt="select voltages in loops">
                    </div>
                    <div class="modal-footer justify-content-center" id="kirchV-info-gif-footer">
                        <button id="kirchV-info-gif-close-btn" type="button" class="btn btn-secondary" data-bs-dismiss="modal">${languageManager.currentLang.simplifier.closeBtn}</button>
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
}

// *********************************************************************************************************************
// ****************************** Bundle: src\pages\simplifier\kirchhoff\kirchhoffPage.js ******************************
// *********************************************************************************************************************
/**
 * Page where Kirchhoff tasks are solved
 * @extends SimplifierPage
 */
class KirchhoffPage extends SimplifierPage{
    constructor() {
        let content = {
            modalV: new KirchhoffVModal(),
            modalI: new KirchhoffIModal(),
        }
        // <pageName>-page-container (id of div on index.htlm)
        super(content, "KirchhoffPage");
    }

    reset(calledFromResetBtn){
        this.invalidate(); // isInitialized = false
        SimplifierPage.clear();
        state.valuesShown = new Map();
        state.selectedElements = [];
        state.pictureCounter = 0;
        state.allValuesMap = new Map();
        state.doneVoltages = [];
        state.doneCurrents = [];
        state.voltEquations = [];
        state.extraLiveUsed = false;
        //resetExtraLiveModal();
        scrollBodyToTop();
        if (calledFromResetBtn) {
            pageManager.changePage(pageManager.pages.newKirchhoffPage, true); // Draw the first picture again
        }
    }

    setup(){
        if (!super.beforeSetup()) return;
        document.body.appendChild(this.content.modalV.setup());
        document.body.appendChild(this.content.modalI.setup());
        super.afterSetup();
    }

    async initialize(){
        //setup of content
        if(!super.beforeInit()) return;

        try {
            this.reset()
            await initSolverObjects(state.currentCircuitMap);
            await solveFirstStep();  // to generate SVG and data
            await nextKirchhoffVoltStep();
        } catch (error) {
            console.trace(error)
            console.error("Error starting Kirchhoff: " + error);
            setTimeout(() => {
                showMessage(error, "error", false);
            }, 0);
            pushErrorEventMatomo(errorActions.kirchhoffStartError, error);
        }
        super.afterInit();
    }
}

// *********************************************************************************************************************
// ******************************* Bundle: src\pages\simplifier\magnetic\magneticPage.js *******************************
// *********************************************************************************************************************
/**
 * Page where Magnetic tasks are solved
 * @extends SimplifierPage
 */
class MagneticPage extends SimplifierPage{
    constructor() {
        let content = {
        }
        super(content, "MagneticPage");
    }

    setup() {
        if (!super.beforeSetup()) return;
        //class specific setup of content

        //after content is added to page
        super.afterSetup();
    }

    get step0(){
        /** @type {string} */
        let svgData = state.step0Data.svgData;
        let simplifierSVG = new SimplifierSVG(svgData, "Mag");

        // First svg, set valuesShown to false
        // Also set to zero if labels contain Z because they can't be toggled
        state.valuesShown.set(simplifierSVG.div.id, false);

        simplifierSVG.fillLabels();
        simplifierSVG.increaseLabelFontSize();

        simplifierSVG.hideSourceLabel();
        simplifierSVG.hideElementLabels();

        simplifierSVG.hideCurrentArrows();
        simplifierSVG.hideVoltageArrows();
        simplifierSVG.hideItotArrow();

        simplifierSVG.hideSourceLabel();
        simplifierSVG.hideElementLabels();
        simplifierSVG.updateColor();

        // SVG Data written, now add eventListeners, only afterward because they would be removed on rewrite of svgData
        // Add button on first voltage and first current svg
        addKirchhoffInfoHelpButton(simplifierSVG.div);

        return simplifierSVG.div;
    }

    async initialize() {
        if (!super.beforeInit()) return;

        SimplifierPage.resetSolvers();
        await state.solvers.stepwise.init(state.currentCircuitMap);
        //class specific code
        state.step0Data = await state.solvers.stepwise.createStep0();
        state.currentStep = 0;

        const firstStep = Containers.Circuit
        firstStep.appendChild(this.step0);

        this.contentDiv.appendChild(firstStep);

        let electricalElements= getElementsFromSvgContainer(document.getElementById('svgDivMag0'));
        const nextElementsContainer = Containers.NextElements

        /** @type {HTMLDivElement} */
        // The order of function-calls is important
        makeElementsClickable(electricalElements, nextElementsContainer);
        prepareNextElementsContainer(this.contentDiv, nextElementsContainer);

        super.afterInit();
    }

    reset() {
        this.initializationStarted = false;
        this.isInitialized = false;
    }

    resetBtn() {

    }

    updateLang() {
        super.updateLang();
    }

    updateColor() {
        super.updateColor();
    }

    addEventListeners() {
        super.addEventListeners();
    }

    afterPyodideLoaded() {

    }

}

// *********************************************************************************************************************
// ***************************** Bundle: src\pages\simplifier\stepwise\explanationTexts.js *****************************
// *********************************************************************************************************************

/*
// TODO !!
- berechnen des stroms für Rs2 raus, das haben wir im unteren bild schon gemacht
   (geht das immer, in ruhe anschauen ob mans wirklich streichen kann???)
- auch bei RLC usw diesen block rausstreichen
 */



// Generates a paragraph describing the resistance simplification step
function generateTextForZ(stepObject) {
    let relation = stepObject.componentsRelation;
    /** @type {HTMLParagraphElement} */
    const paragraphElement = document.createElement('p');
    paragraphElement.classList.add("explText");
    const firstPart = getElementsAndRelationDescription(stepObject);

    // Calculation descriptions are swapped for R/L and C
    if (state.step0Data.componentTypes === "R" || state.step0Data.componentTypes === "L") {
        if (relation === "series") {
            paragraphElement.innerHTML = firstPart + getAdditionCalculation(stepObject)
        } else if (relation === "parallel") {
            paragraphElement.innerHTML = firstPart + getReciprocalCalculation(stepObject)
        }
    } else if (state.step0Data.componentTypes === "C") {
        if (relation === "parallel") {
            paragraphElement.innerHTML = firstPart + getAdditionCalculation(stepObject);
        } else if (relation === "series") {
            paragraphElement.innerHTML = firstPart + getReciprocalCalculation(stepObject);
        }
    } else if (state.step0Data.componentTypes === "RLC") {
        // This can still be R, L, C, RC, RL, LC, RLC, needs to be checked
        if (relation === "series") {
            paragraphElement.innerHTML = firstPart + getComplexSeriesCalculation(stepObject)
        } else if (relation === "parallel") {
            paragraphElement.innerHTML = firstPart + getComplexParallelCalculation(stepObject)
        }
    } else {
        console.log("No component type found: ", state.step0Data.componentTypes);
    }
    return paragraphElement;
}

function getComplexSeriesCalculation(stepObject) {
    let cptTypes = stepObject.getComponentTypes();
    if (["R", "L"].includes(cptTypes)) return getAdditionCalculation(stepObject);
    if (["C"].includes(cptTypes)) return getReciprocalCalculation(stepObject);
    if (["Z", "RC", "RL", "LC", "RLC"].includes(cptTypes)) return getComplexAdditionCalculation(stepObject);
    return languageManager.currentLang.simplifier.missingExplanation;
}

function getComplexParallelCalculation(stepObject) {
    let cptTypes = stepObject.getComponentTypes();
    if (["R", "L"].includes(cptTypes)) return getReciprocalCalculation(stepObject);
    if (["C"].includes(cptTypes)) return getAdditionCalculation(stepObject);
    if (["Z", "RC", "RL", "LC", "RLC"].includes(cptTypes)) return getComplexReciprocalCalculation(stepObject);
    return languageManager.currentLang.simplifier.missingExplanation;
}

function getLorCtoZExplanations(stepObject) {
    let str = "";
    for (let component of stepObject.components) {
        if (component.Z.name.includes("C")) {
            str += `${languageManager.currentLang.simplifier.complexImpedanceHeading} \\(\\underline{Z_{${component.Z.name}}}\\)<br>`;
            str += `$$\\underline{Z_{${component.Z.name}}} = \\frac{-j}{2\\pi f ${component.Z.name}}$$`;
            str += `$$\\underline{Z_{${component.Z.name}}} = ${component.Z.cpxVal}$$<br>`;
        }
        if (component.Z.name.includes("L")) {
            str += `${languageManager.currentLang.simplifier.complexImpedanceHeading} \\(\\underline{Z_{${component.Z.name}}}\\)<br>`;
            str += `$$\\underline{Z_{${component.Z.name}}} = j \\cdot 2\\pi f ${component.Z.name}$$`;
            str += `$$\\underline{Z_{${component.Z.name}}} = ${component.Z.cpxVal}$$<br>`;
        }
    }
    return str;
}

function getComplexAdditionCalculation(stepObject) {
    let str = "";
    str += "<br><br>";

    // Generate Zl or Zc explanations
    str += getLorCtoZExplanations(stepObject);

    // Add all Z
    str += `${languageManager.currentLang.simplifier.complexImpedanceHeading} \\(${stepObject.simplifiedTo.Z.name}\\)<br>`;
    str += `$$\\underline{${stepObject.simplifiedTo.Z.name}} = `;
    for (let component of stepObject.components) {
        if (component.Z.name.includes("Z")) {
            str += `\\underline{${component.Z.name}} + `;
        } else {
            str += `\\underline{Z_{${component.Z.name}}} + `;
        }
    }
    str = str.slice(0, -3);  // remove last +
    str += `$$`;

    str += `$$\\underline{${stepObject.simplifiedTo.Z.name}} = `;
    for (let component of stepObject.components) {
        str += `${component.Z.cpxVal} + `;
    }
    str = str.slice(0, -3);  // remove last +
    str += `$$`;
    // Carthesian
    str += `$$\\underline{${stepObject.simplifiedTo.Z.name}} = ${stepObject.simplifiedTo.Z.cpxVal}$$`;
    // At this point we know we simplify to a complex impedance, if however we find that simplifiedTo.Z.name
    // contains either L or C, we know that we can calculate the complex value back to L or C
    if (stepObject.simplifiedTo.Z.name.includes("L")) {
        str += `${languageManager.currentLang.simplifier.onlyImaginaryPart}\\(${stepObject.simplifiedTo.Z.name}\\)`;
        str += `$$(${stepObject.simplifiedTo.Z.name} = \\frac{\\underline{${stepObject.simplifiedTo.Z.name}}}{j2\\pi f} = ${stepObject.simplifiedTo.Z.val})$$<br>`;
    }
    if (stepObject.simplifiedTo.Z.name.includes("C")) {
        str += `${languageManager.currentLang.simplifier.onlyImaginaryPart}\\(${stepObject.simplifiedTo.Z.name}\\)`;
        str += `$$(${stepObject.simplifiedTo.Z.name} = \\frac{-j}{2\\pi f \\underline{${stepObject.simplifiedTo.Z.name}}} = ${stepObject.simplifiedTo.Z.val})$$<br>`;
    }


    // Absolute value
    str += `$$|\\underline{${stepObject.simplifiedTo.Z.name}}| = \\sqrt{(${stepObject.simplifiedTo.Z.re}\\Omega)^2 + (${stepObject.simplifiedTo.Z.im}\\Omega)^2} $$`;
    str += `$$|\\underline{${stepObject.simplifiedTo.Z.name}}| = ${stepObject.simplifiedTo.Z.impedance}$$`;
    // Phase
    str += `$$\\varphi = \\arctan(\\frac{${stepObject.simplifiedTo.Z.im}}{${stepObject.simplifiedTo.Z.re}}) = ${stepObject.simplifiedTo.Z.phase}$$`;
    // Polar
    str += `$$\\underline{${stepObject.simplifiedTo.Z.name}} = ${toPolar(stepObject.simplifiedTo.Z.impedance, stepObject.simplifiedTo.Z.phase)}$$`;

    return str;
}

function getComplexReciprocalCalculation(stepObject) {
    let str = "";
    str += "<br><br>";

    // Generate Zl or Zc explanations
    str += getLorCtoZExplanations(stepObject);

    // Add all Z
    str += `${languageManager.currentLang.simplifier.complexImpedanceHeading} \\(${stepObject.simplifiedTo.Z.name}\\)<br>`;
    str += `$$\\frac{1}{${stepObject.simplifiedTo.Z.name}} = `;
    for (let component of stepObject.components) {
        if (component.Z.name.includes("Z")) {
            str += `\\frac{1}{${component.Z.name}} + `;
        } else {
            str += `\\frac{1}{Z_{${component.Z.name}}} + `;
        }
    }
    str = str.slice(0, -3);  // remove last +
    str += `$$`;

    str += `$$\\frac{1}{${stepObject.simplifiedTo.Z.name}} = `;
    for (let component of stepObject.components) {
        str += `\\frac{1}{${component.Z.cpxVal}} + `;
    }
    str = str.slice(0, -3);  // remove last +
    str += `$$`;
    // Carthesian
    str += `$$\\underline{${stepObject.simplifiedTo.Z.name}} = ${stepObject.simplifiedTo.Z.cpxVal}$$`;
    // At this point we know we simplify to a complex impedance, if however we find that simplifiedTo.Z.name
    // contains either L or C, we know that we can calculate the complex value back to L or C
    if (stepObject.simplifiedTo.Z.name.includes("L")) {
        str += `${languageManager.currentLang.simplifier.onlyImaginaryPart}${stepObject.simplifiedTo.Z.name}`;
        str += `$$(${stepObject.simplifiedTo.Z.name} = \\frac{\\underline{${stepObject.simplifiedTo.Z.name}}}{j2\\pi f} = ${stepObject.simplifiedTo.Z.val})$$<br>`;
    }
    if (stepObject.simplifiedTo.Z.name.includes("C")) {
        str += `${languageManager.currentLang.simplifier.onlyImaginaryPart}${stepObject.simplifiedTo.Z.name}`;
        str += `$$(${stepObject.simplifiedTo.Z.name} = \\frac{-j}{2\\pi f \\underline{${stepObject.simplifiedTo.Z.name}}} = ${stepObject.simplifiedTo.Z.val})$$<br>`;
    }

    // Absolute value
    str += `$$|\\underline{${stepObject.simplifiedTo.Z.name}}| = \\sqrt{(${stepObject.simplifiedTo.Z.re}\\Omega)^2 + (${stepObject.simplifiedTo.Z.im}\\Omega)^2} $$`;
    str += `$$|\\underline{${stepObject.simplifiedTo.Z.name}}| = ${stepObject.simplifiedTo.Z.impedance}$$`;
    // Phase
    str += `$$\\varphi = \\arctan(\\frac{${stepObject.simplifiedTo.Z.im}}{${stepObject.simplifiedTo.Z.re}}) = ${stepObject.simplifiedTo.Z.phase}$$`;
    // Polar
    str += `$$\\underline{${stepObject.simplifiedTo.Z.name}} = ${toPolar(stepObject.simplifiedTo.Z.impedance, stepObject.simplifiedTo.Z.phase)}$$`;

    return str;
}

function generateTextForVoltageCurrent(stepObject) {
    let relation = stepObject.componentsRelation;
    /** @type {HTMLParagraphElement} */
    const text = document.createElement('p');
    text.classList.add("explText");

    if (relation === "series") {
        text.innerHTML = getSeriesVCDescription(stepObject);
    } else if (relation === "parallel") {
        text.innerHTML = getParallelVCDescription(stepObject);
    } else {
        text.innerHTML = languageManager.currentLang.simplifier.relationTextNoRelation;
    }
    return text;
}

function getTotalCurrent(stepObject) {
    let str = "";
    let sfx = languageManager.currentLang.simplifier.totalSuffix;
    if ([window.definitions.selectorIDs.capacitor,
        window.definitions.selectorIDs.inductor,
        window.definitions.selectorIDs.mixed].includes(state.currentCircuitMap.selectorGroup)) {
        sfx += "," + languageManager.currentLang.simplifier.effectiveSuffix;
    }
    let lastComponentType = stepObject.simplifiedTo.Z.name[0]; // R, L, C, Z

    str += `${languageManager.currentLang.simplifier.currentCalcHeading} \\(${stepObject.simplifiedTo.Z.name}\\)<br>`;

    if (lastComponentType === "Z" || lastComponentType === "R") {
        str += `$$I_{${sfx}} = \\frac{${languageManager.currentLang.simplifier.voltageSymbol}_{${sfx}}}{${lastComponentType}_{${sfx}}}$$`;
        str += `$$I_{${sfx}} = ${stepObject.simplifiedTo.I.name} = \\frac{${languageManager.currentLang.simplifier.voltageSymbol}_{${sfx}}}{${stepObject.simplifiedTo.Z.name}}$$`
    } else {
        str += `$$I_{${sfx}} = \\frac{${languageManager.currentLang.simplifier.voltageSymbol}_{${sfx}}}{Z_{${sfx}}}$$`;
        str += `$$I_{${sfx}} = ${stepObject.simplifiedTo.I.name} = \\frac{${languageManager.currentLang.simplifier.voltageSymbol}_{${sfx}}}{Z_{${stepObject.simplifiedTo.Z.name}}}$$`
    }
    if (currentCircuitIsSymbolic()) {
        str += `$$I_{${sfx}} = ${renameVSrc(stepObject.simplifiedTo.I.val)}$$`;
    } else {
        str += `$$I_{${sfx}} = \\frac{${stepObject.simplifiedTo.U.val}}{${stepObject.simplifiedTo.Z.impedance}}$$`;
        str += `$$I_{${sfx}} = ${stepObject.simplifiedTo.I.val}$$`;
    }
    return str;
}

function getComplexTotalCurrent(stepObject) {
    let str = "";
    let sfx = languageManager.currentLang.simplifier.totalSuffix;
    if ([window.definitions.selectorIDs.capacitor, window.definitions.selectorIDs.inductor, window.definitions.selectorIDs.mixed].includes(state.currentCircuitMap.selectorGroup)) {
        sfx += "," + languageManager.currentLang.simplifier.effectiveSuffix;
    }

    str += `${languageManager.currentLang.simplifier.currentCalcHeading} \\(${stepObject.simplifiedTo.Z.name}\\)<br>`;
    if (stepObject.simplifiedTo.Z.name.includes("Z")) {
        str += `$$\\underline{I_{${sfx}}} = \\underline{${stepObject.simplifiedTo.I.name}} = \\frac{\\underline{${languageManager.currentLang.simplifier.voltageSymbol}_{${sfx}}}}{\\underline{${stepObject.simplifiedTo.Z.name}}}$$`
    } else {
        str += `$$\\underline{I_{${sfx}}} = \\frac{\\underline{${languageManager.currentLang.simplifier.voltageSymbol}_{${sfx}}}}{\\underline{Z_{${stepObject.simplifiedTo.Z.name}}}}$$`
    }

    str += `$$\\underline{I_{${sfx}}} = \\frac{${stepObject.simplifiedTo.U.val}}{${toPolar(stepObject.simplifiedTo.Z.impedance, stepObject.simplifiedTo.Z.phase)}}$$`;
    str += `$$\\underline{I_{${sfx}}} = ${toPolar(stepObject.simplifiedTo.I.val, stepObject.simplifiedTo.I.phase)}$$`;
    return str;
}


function generateTextForTotalCurrent(stepObject) {
    if (state.step0Data.componentTypes === "RLC") {
        return getComplexTotalCurrent(stepObject);
    } else {
        return getTotalCurrent(stepObject);
    }
}

function getRelationText(stepObject) {
    let relationText = "";
    if (stepObject.componentsRelation === "parallel") {
        relationText = languageManager.currentLang.simplifier.relationTextParallel;
    } else if (stepObject.componentsRelation === "series") {
        relationText = languageManager.currentLang.simplifier.relationTextSeries;
    } else if (stepObject.componentsRelation === null) {
        relationText = languageManager.currentLang.simplifier.relationTextNoRelation;
    } else {
        console.log("No components relation found: ", stepObject.componentsRelation);
    }
    return relationText;
}

/** @returns {sting} */
function getElementsAndRelationDescription(stepObject) {
    let relationText = getRelationText(stepObject);
    let str = `${languageManager.currentLang.simplifier.theElements}<br>`;
    stepObject.components.forEach((component) => {str+= `\\(${component.Z.name}\\) `;});
    str += `<br>${languageManager.currentLang.simplifier.areSimplifiedTo} \\(${stepObject.simplifiedTo.Z.name}\\)<br><br>`;
    stepObject.components.forEach((component) => {str+= `\\(${component.Z.name}\\)&nbsp= \\(${stepObject.getZVal(component)}\\)<br>`;});
    str += `<br>${relationText}<br>`;
    return str;
}

/** @returns {string} */
function getReciprocalCalculation(stepObject) {
    // creates 1/X = 1/X1 + 1/X2
    // Use block MJ ('$$') to make sure formulas are horizontally scrollable if too long

    if (currentCircuitIsSymbolic()) {
        return `$$${stepObject.simplifiedTo.Z.name} = ${stepObject.getZVal(stepObject.simplifiedTo)}$$`;
    }

    let str = "";
    str += `$$\\frac{1}{${stepObject.simplifiedTo.Z.name}} = `;
    stepObject.components.forEach((component) => {str+= `\\frac{1}{${component.Z.name}} + `});
    str = str.slice(0, -3);  // remove last +
    str += `$$`;
    str += `$$\\frac{1}{${stepObject.simplifiedTo.Z.name}} = `;
    stepObject.components.forEach((component) => {str+= `\\frac{1}{${stepObject.getZVal(component)}} + `});
    str = str.slice(0, -3);  // remove last +
    str += `$$`;
    str += `$$\\frac{1}{${stepObject.simplifiedTo.Z.name}} = \\frac{1}{${stepObject.getZVal(stepObject.simplifiedTo)}}$$ <br>`;
    // No need for '$$', inline is ok
    str += `\\(${stepObject.simplifiedTo.Z.name} = ${stepObject.getZVal(stepObject.simplifiedTo)}\\) <br>`;
    return str;
}

/** @returns {string} */
function getAdditionCalculation(stepObject) {
    // creates X = X1 + X2
    // Use block MJ ('$$') to make sure formulas are horizontally scrollable if too long

    if (currentCircuitIsSymbolic()) {
        return `$$${stepObject.simplifiedTo.Z.name} = ${stepObject.getZVal(stepObject.simplifiedTo)}$$`;
    }

    let str = "";
    str += `$$${stepObject.simplifiedTo.Z.name} = `;
    stepObject.components.forEach((component) => {str+= `${component.Z.name} + `});
    str = str.slice(0, -3);  // remove last +
    str += `$$`;
    str += `$$${stepObject.simplifiedTo.Z.name} = `;
    stepObject.components.forEach((component) => {str+= `${stepObject.getZVal(component)} + `});
    str = str.slice(0, -3);  // remove last +
    str += `$$`;
    // No need for '$$', inline is ok
    str += `\\(${stepObject.simplifiedTo.Z.name} = ${stepObject.getZVal(stepObject.simplifiedTo)}\\) <br>`;
    return str;
}

function renameVSrc(val) {
    let newVal;
    let replaceVal = `${languageManager.currentLang.simplifier.voltageSymbol}_{${languageManager.currentLang.simplifier.totalSuffix}}`;
    if (val.includes("V_{1}")) {
        newVal = val.replaceAll("V_{1}", replaceVal);
    } else {
        newVal = val;
    }
    return newVal;
}

function getSymbolicSeriesVCDescription(stepObject) {
    let str = "";
    str += `${languageManager.currentLang.simplifier.relationTextSeries}.<br>`;
    str += `${languageManager.currentLang.simplifier.currentStaysTheSame}.<br>`;
    str += `$$${stepObject.simplifiedTo.I.name} = `;
    stepObject.components.forEach((component) => {
        str += `${component.I.name} = `
    });
    str = str.slice(0, -3);  // remove last =
    str += `$$`;
    str += `$$= ${renameVSrc(stepObject.simplifiedTo.I.val)}$$`;
    // Voltage split
    str += `<br>${languageManager.currentLang.simplifier.voltageSplits}.<br>`;
    stepObject.components.forEach((component) => {
        str += `$$${component.U.name} = ?$$`;
    });
    str += `<br>`;
    // Voltage calculation
    stepObject.components.forEach((component) => {
        if (stepObject.simplifiedTo.Z.name.includes("R") || stepObject.simplifiedTo.Z.name.includes("Z")) {
            str += `$$${component.U.name} = ${component.Z.name} \\cdot  ${component.I.name}$$`;
        } else {
            str += `$$${component.U.name} = X_{${component.Z.name}} \\cdot  ${component.I.name}$$`;
        }
        let value = component.Z.impedance;
        if (component.Z.impedance.includes("+")) {
            value = `(${component.Z.impedance})`;  // parentheses for combined values
        }
        str += `$$= ${value} \\cdot ${renameVSrc(stepObject.simplifiedTo.I.val)}$$`;  // use simplifiedTo val to make it more explanatory in symbolic circuits
        str += `$$= ${renameVSrc(component.U.val)}$$<br>`;
    });
    return str;
}

function getSymbolicParallelVCDescription(stepObject) {
    let str = "";
    str += `${languageManager.currentLang.simplifier.relationTextParallel}.<br>`;
    str += `${languageManager.currentLang.simplifier.voltageStaysTheSame}.<br>`;
    str += `$$${stepObject.simplifiedTo.U.name} = `;
    stepObject.components.forEach((component) => {str+= `${component.U.name} = `});
    str = str.slice(0, -3);  // remove last =
    str += `$$`;
    str += `$$= ${renameVSrc(stepObject.simplifiedTo.U.val)}$$`;
    // Current split
    str += `<br>${languageManager.currentLang.simplifier.currentSplits}.<br>`;
    stepObject.components.forEach((component) => {
        str += `$$${component.I.name} = ?$$`;
    });
    str += `<br>`;
    // Current calculation
    stepObject.components.forEach((component) => {
        let renamedU = renameVSrc(component.U.val);
        if (stepObject.simplifiedTo.Z.name.includes("R") || stepObject.simplifiedTo.Z.name.includes("Z")) {
            str += `$$${component.I.name} = \\frac{${renamedU}}{${component.Z.name}}$$`;
        } else {
            str += `$$${component.I.name} = \\frac{${renamedU}}{X_{${component.Z.name}}}$$`;
        }
        str += `$$= ${renameVSrc(component.I.val)}$$<br>`;
    });
    return str;
}

function getNonSymbolicSeriesVCDescription(stepObject) {
    if (state.step0Data.componentTypes === "RLC") {
        return getComplexNonSymbolicSeriesVC(stepObject);
    } else {
        return getNonSymbolicSeriesVC(stepObject);
    }
}

function getNonSymbolicParallelVCDescription(stepObject) {
    if (state.step0Data.componentTypes === "RLC") {
        return getComplexNonSymbolicParallelVC(stepObject);
    } else {
        return getNonSymbolicParallelVC(stepObject);
    }
}

function toPolar(A, P) {
    if (P[0] === "-") {
        return `${A} \\cdot e^{j\\cdot(${P})}`;
    } else {
        return `${A} \\cdot e^{j\\cdot${P}}`;
    }
}
function getComplexNonSymbolicParallelVC(stepObject) {
    let str = "";
    let SimplifiedZinPolar = toPolar(stepObject.simplifiedTo.Z.impedance, stepObject.simplifiedTo.Z.phase);
    let SimplifiedIinPolar = toPolar(stepObject.simplifiedTo.I.val, stepObject.simplifiedTo.I.phase);
    let SimplifiedUinPolar = toPolar(stepObject.simplifiedTo.U.val, stepObject.simplifiedTo.U.phase);

    str += `${languageManager.currentLang.simplifier.relationTextParallel}.<br>`;
    str += `${languageManager.currentLang.simplifier.voltageStaysTheSame}.<br>`;
    str += `$$\\underline{${stepObject.simplifiedTo.U.name}} = `;
    stepObject.components.forEach((component) => {
        str += `\\underline{${component.U.name}} = `
    });
    str = str.slice(0, -3);  // remove last =
    str += `$$`;
    str += `$$= ${SimplifiedUinPolar}$$`;
    // Voltage split
    str += `<br>${languageManager.currentLang.simplifier.currentSplits}.<br>`;
    stepObject.components.forEach((component) => {
        str += `$$\\underline{${component.I.name}} = ?$$`;
    });
    str += `<br>`;
    // Current calculation
    stepObject.components.forEach((cpt) => {
        if (cpt.Z.name.includes("Z")) {
            str += `$$\\underline{${cpt.I.name}} = \\frac{\\underline{${cpt.U.name}}}{\\underline{${cpt.Z.name}}}$$`;
        } else {
            str += `$$\\underline{${cpt.I.name}} = \\frac{\\underline{${cpt.U.name}}}{\\underline{Z_{${cpt.Z.name}}}}$$`;
        }
        str += `$$= \\frac{${SimplifiedUinPolar}}{${toPolar(cpt.Z.impedance, cpt.Z.phase)}}$$`;
        str += `$$= ${toPolar(cpt.I.val, cpt.I.phase)}$$<br>`;
    });
    return str;
}



function getComplexNonSymbolicSeriesVC(stepObject) {
    let str = "";
    let SimplifiedZinPolar = toPolar(stepObject.simplifiedTo.Z.impedance, stepObject.simplifiedTo.Z.phase);
    let SimplifiedIinPolar = toPolar(stepObject.simplifiedTo.I.val, stepObject.simplifiedTo.I.phase);
    let SimplifiedUinPolar = toPolar(stepObject.simplifiedTo.U.val, stepObject.simplifiedTo.U.phase);

    str += `${languageManager.currentLang.simplifier.relationTextSeries}.<br>`;
    str += `${languageManager.currentLang.simplifier.currentStaysTheSame}.<br>`;
    str += `$$\\underline{${stepObject.simplifiedTo.I.name}} = `;
    stepObject.components.forEach((component) => {
        str += `\\underline{${component.I.name}} = `
    });
    str = str.slice(0, -3);  // remove last =
    str += `$$`;
    str += `$$= ${SimplifiedIinPolar}$$`;
    // Voltage split
    str += `<br>${languageManager.currentLang.simplifier.voltageSplits}.<br>`;
    stepObject.components.forEach((component) => {
        str += `$$\\underline{${component.U.name}} = ?$$`;
    });
    str += `<br>`;
    // Voltage calculation
    stepObject.components.forEach((cpt) => {
        if (cpt.Z.name.includes("Z")) {
            str += `$$\\underline{${cpt.U.name}} = \\underline{${cpt.Z.name}} \\cdot  \\underline{${cpt.I.name}}$$`;
        } else {
            str += `$$\\underline{${cpt.U.name}} = \\underline{Z_{${cpt.Z.name}}} \\cdot  \\underline{${cpt.I.name}}$$`;
        }
        str += `$$= ${toPolar(cpt.Z.impedance, cpt.Z.phase)} \\cdot ${toPolar(stepObject.simplifiedTo.I.val, stepObject.simplifiedTo.I.phase)}$$`;  // use simplifiedTo val to make it more explanatory in symbolic circuits
        str += `$$= ${toPolar(cpt.U.val, cpt.U.phase)}$$<br>`;
    });
    return str;
}

function getNonSymbolicSeriesVC(stepObject) {
    let str = "";
    // Calculate current
    // make distinction between RLC and R L C again
    str += `${languageManager.currentLang.simplifier.relationTextSeries}.<br>`;
    str += `${languageManager.currentLang.simplifier.currentStaysTheSame}.<br>`;
    str += `$$${stepObject.simplifiedTo.I.name} = `;
    stepObject.components.forEach((component) => {
        str += `${component.I.name} = `
    });
    str = str.slice(0, -3);  // remove last =
    str += `$$`;
    str += `$$= ${stepObject.simplifiedTo.I.val}$$`;
    // Voltage split
    str += `<br>${languageManager.currentLang.simplifier.voltageSplits}.<br>`;
    stepObject.components.forEach((component) => {
        str += `$$${component.U.name} = ?$$`;
    });
    str += `<br>`;
    // Voltage calculation
    stepObject.components.forEach((component) => {
        if (stepObject.simplifiedTo.Z.name.includes("R") || stepObject.simplifiedTo.Z.name.includes("Z")) {
            str += `$$${component.U.name} = ${component.Z.name} \\cdot  ${component.I.name}$$`;
        } else {
            str += `$$${component.U.name} = Z_{${component.Z.name}} \\cdot  ${component.I.name}$$`;
        }
        str += `$$= ${component.Z.impedance} \\cdot ${stepObject.simplifiedTo.I.val}$$`;  // use simplifiedTo val to make it more explanatory in symbolic circuits
        str += `$$= ${component.U.val}$$<br>`;
    });
    return str;
}

function getNonSymbolicParallelVC(stepObject) {
    let str = "";
    str += `${languageManager.currentLang.simplifier.relationTextParallel}.<br>`;
    str += `${languageManager.currentLang.simplifier.voltageStaysTheSame}.<br>`;
    str += `$$${stepObject.simplifiedTo.U.name} = `;
    stepObject.components.forEach((component) => {str+= `${component.U.name} = `});
    str = str.slice(0, -3);  // remove last =
    str += `$$`;
    str += `$$= ${stepObject.simplifiedTo.U.val}$$`;
    // Current split
    str += `<br>${languageManager.currentLang.simplifier.currentSplits}.<br>`;
    stepObject.components.forEach((component) => {
        str += `$$${component.I.name} = ?$$`;
    });
    str += `<br>`;
    // Current calculation
    stepObject.components.forEach((component) => {
        if (stepObject.simplifiedTo.Z.name.includes("R") || stepObject.simplifiedTo.Z.name.includes("Z")) {
            str += `$$${component.I.name} = \\frac{${component.U.name}}{${component.Z.name}}$$`;
        } else {
            str += `$$${component.I.name} = \\frac{${component.U.name}}{Z_{${component.Z.name}}}$$`;
        }
        str += `$$= \\frac{${component.U.val}}{${component.Z.impedance}}$$`;
        str += `$$= ${component.I.val}$$<br>`;
    });
    return str;
}

function getSeriesVCDescription(stepObject) {
    if (currentCircuitIsSymbolic()) {
        return getSymbolicSeriesVCDescription(stepObject);
    } else {
        return getNonSymbolicSeriesVCDescription(stepObject);
    }
}

function getParallelVCDescription(stepObject) {
    if (currentCircuitIsSymbolic()) {
        return getSymbolicParallelVCDescription(stepObject);
    } else {
        return getNonSymbolicParallelVCDescription(stepObject);
    }
}


// *********************************************************************************************************************
// ******************************** Bundle: src\pages\simplifier\stepwise\simplifier.js ********************************
// *********************************************************************************************************************
/**
 * Key function for generating a new circuit step in simplifier mode.
 * This will set up all the necessary elements for the next step.
 * @param stepObject {Step0Object | StepObject} - The step object containing all the information for the next step.
 * @param generalizeActive {boolean}
 * @param netlistContainsWires {boolean}
 */
async function nextSimplifierStep(stepObject, generalizeActive, netlistContainsWires) {
    state.pictureCounter++;  // increment before usage in the below functions

    // Create the new elements for the current step
    appendToAllValuesMap(stepObject);  // Before setupCircuitContainer because values are needed for labels
    const [circuitContainer, svgContainer] = setupCircuitContainer(stepObject, generalizeActive, netlistContainsWires);

    const [newCalcBtn, newVCBtn] = setupExplanationButtons();
    let electricalElements = getElementsFromSvgContainer(svgContainer);
    electricalElements = removeSourceFromElements(electricalElements);
    const nextElementsContainer = setupNextElementsContainer(electricalElements);
    const contentCol = document.getElementById("content-col");

    if (state.pictureCounter === 1) {
        let simplHeading = createSimplHeading();
        contentCol.appendChild(simplHeading);
    }
    contentCol.append(circuitContainer);

    // Create the texts and buttons for the detailed calculation explanation
    let [stepCalculationText, stepVoltageCurrentText] = generateTexts(stepObject);
    checkAndAddExplanationButtons(stepCalculationText, contentCol, stepVoltageCurrentText);

    // The order of function-calls is important
    makeElementsClickable(electricalElements, nextElementsContainer);
    prepareNextElementsContainer(contentCol, nextElementsContainer);
    const div = createExplanationBtnContainer(newCalcBtn);
    div.appendChild(newVCBtn);

    setupStepButtonsFunctionality(div);
    appendTotalValues(stepObject, electricalElements);
    scrollContainerToTop(circuitContainer);
    congratsAndVCDisplayIfFinished(electricalElements, contentCol, stepObject);
    await MathJax.typesetPromise();

    // At the end, so the help button exists
    if (state.pictureCounter === 1) {
        highlightHelpButton();
    }

    if (state.gamification && state.pictureCounter === 1) {
        const duration = state.simplifierBaseTime;
        addSpeedModeTimeBar(duration, () => {
            speedModeTimeoutHandler();
        });
    }

    if (state.gamification && state.pictureCounter > 1 && state.speedMode?.paused) {
        resumeSpeedMode();
    }
}

// ####################################################################################################################
// ############################################# Helper functions #####################################################
// ####################################################################################################################
/**
 * Removes the source (where id starts with 'V') from the list of electrical elements,
 * so it will not be selectable as an element to be simplified.
 * @param electricalElements
 */
function removeSourceFromElements(electricalElements) {
    let withOutSource = [];
    withOutSource = electricalElements.filter(element => !element.getAttribute('id').startsWith("V"));
    return withOutSource;
}

function MJtoText(mjStr) {
    if (mjStr === undefined || mjStr === null) return "";
    if (mjStr.includes("\\Omega")) {
        mjStr = mjStr.replaceAll("\\Omega", "Ω");
    }
    if (mjStr.includes("\\mu")) {
        mjStr = mjStr.replaceAll("\\mu", "µ");
    }
    // search in mjStr for generic "\\text{x}" and replace with x
    if (mjStr.includes("\\text")) {
        while (/\\text{(.*?)}/.test(mjStr)) {
            mjStr = mjStr.replace(/\\text{(.*?)}/g, (match, p1) => p1);
        }
    }
    mjStr = mjStr.replaceAll(" ", "");
    return mjStr;
}

function addComponentValues(component) {
    if (component.Z.name !== null && component.Z.name !== undefined) {
        if (component.hasConversion) {
            // A conversion means the complex Z value used in the backend can be transformed to raw R, L or C
            state.allValuesMap.set(component.Z.name, component.Z.val);
        } else {
            // No conversion means the impedance is complex and we have to use Z.impedance
            state.allValuesMap.set(component.Z.name, component.Z.impedance);
        }
        if (state.step0Data.componentTypes === "RLC") {
            // Add complex values to map if circuit is RLC
            state.allValuesMap.set(`Z_{${component.Z.name}}`, component.Z.cpxVal);
            state.allValuesMap.set(`Zpolar_{${component.Z.name}}`, toPolar(component.Z.impedance, component.Z.phase));
            state.allValuesMap.set(component.U.name, toPolar(component.U.val, component.U.phase));
            state.allValuesMap.set(component.I.name, toPolar(component.I.val, component.I.phase));
        } else {
            state.allValuesMap.set(component.U.name, component.U.val);
            state.allValuesMap.set(component.I.name, component.I.val);
        }
    }
}

function addTotalValues(stepObject) {
    if (stepObject.simplifiedTo.hasConversion) {
        state.allValuesMap.set(stepObject.simplifiedTo.Z.name, stepObject.simplifiedTo.Z.val);
        // Rges Lges Cges
        state.allValuesMap.set(`${stepObject.simplifiedTo.Z.name[0]}${languageManager.currentLang.simplifier.totalSuffix}`, stepObject.simplifiedTo.Z.val);
    } else {
        state.allValuesMap.set(stepObject.simplifiedTo.Z.name, stepObject.simplifiedTo.Z.impedance);
        state.allValuesMap.set(stepObject.simplifiedTo.Z.name.replace('Z', 'Zpolar'), toPolar(stepObject.simplifiedTo.Z.impedance, stepObject.simplifiedTo.Z.phase));
        // Zges
        state.allValuesMap.set(`Z${languageManager.currentLang.simplifier.totalSuffix}`, stepObject.simplifiedTo.Z.val);
        state.allValuesMap.set(`Zpolar${languageManager.currentLang.simplifier.totalSuffix}`, toPolar(stepObject.simplifiedTo.Z.impedance, stepObject.simplifiedTo.Z.phase));
    }
    if (state.step0Data.componentTypes === "RLC") {
        // If RLC, then add everything in polar form
        state.allValuesMap.set(stepObject.simplifiedTo.U.name, toPolar(stepObject.simplifiedTo.U.val, stepObject.simplifiedTo.U.phase));
        state.allValuesMap.set(stepObject.simplifiedTo.I.name, toPolar(stepObject.simplifiedTo.I.val, stepObject.simplifiedTo.I.phase));
        // Add total current
        state.allValuesMap.set(`I${languageManager.currentLang.simplifier.totalSuffix}`, toPolar(stepObject.simplifiedTo.I.val, stepObject.simplifiedTo.I.phase));
    } else {
        state.allValuesMap.set(stepObject.simplifiedTo.U.name, stepObject.simplifiedTo.U.val);
        state.allValuesMap.set(stepObject.simplifiedTo.I.name, stepObject.simplifiedTo.I.val);
        // Add total current
        state.allValuesMap.set(`I${languageManager.currentLang.simplifier.totalSuffix}`, stepObject.simplifiedTo.I.val);
    }
}

function appendToAllValuesMap(stepObject) {
    for (let component of stepObject.allComponents) {
        addComponentValues(component);
    }
}

function appendTotalValues(stepObject, electricalElements) {
    if (onlyOneElementLeft(electricalElements)) {
        addTotalValues(stepObject);
    }
}

function createExplanationBtnContainer(element) {
    const div = document.createElement("div");
    div.id = `explBtnContainer${state.pictureCounter}`
    div.classList.add("container", "justify-content-center");
    div.appendChild(element);
    return div;
}

function getFinishMsg() {
    return Containers.SimplifierFinish.innerHTML
}

function setupNextElementsContainer(filteredPaths) {
    /** @type HTMLDivElement */
    const nextElementsContainer = document.createElement('div');
    nextElementsContainer.className = 'next-elements-container';
    nextElementsContainer.id = "nextElementsContainer";
    nextElementsContainer.classList.add("text-center", "py-1", "mb-3");
    nextElementsContainer.style.color = colors.currentForeground;
    if (onlyOneElementLeft(filteredPaths)) {
        nextElementsContainer.innerHTML = getFinishMsg();
    } else {
        nextElementsContainer.innerHTML = `
        <h3>${languageManager.currentLang.simplifier.nextElementsHeading}</h3>
        <ul class="px-0" id="next-elements-list"></ul>
        <button class="btn btn-warning m-1 ${state.lives === 0 ? "disabled" : ""}"" id="check-btn-parallel">check parallel</button>
        <button class="btn btn-warning m-1 ${state.lives === 0 ? "disabled" : ""}"" id="check-btn-series">check series</button> 
        <br>
        <button class="btn btn-secondary m-1 ${state.pictureCounter === 1 ? "disabled" : ""}" id="reset-btn">reset</button>
       
    `;
    }
    return nextElementsContainer;
}

/**
 * @returns {Array<HTMLDivElement>} Array has fixed length of two
 * */
function setupCircuitContainer(stepObject, generalizeActive, netlistContainsWires) {
    const circuitContainer = Containers.Circuit;
    const svgContainer = setupSvgDivContainerAndData(stepObject, generalizeActive, netlistContainsWires);
    circuitContainer.appendChild(svgContainer)
    return [circuitContainer, svgContainer];
}

function addInfoHelpButton(svgDiv) {
    /** @type {HTMLButtonElement} */
    let infoBtn = document.createElement("button");
    infoBtn.type = "button";
    infoBtn.id = "open-info-gif-btn";
    infoBtn.classList.add("btn", "btn-primary");
    infoBtn.style.position = "absolute";
    infoBtn.style.top = "5px";
    infoBtn.style.left = "5px";
    infoBtn.style.float = "left";
    infoBtn.style.color = colors.keyYellow;
    infoBtn.style.border = `1px solid ${colors.keyYellow}`;
    infoBtn.style.background = "none";
    infoBtn.style.fontWeight = "bold";
    infoBtn.innerText = "?";
    infoBtn.setAttribute("data-bs-toggle", "modal");
    infoBtn.setAttribute("data-bs-target", "#stepwiseInfoGif");
    infoBtn.onclick = () => {infoBtn.blur()};  // make sure focus is removed when opening modal
    svgDiv.insertAdjacentElement("afterbegin", infoBtn);
}

function divContainsZLabels(svgDiv) {
    let symbols = svgDiv.querySelectorAll(".element-label");
    let containsZ = false;
    for (let symbol of symbols) {
        if (symbol.classList[symbol.classList.length - 1].includes("Z")) {
            containsZ = true;
            break;
        }
    }
    return containsZ;
}

/**
 * @returns {HTMLDivElement}
 * */
function setupSvgDivContainerAndData(stepObject, generalizeActive, netlistContainsWires) {
    /** @type HTMLDivElement */
    const svgDiv = document.createElement('div');
    svgDiv.id = `svgDiv${state.pictureCounter}`;
    svgDiv.classList.add("svg-container", "p-2");
    svgDiv.style.border = `1px solid ${colors.currentForeground}`;
    svgDiv.style.borderRadius = "6px";
    svgDiv.style.width = "350px";
    svgDiv.style.maxWidth = "350px;";
    svgDiv.style.position = "relative";

    // Svg manipulation - set width and color for dark mode
    let svgData = stepObject.svgData;
    svgData = setSvgWidthTo(svgData, "100%");
    svgData = setSvgColorMode(svgData);
    svgDiv.innerHTML = svgData;
    let containsZ = divContainsZLabels(svgDiv);

    if (svgDiv.id === "svgDiv1" || containsZ) {
        // First svg, set valuesShown to false
        // Also set to zero if labels contain Z because they can't be toggled
        state.valuesShown.set(svgDiv.id, false);
    } else {
        // Set valuesShown to the previous state
        state.valuesShown.set(svgDiv.id, state.valuesShown.get(`svgDiv${state.pictureCounter - 1}`));
    }

    fillLabels(svgDiv);
    hideSourceLabel(svgDiv);
    hideSvgArrows(svgDiv);
    colorArrowsColorful(svgDiv);
    // SVG Data written, now add eventListeners, only afterward because they would be removed on rewrite of svgData
    if (state.pictureCounter === 1) {
        addInfoHelpButton(svgDiv);
        if (!currentCircuitIsSymbolic()) addVoltageOverlay(svgDiv);
        // Add generalize button to specific circuit groups
        if (state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.resistor ||
            state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.capacitor ||
            state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.inductor ||
            state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.mixed ||
            state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.simplifier // scanned QR code
        ) {
            addGeneralizeSwitch(svgDiv, generalizeActive, netlistContainsWires);
        }
    } else {
        // Disable switch input
        const switchInput = document.getElementById(`generalizeSwitch1`); // only 1
        if (switchInput) {
            switchInput.disabled = true;  // Disable the switch
        }
    }
    if (!currentCircuitIsSymbolic()) {
        // Add name value toggle only for non-symbolic circuits (no need to toggle between R1 and R1...:) )
        addNameValueToggleBtn(svgDiv);
    }
    return svgDiv;
}

function addVoltageOverlay(svgDiv) {
    let overlay = document.createElement("div");
    overlay.id = "voltage-overlay";
    overlay.style.color = colors.currentForeground;
    if (sourceIsAC()) {
        overlay.innerHTML = `$$ ${languageManager.currentLang.simplifier.voltageSymbol}_{${languageManager.currentLang.simplifier.totalSuffix}, ${languageManager.currentLang.simplifier.effectiveSuffix}} = ${getSourceVoltageVal()}, ` +
                            `f = ${getSourceFrequency()}$$`;
    } else {
        overlay.innerHTML = `$$ ${languageManager.currentLang.simplifier.voltageSymbol}_{${languageManager.currentLang.simplifier.totalSuffix}} = ${getSourceVoltageVal()} $$`;
    }
    svgDiv.appendChild(overlay);
}

function fillLabels(svgDiv) {
    // Initial values in svg are always ###.### ## because it will give us enough space
    // to display values without overlapping, so we need to label the elements with the correct names now
    let labels = svgDiv.querySelectorAll(".element-label");
    for (let label of labels) {
        if (label.nodeName === "path") continue;
        label.style.fill = colors.currentForeground;
        let span = label.querySelector("tspan");
        if (state.valuesShown.get(svgDiv.id)) {
            span.innerHTML = MJtoText(state.allValuesMap.get(label.classList[label.classList.length - 1]));
        } else {
            span.innerHTML = label.classList[label.classList.length - 1];
        }
    }
    // For U and I labels decide with RLC or not
    labels = svgDiv.querySelectorAll(".arrow");
    for (let label of labels) {
        if (label.nodeName === "path") continue;
        let span = label.querySelector("tspan");
        // If RLC circuit or kirchhoff, don't show U/I values
        if ((state.step0Data.componentTypes !== "RLC")
            && state.valuesShown.get(svgDiv.id)
            && (state.currentCircuitMap.selectorGroup !== window.definitions.selectorIDs.kirchhoff)) {
            // If RLC, show U/I values if values are shown
            span.innerHTML = MJtoText(state.allValuesMap.get(label.classList[label.classList.length - 1]));
        } else {
            // If RLC, don't show U/I values
            span.innerHTML = label.classList[label.classList.length - 1];
        }
    }
}

function addGeneralizeSwitch(svgDiv, generalizeActive, netlistContainsWires) {
    const switchDiv = document.createElement("div");
    switchDiv.classList.add("form-check", "form-switch");
    switchDiv.id = `generalizeSwitchDiv${state.pictureCounter}`;
    switchDiv.style.position = "absolute";
    switchDiv.style.top = "45px";
    switchDiv.style.right = "0px";

    const switchInput = document.createElement("input");
    switchInput.classList.add("form-check-input");
    switchInput.type = "checkbox";
    switchInput.id = `generalizeSwitch${state.pictureCounter}`;
    switchInput.checked = generalizeActive; // set according to netlist comment

    switchDiv.appendChild(switchInput);
    svgDiv.insertAdjacentElement("afterbegin", switchDiv);

    if (generalizeActive && !netlistContainsWires) {
        // Can not disable generalization if there are no wires in the netlist, not reversible
        switchInput.checked = true;
        switchInput.disabled = true;  // Disable the switch
    }

    // Add event listener to the input
    switchInput.addEventListener("change", async () => {
        if (switchInput.checked) {
            await state.apis.drawingConfig.lock("# --generalize-true");
            pushCircuitEventMatomo(circuitActions.ToggleGeneralizeOn);
        } else {
            await state.apis.drawingConfig.unlock("# --generalize-false");
            pushCircuitEventMatomo(circuitActions.ToggleGeneralizeOff);
        }
        let obj;
        if (state.pictureCounter === 1) {
            // Create for step 0
            obj = await state.solvers.stepwise.createStep0();
        } else {
            return;
        }
        if (obj === undefined || obj === null) {
            console.warn("Could not generalize this circuit!");
            switchInput.checked = false;  // Uncheck the switch
            switchInput.disabled = true;  // Disable the switch
            setTimeout(() => {showMessage(languageManager.currentLang.alerts.canNotGeneralize, "info", false)},0);
            await state.drawingConfigAPI.unlock("# --generalize-false");
            return;
        }
        obj = new StepObject(obj)
        // Replace the svg
        // Svg manipulation - set width and color for dark mode
        let svgData = obj.svgData;
        svgData = setSvgWidthTo(svgData, "100%");
        svgData = setSvgColorMode(svgData);

        // Show with animation for resistors, because we can :)
        // we can't :(
        if (state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.resistor) {
            replaceSVGwithoutAnimation(svgDiv, svgData);
        }
        // Show without animation for rest because capacitors and inductors are layered with invisible resistors for
        // better click handling, so animation is harder
        else if (state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.capacitor ||
                   state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.inductor ||
                   state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.mixed ||
                    state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.simplifier // no difference in scanned QR codes
        ) {
            replaceSVGwithoutAnimation(svgDiv, svgData);
        }
    });
}

function insertAndFinishSVG(svgDiv, newSvg) {
    let overlay = svgDiv.querySelector("#voltage-overlay");
    //overlay.insertAdjacentHTML("beforebegin", svgData);
    overlay.insertAdjacentElement("beforebegin", newSvg);
    let containsZ = divContainsZLabels(svgDiv);

    if (svgDiv.id === "svgDiv1" || containsZ) {
        // First svg, set valuesShown to false
        // Also set to zero if labels contain Z because they can't be toggled
        state.valuesShown.set(svgDiv.id, false);
    } else {
        // Set valuesShown to the previous state
        state.valuesShown.set(svgDiv.id, state.valuesShown.get(`svgDiv${state.pictureCounter - 1}`));
    }

    fillLabels(svgDiv);
    hideSourceLabel(svgDiv);
    hideSvgArrows(svgDiv);
    colorArrowsColorful(svgDiv);

    // Clickable again
    let electricalElements = getElementsFromSvgContainer(svgDiv);
    electricalElements = removeSourceFromElements(electricalElements);
    const nextElementsContainer = document.getElementById("nextElementsContainer");
    makeElementsClickable(electricalElements, nextElementsContainer);

    // Cleanup
    state.selectedElements = [];
    let nextElementsList = document.getElementById("next-elements-list");
    nextElementsList.innerHTML = "";
}

function replaceSVGwithoutAnimation(svgDiv, svgData) {
    // Remove old svg
    const oldSvg = svgDiv.querySelector("svg");
    oldSvg.remove();
    // Insert new SVG
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = svgData;
    const newSvg = tempDiv.querySelector("svg");
    newSvg.setAttribute("width", "100%");
    insertAndFinishSVG(svgDiv, newSvg);
}

function replaceSVGwithAnimation(svgDiv, svgData) {
    const oldSvg = svgDiv.querySelector("svg");
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = svgData;
    const newSvg = tempDiv.querySelector("svg");
    newSvg.setAttribute("width", "100%");

    let elements = getElementsFromSvgContainer(svgDiv); // all paths with an ID
    elements = removeSourceFromElements(elements);
    let sharedIds = getIDsfromElements(elements);

    const allOldElements = oldSvg.querySelectorAll("[id]");
    const animatingIds = new Set(sharedIds);

    for (const el of allOldElements) {
        if (!animatingIds.has(el.id)) {
            el.style.visibility = "hidden";
        }
    }

    // Hide element labels
    let elementLabels = oldSvg.querySelectorAll(".element-label");
    for (let label of elementLabels) {
        label.style.visibility = "hidden";
    }

    for (const id of sharedIds) {
        const oldEl = oldSvg.querySelector(`#${id}`);
        const newEl = newSvg.querySelector(`#${id}`);
        if (oldEl && newEl && oldEl.tagName === "path" && newEl.tagName === "path") {
            const from = oldEl.getAttribute("d");
            const to = newEl.getAttribute("d");

            const interpolator = flubber.interpolate(from, to);
            let progress = 0;
            const animate = () => {
                if (progress >= 1) {
                    oldEl.setAttribute("d", to);
                    return;
                }
                oldEl.setAttribute("d", interpolator(progress));
                progress += 0.02;
                requestAnimationFrame(animate);
            };
            animate();
        }
    }

    setTimeout(() => {
        oldSvg.remove();
        insertAndFinishSVG(svgDiv, newSvg);
    }, 1000);
}

function getIDsfromElements(elements) {
    let ids = [];
    for (let element of elements) {
        if (element.getAttribute('id') !== null && element.getAttribute('id') !== undefined) {
            ids.push(element.getAttribute('id'));
        }
    }
    return ids;
}

function addNameValueToggleBtn(svgDiv) {
    const nameValueToggleBtn = document.createElement("button");
    nameValueToggleBtn.type = "button";
    nameValueToggleBtn.id = `toggle-view-${state.pictureCounter}`;
    nameValueToggleBtn.classList.add("btn", "btn-secondary", "toggle-view");
    nameValueToggleBtn.style.position = "absolute";
    nameValueToggleBtn.style.top = "5px";
    nameValueToggleBtn.style.right = "5px";
    nameValueToggleBtn.style.color = colors.currentForeground;
    nameValueToggleBtn.style.border = `1px solid ${colors.currentForeground}`;
    nameValueToggleBtn.style.background = "none";
    if (state.valuesShown.get(svgDiv.id)) {
        nameValueToggleBtn.innerText = window.definitions.toggleSymbol.valuesShown;
    } else {
        nameValueToggleBtn.innerText = window.definitions.toggleSymbol.namesShown;
    }
    nameValueToggleBtn.onclick = () => {toggleNameValue(svgDiv, nameValueToggleBtn)};
    svgDiv.insertAdjacentElement("afterbegin", nameValueToggleBtn);
}

function toggleElements(svgDiv) {
     toggleElementSymbols(svgDiv);
    if (state.step0Data.componentTypes !== "RLC" && state.currentCircuitMap.selectorGroup !== window.definitions.selectorIDs.kirchhoff) {
        // Don't show U/I values in complex circuits
        toggleUISymbols(svgDiv);
    }
}

function toggleUISymbols(svgDiv) {
    let texts = svgDiv.querySelectorAll("text.current-label, text.voltage-label");
    for (let text of texts) {
        toggleText(text, svgDiv);
    }
}

function toggleElementSymbols(svgDiv) {
    let texts = svgDiv.querySelectorAll(".element-label");
    for (let text of texts) {
        if (text.classList.contains("V1")) continue;  // Source label stays hidden
        toggleText(text, svgDiv);
    }
}

function toggleText(text, svgDiv) {
    let span = text.querySelector("tspan");
    if (state.valuesShown.get(svgDiv.id)) {
        span.innerHTML = MJtoText(state.allValuesMap.get(text.classList[text.classList.length - 1]));
    } else {
        span.innerHTML = text.classList[text.classList.length - 1];
    }
}

function toggleNameValue(svgDiv, nameValueToggleBtn) {
    let containsZ = divContainsZLabels(svgDiv);
    if (containsZ) {
        setTimeout(() => {
            showMessage(languageManager.currentLang.alerts.notToggleable, "info");
        },0);
        return;
    }

    state.valuesShown.set(svgDiv.id, !state.valuesShown.get(svgDiv.id));
    toggleElements(svgDiv);
    // Toggle button icons
    if (state.valuesShown.get(svgDiv.id)) {
        nameValueToggleBtn.innerText = window.definitions.toggleSymbol.namesShown;
    } else {
        nameValueToggleBtn.innerText = window.definitions.toggleSymbol.valuesShown;
    }
}

function setupBboxRect(bbox, bboxId) {
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', bbox.x);
    rect.setAttribute('y', bbox.y);
    rect.setAttribute('width', bbox.width);
    rect.setAttribute('height', bbox.height);
    rect.setAttribute('id', bboxId);
    rect.classList.add('bounding-box');
    rect.style.pointerEvents = "none";  // to make selecting the element behind it possible
    rect.style.fill = colors.keyYellow;
    rect.style.fillOpacity = "0.3";
    return rect;
}

function createNewHighlightedBoundingBox(pathElement, bboxId) {
    const bbox = pathElement.getBBox();
    const rect = setupBboxRect(bbox, bboxId);
    pathElement.parentNode.insertBefore(rect, pathElement.nextSibling);
}

function removeElementFromList(bboxId, pathElement) {
    const listItem = document.querySelector(`li[data-bbox-id="${bboxId}"]`);
    if (listItem) {
        listItem.remove();
        let id = pathElement.getAttribute('id');
        if (id.startsWith("V")) {
            // For voltage source remove _Circle from id, since id in selectedElements is V1
            id = id.split("_")[0];
        }
        state.selectedElements = state.selectedElements.filter(e => e !== id);
    }
}

function removeExistingBoxAndText(existingBox, bboxId, pathElement) {
    existingBox.remove();
    removeElementFromList(bboxId, pathElement);
}

function addElementValueToTextBox(pathElement, bboxId, nextElementsList) {
    const value = pathElement.getAttribute('class') || 'na';
    const listItem = document.createElement('li');
    const id = pathElement.getAttribute('id') || 'no id'
    if (currentCircuitIsSymbolic()) {
        listItem.innerHTML = `\\(${id}\\)`;
    } else {
        listItem.innerHTML = `\\(${id} = ${value}\\)`;
    }
    listItem.setAttribute('data-bbox-id', bboxId);
    nextElementsList.appendChild(listItem);
    state.selectedElements.push(id);
}

/** @returns {HTMLButtonElement} */
function setupVoltageCurrentBtn() {
    /** @type {HTMLButtonElement} */
    const vcBtn = document.createElement("button");
    vcBtn.id = `vcBtn${state.pictureCounter}`
    vcBtn.classList.add("btn", "explBtn", "my-3", "mx-2");
    vcBtn.style.color = colors.currentForeground;
    vcBtn.style.borderColor = colors.currentForeground;
    vcBtn.textContent = languageManager.currentLang.simplifier.showVoltageBtn;
    vcBtn.disabled = true;
    return vcBtn;
}

/** @returns {HTMLButtonElement} */
function setupCalculationBtn() {
    /** @type {HTMLButtonElement} */
    const calcBtn = document.createElement("button");
    calcBtn.id = `calcBtn${state.pictureCounter}`
    calcBtn.classList.add("btn", "explBtn", "my-3", "mx-2");
    calcBtn.style.color = colors.currentForeground;
    calcBtn.style.borderColor = colors.currentForeground;
    calcBtn.textContent = languageManager.currentLang.simplifier.showCalculationBtn;
    calcBtn.disabled = true;
    return calcBtn;
}

async function chooseElement(pathElement, nextElementsList) {

    const bboxId = `bbox-${pathElement.getAttribute('id')}`;
    const existingBox = document.getElementById(bboxId);

    if (existingBox) {
        removeExistingBoxAndText(existingBox, bboxId, pathElement);
    } else {
        createNewHighlightedBoundingBox(pathElement, bboxId);
        addElementValueToTextBox(pathElement, bboxId, nextElementsList);
    }
    await MathJax.typesetPromise();
}

async function checkAndSimplifyNext(div){
    const contentCol = document.getElementById("content-col");
    const nextElementsContainer = document.getElementById("nextElementsContainer");
    const svgDiv = document.getElementById(`svgDiv${state.pictureCounter}`);

    if (state.selectedElements.length <= 1) {
        setTimeout(() =>
            showMessage(languageManager.currentLang.alerts.chooseAtLeastTwoElements, "warning"),
        0);
        document.getElementById("check-btn-parallel").innerHTML = "check parallel";
        document.getElementById("check-btn-series").innerHTML = "check series";
    } else {
        let elapsed;
        if (state.gamification) {
            elapsed = pauseSpeedMode();
        }

        let now = performance.now();
        let obj = new StepObject(await state.solvers.stepwise.simplifyNCpts(state.selectedElements,state.relation));
        checkAndSimplify(obj, contentCol, div);

        // adjust start time for duration of calulation
        let elapsedTime = performance.now() - now;
        if (state.speedMode && state.speedMode?.startTime) {
            state.speedMode.startTime += elapsedTime;
        }

        // Only add time if elements can be simplified, otherwise directly resume
        // Also check for speed mode because this will not be executed for the last picture, speedMode will be null
        if (state.gamification && obj.canBeSimplified && state.speedMode) {
            // Get number of elements in the current circuit
            const svgDiv = document.getElementById(`svgDiv${state.pictureCounter}`);
            let electricElements = getElementsFromSvgContainer(svgDiv);
            // Add 500ms per Element
            state.speedMode.duration -= elapsed;
            state.speedMode.duration += state.simplifierAddTime * electricElements.length;
            // Update remaining time
            state.speedMode.remaining = Math.max(0, state.speedMode.duration);
        }
        if (state.gamification && state.speedMode && state.speedMode?.paused && !obj.canBeSimplified) {
            // remaining time is time from before
            state.speedMode.duration -= elapsed;
            state.speedMode.remaining = Math.max(0, state.speedMode.duration);
            resumeSpeedMode();
        }
    }

    resetNextElements(svgDiv, nextElementsContainer);
    await MathJax.typesetPromise();
}

function checkAndSimplify(stepObject, contentCol, div) {
    if (stepObject.canBeSimplified) {
        if (notLastPicture()) {
            contentCol.append(div);
            enableLastCalcButton();
        }
        // Remove event listeners from old picture elements
        removeOldEventListeners();
        nextSimplifierStep(stepObject);
    }
    else {
        if (simplifiedStep === 2){
            setTimeout(() =>
                    showMessage(languageManager.currentLang.alerts.isNotSeries, "warning")
                , 0);
            pushCircuitEventMatomo(circuitActions.ErrIsNotSeries);
        }
        else if (simplifiedStep === 3){
            setTimeout(() =>
                    showMessage(languageManager.currentLang.alerts.isNotParallel, "warning")
                , 0);
            pushCircuitEventMatomo(circuitActions.ErrIsNotParallel);
        }
        else if (simplifiedStep === 4){
            setTimeout(() =>
                    showMessage(languageManager.currentLang.alerts.canNotSimplify, "warning")
                , 0);
            pushCircuitEventMatomo(circuitActions.ErrCanNotSimpl);
    }
        document.getElementById("check-btn-parallel").innerHTML = "check parallel";
        document.getElementById("check-btn-series").innerHTML = "check series";
        subtract1Live();
    }
}

function setupVCBtnFunctionality(vcText, contentCol, stepCalculationText) {
    const lastStepCalcBtn = document.getElementById(`calcBtn${state.pictureCounter - 1}`);
    const lastVCBtn = document.getElementById(`vcBtn${state.pictureCounter - 1}`);
    const explContainer = document.getElementById(`explBtnContainer${state.pictureCounter - 1}`);

    lastVCBtn.addEventListener("click", async () => {
        if (lastVCBtn.textContent === languageManager.currentLang.simplifier.showVoltageBtn) {
            // Open voltage/current explanation
            lastVCBtn.textContent = languageManager.currentLang.simplifier.hideVoltageBtn;
            explContainer.insertAdjacentElement("afterend", vcText);
            if (lastStepCalcBtn.textContent === languageManager.currentLang.simplifier.hideCalculationBtn) {
                lastStepCalcBtn.textContent = languageManager.currentLang.simplifier.showCalculationBtn;
                contentCol.removeChild(stepCalculationText);
            }
            await MathJax.typesetPromise();
            pushCircuitEventMatomo(circuitActions.ViewVcExplanation)
        } else {
            // Close voltage/current explanation
            lastVCBtn.textContent = languageManager.currentLang.simplifier.showVoltageBtn;
            contentCol.removeChild(vcText);
        }
    })
}

function setupCalcBtnFunctionality(stepCalculationText, contentCol, vcText) {
    const lastStepCalcBtn = document.getElementById(`calcBtn${state.pictureCounter - 1}`);
    const explContainer = document.getElementById(`explBtnContainer${state.pictureCounter - 1}`);
    let lastVCBtn;
    lastVCBtn = document.getElementById(`vcBtn${state.pictureCounter - 1}`);

    lastStepCalcBtn.addEventListener("click", async () => {
        if (lastStepCalcBtn.textContent === languageManager.currentLang.simplifier.showCalculationBtn) {
            // Open calculation explanation
            lastStepCalcBtn.textContent = languageManager.currentLang.simplifier.hideCalculationBtn;
            if (lastVCBtn.textContent === languageManager.currentLang.simplifier.hideVoltageBtn) {
                // If voltage/current explanation is open, close it
                lastVCBtn.textContent = languageManager.currentLang.simplifier.showVoltageBtn;
                contentCol.removeChild(vcText);
            }
            // Add explanation text after container
            explContainer.insertAdjacentElement("afterend", stepCalculationText);
            await MathJax.typesetPromise();
            pushCircuitEventMatomo(circuitActions.ViewZExplanation);
        } else {
            // Close calculation explanation
            lastStepCalcBtn.textContent = languageManager.currentLang.simplifier.showCalculationBtn;
            contentCol.removeChild(stepCalculationText);
        }
    })
}

function onlyOneElementLeft(electricalElements) {
    return electricalElements.length === 1;
}

function enableVoltageCurrentBtns() {
    for (let i = 1; i < state.pictureCounter; i++) {
        const vcBtn = document.getElementById(`vcBtn${i}`);
        vcBtn.disabled = false;
    }
}

function elementsLeftToBeSimplified(filteredPaths) {
    return !onlyOneElementLeft(filteredPaths);
}

function prepareNextElementsContainer(contentCol, nextElementsContainer) {
    // Delete the old one if existent
    if (document.getElementById("nextElementsContainer") != null) {
        contentCol.removeChild(document.getElementById("nextElementsContainer"));
    }
    contentCol.appendChild(nextElementsContainer);
    // After appending, enable the button
    enableCheckBtnParallel();
    enableCheckBtnSeries();
}

function checkAndAddExplanationButtons(stepCalculationText, contentCol, stepVoltageCurrentText) {
    if (state.pictureCounter > 1) {
        setupCalcBtnFunctionality(stepCalculationText, contentCol, stepVoltageCurrentText);
        setupVCBtnFunctionality(stepVoltageCurrentText, contentCol, stepCalculationText);
    }
}

/**
 * @returns {Array<HTMLParagraphElement> | Array<string>} Array has fixed length of two
 * */
function generateTexts(stepObject) {
    if (stepObject.step === "step0") return ["", ""];
    let stepCalculationText = generateTextForZ(stepObject);
    stepCalculationText.style.color = colors.currentForeground;

    let stepVoltageCurrentText = generateTextForVoltageCurrent(stepObject);
    stepVoltageCurrentText.style.color = colors.currentForeground;
    return [stepCalculationText, stepVoltageCurrentText];
}

function finishCircuit(contentCol) {
    showVariableConfetti();
    enableVoltageCurrentBtns();
    showArrows(contentCol);
    pushCircuitEventMatomo(circuitActions.Finished);
}

function setupStepButtonsFunctionality(div) {
    document.getElementById("reset-btn").addEventListener('click', async () => {
        if (this.wasAborted) pushCircuitEventMatomo(circuitActions.Aborted, state.pictureCounter);
        /** @type {SelectionSB} */
        let mainSelector = pageManager.pages.newSelectPage.content.accordion.selector
        await mainSelector.circuitSelectorStartButtonPressed(state.currentCircuitMap, window.definitions.mode.learn)

        // Can only be after step 1 because the first step can't be reset, so no need to check
        pushCircuitEventMatomo(circuitActions.Reset, state.pictureCounter);
    });
    // Check btn parallel clicked, set spinner inside and simplify next step
    document.getElementById("check-btn-parallel").addEventListener('click', async () => {
        if (state.checkBtnParallelAlreadyClicked) return;
        state.checkBtnParallelAlreadyClicked = true;

        const btn = document.getElementById("check-btn-parallel");
        btn.classList.add("disabled");
        btn.innerHTML = "<span class='spinner-border spinner-border-sm'></span>";
        state.relation = "parallel";
        try {
            await checkAndSimplifyNext(div);
        } finally {
            state.checkBtnParallelAlreadyClicked = false;
            state.relation = "null";
            btn.classList.remove("disabled");
            btn.innerHTML = "check parallel";
        }
    });
    // Check btn series clicked, set spinner inside and simplify next step
    document.getElementById("check-btn-series").addEventListener('click', async () => {
        if (state.checkBtnSeriesAlreadyClicked) return;
        state.checkBtnSeriesAlreadyClicked = true;

        const btn = document.getElementById("check-btn-series");
        btn.classList.add("disabled");
        btn.innerHTML = "<span class='spinner-border spinner-border-sm'></span>";
        state.relation = "series";
        try {
            await checkAndSimplifyNext(div);
        } finally {
            state.checkBtnSeriesAlreadyClicked = false;
            state.relation = "null";
            btn.classList.remove("disabled");
            btn.innerHTML = "check series";
        }
    });
}

function removeOldEventListeners() {
    const svgDiv = document.getElementById(`svgDiv${state.pictureCounter}`);
    let electricElements = getElementsFromSvgContainer(svgDiv);
    for (let element of electricElements) {
        // Clone the node and replace its original with the clone, this removes all event listeners
        let clone = element.cloneNode(true);
        element.parentNode.replaceChild(clone, element);
    }
}

function getAllElementsAndMakeClickable(nextElementsContainer, electricalElements) {
    const nextElementsList = nextElementsContainer.querySelector(`#next-elements-list`);
    electricalElements.forEach(element => setStyleAndEvent(element, nextElementsList));
}

/**
 * @returns {Array<HTMLButtonElement>} Array has fixed length of two
 */
function setupExplanationButtons() {
    const newCalcBtn = setupCalculationBtn();
    const newVCBtn = setupVoltageCurrentBtn();
    return [newCalcBtn, newVCBtn];
}

function makeElementsClickable(electricalElements, nextElementsContainer) {
    if (elementsLeftToBeSimplified(electricalElements)) {
        getAllElementsAndMakeClickable(nextElementsContainer, electricalElements);
    }
}

function congratsAndVCDisplayIfFinished(electricalElements, contentCol, stepObject) {
    if (onlyOneElementLeft(electricalElements)) {
        addFirstVCExplanation(stepObject);
        addSolutionsButton();
        finishCircuit(contentCol);
        if (!state.currentCircuitFromQrScan && !state.currentCircuitFromUserZip) {
            // Only add a "next circuit" button if not from QR scan
            let nextCircuitBtn = createNextCircuitButton();
            contentCol.appendChild(nextCircuitBtn);
            // Add finished circuit to localStorage
            saveFinishedCircuitAndUpdateSelectorCounters();
        }
        // Finish speedmode
        if (state.gamification) {
            stopSpeedModeTimer();
            let speedModeBar = document.getElementById("speedModeBar");
            speedModeBar?.remove();
        }

    }
}

function prepareAllValuesMap() {
    // Remove null values
    for (let k of state.allValuesMap.keys()) {
        if (k === null || k === undefined || k === "")
            state.allValuesMap.delete(k);
    }
    // Sort by key names
    state.allValuesMap = new Map([...state.allValuesMap.entries()].sort());
}

function cloneAndAdaptStep0Svg() {
    let originalStep0Svg = document.getElementById("svgDiv1");
    // check if in the original step the names are shown or the values
    let clonedSvgData;
    let toggleBtn = originalStep0Svg.querySelector("#toggle-view-1");
    if (toggleBtn !== null) {
        // We have a toggle btn so check which state it is in
        if (state.valuesShown.get("svgDiv1")) {
            // copy the svg with names shown
            originalStep0Svg.querySelector("#toggle-view-1").click();
            clonedSvgData = originalStep0Svg.cloneNode(true);
            // And click again so the original state is shown again
            originalStep0Svg.querySelector("#toggle-view-1").click();
        } else {
            clonedSvgData = originalStep0Svg.cloneNode(true);
        }
    } else {
        clonedSvgData = originalStep0Svg.cloneNode(true);
    }
    clonedSvgData.id = "clonedOverviewSvg";
    // Adapt svg data, remove info, toggle btn and generalize btn
    clonedSvgData.removeChild(clonedSvgData.querySelector("#open-info-gif-btn"));
    let toggleBtnClone = clonedSvgData.querySelector("#toggle-view-1");
    if (toggleBtnClone !== null) {
        // Can be null for symbolic circuits
        clonedSvgData.removeChild(toggleBtnClone);
    }
    let generalizeSwitch = clonedSvgData.querySelector("#generalizeSwitchDiv1");
    if (generalizeSwitch !== null) {
        clonedSvgData.removeChild(generalizeSwitch);
    }
    let bboxes = clonedSvgData.getElementsByClassName("bounding-box");
    for (let bbox of bboxes) {
        bbox.style.display = "none";
    }
    clonedSvgData.style.width = "";  // let the table adjust itself to the screensize
    // remove volt overlay
    let overlay = clonedSvgData.querySelector("#voltage-overlay");
    if (overlay !== null) {
        clonedSvgData.removeChild(overlay);
    }
    return clonedSvgData;
}

function addSolutionsButton() {
    const solBtnContainer = createSolutionsBtnContainer();
    const solBtn = createSolutionsBtn();
    addBtnToContainer(solBtnContainer, solBtn);
    prepareAllValuesMap();
    let table = generateSolutionsTable();
    let clonedSvgData = cloneAndAdaptStep0Svg();
    clonedSvgData.appendChild(table);

    showArrows(clonedSvgData);
    let div = document.createElement("div");
    div.classList.add("circuit-container", "row", "justify-content-center");
    div.appendChild(clonedSvgData);

    solBtn.addEventListener("click", async () => {
        if (solBtn.textContent === languageManager.currentLang.simplifier.solutionsBtn) {
            // Open explanation
            solBtn.textContent = languageManager.currentLang.simplifier.hideVoltageBtn;
            solBtnContainer.appendChild(div);
            await MathJax.typesetPromise();
            pushCircuitEventMatomo(circuitActions.ViewSolutions);
        } else {
            // Close explanation
            solBtn.textContent = languageManager.currentLang.simplifier.solutionsBtn;
            solBtnContainer.removeChild(div);
        }
    })
}

function addFirstVCExplanation(stepObject) {
    const totalCurrentContainer = createTotalCurrentContainer();
    const totalCurrentBtn = createTotalCurrentBtn();
    addBtnToContainer(totalCurrentContainer, totalCurrentBtn);
    let text = generateTextElement(stepObject);

    totalCurrentBtn.addEventListener("click", async () => {
        if (totalCurrentBtn.textContent === languageManager.currentLang.simplifier.firstVCStepBtn) {
            // Open explanation
            totalCurrentBtn.textContent = languageManager.currentLang.simplifier.hideVoltageBtn;
            totalCurrentContainer.appendChild(text);
            await MathJax.typesetPromise();
            pushCircuitEventMatomo(circuitActions.ViewTotalExplanation);
        } else {
            // Close explanation
            totalCurrentBtn.textContent = languageManager.currentLang.simplifier.firstVCStepBtn;
            totalCurrentContainer.removeChild(text);
        }
    })
}

function addBtnToContainer(container, element) {
    document.getElementById("reset-btn").insertAdjacentElement("beforebegin", container);
    container.appendChild(element);
}

function generateTextElement(stepObject) {
    let text = document.createElement("p");
    text.innerHTML = generateTextForTotalCurrent(stepObject);
    return text;
}

function generateVZIUMaps() {
    let vMap = new Map();
    let iMap = new Map();
    let uMap = new Map();
    let zMap = new Map();
    let zPMap = new Map();
    for (let [key, value] of state.allValuesMap.entries()) {
        if (key === null) continue;
        if (key === undefined) continue;
        if (key.startsWith('R') || key.startsWith('C') || key.startsWith('L')) {
            vMap.set(key, value);
        } else if (key.startsWith('U') || key.startsWith('V')) {
            uMap.set(key, value);
        } else if (key.startsWith('I')) {
            iMap.set(key, value);
        } else if (key.startsWith('Z')) {
            if (key.startsWith('Zpolar')) {
                zPMap.set(key.replace('polar', ''), value);
            } else {
                zMap.set(key, value);
            }
        }
    }
    return {vMap, zMap, zPMap, iMap, uMap};
}

function createRLCTable(vMap, helperValueRegex, tableData, color, zMap, zPMap, uMap, iMap) {
    for (let [key, value] of vMap.entries()) {
        if (helperValueRegex.test(key)) continue;
        let iKey = "I" + key.slice(1);
        let uKey = languageManager.currentLang.simplifier.voltageSymbol + key.slice(1);
        let zKey = `Z_{${key}}`;
        tableData += `<tr>
            <td style="color: ${color}">$$${key} = ${value}$$</td>
            <td style="color: ${color}">$$\\underline{${zKey}} = ${zMap._get(zKey)}$$</td>
            <td style="color: ${color}">$$\\underline{${zKey}} = ${zPMap._get(zKey)}$$</td>
            <td style="color: ${color}">$$\\underline{${uKey}} = ${uMap._get(uKey)}$$</td>
            <td style="color: ${color}">$$\\underline{${iKey}} = ${iMap._get(iKey)}$$</td>
            </tr>`;
    }
    if (state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.kirchhoff) {
        // Return table without total values since nothing is simplified
        return tableData;
    }
    // Total values
    let iTot = `I${languageManager.currentLang.simplifier.totalSuffix}`;
    let uTot = `${languageManager.currentLang.simplifier.voltageSymbol}${languageManager.currentLang.simplifier.totalSuffix}`;
    let zTot = `Z${languageManager.currentLang.simplifier.totalSuffix}`;
    tableData += `<tr>
        <td style="color: ${color}">-</td>
        <td style="color: ${color}">$$\\underline{Z_{${languageManager.currentLang.simplifier.totalSuffix}}} = ${zMap._get(zTot)}$$</td>
        <td style="color: ${color}">$$\\underline{Z_{${languageManager.currentLang.simplifier.totalSuffix}}} = ${zPMap._get(zTot)}$$</td>
        <td style="color: ${color}">$$\\underline{${languageManager.currentLang.simplifier.voltageSymbol}_{${languageManager.currentLang.simplifier.totalSuffix}}} = ${uMap._get(uTot)}$$</td>
        <td style="color: ${color}">$$\\underline{I_{${languageManager.currentLang.simplifier.totalSuffix}}} = ${iMap._get(iTot)}$$</td>
        </tr>`;
    return tableData;
}

function createStandardTable(vMap, helperValueRegex, tableData, color, uMap, iMap) {
    for (let [key, value] of vMap.entries()) {
        if (helperValueRegex.test(key)) continue;
        let iKey = "I" + key.slice(1);
        let uKey = languageManager.currentLang.simplifier.voltageSymbol + key.slice(1);
        tableData += `<tr>
            <td style="color: ${color}">$$${key} = ${value}$$</td>
            <td style="color: ${color}">$$${uKey} = ${renameVSrc(uMap._get(uKey))}$$</td>
            <td style="color: ${color}">$$${iKey} = ${renameVSrc(iMap._get(iKey))}$$</td>
            </tr>`;
    }
    return tableData;
}

function sortMapByKeyIndices(vMap) {
    return new Map([...vMap.entries()].sort((a, b) => {
        const numA = a[0].match(/\d+/);
        const numB = b[0].match(/\d+/);

        if (!numA && !numB) return 0; // Both keys don't have numbers
        if (!numA) return 1; // a doesn't have a number -> at end
        if (!numB) return -1; // b doesn't have a number -> a stays

        return parseInt(numA[0]) - parseInt(numB[0]);
    }));
}

function generateSolutionsTable() {
    let table = document.createElement("div");
    table.classList.add("table-responsive");
    let isDarkMode = document.getElementById("darkmode-switch").checked;
    let tableData, color;
    color = ((isDarkMode) ? colors.keyLight : colors.keyDark);
    if (isDarkMode) {
        tableData = `<table id="solutionsTable" class="table table-dark"><tbody>`;
    } else {
        tableData = `<table id="solutionsTable" class="table table-light"><tbody>`;
    }

    let {vMap, zMap, zPMap, iMap, uMap} = generateVZIUMaps();
    // Sort map after key number (C1, R2, C3, ...)
    vMap = sortMapByKeyIndices(vMap);
    let helperValueRegex = /[A-Z]s\d*/;
    if (!currentCircuitIsSymbolic() && state.step0Data.componentTypes === "RLC") {
        tableData = createRLCTable(vMap, helperValueRegex, tableData, color, zMap, zPMap, uMap, iMap);
    } else {
        tableData = createStandardTable(vMap, helperValueRegex, tableData, color, uMap, iMap);
    }

    tableData += `</tbody></table></div>`;
    table.innerHTML = tableData;
    return table;
}


// *********************************************************************************************************************
// ***************************** Bundle: src\pages\simplifier\stepwise\simplifierHelper.js *****************************
// *********************************************************************************************************************
function notLastPicture() {
    // Because on the last picture, this element won't exist
    return document.getElementById("nextElementsContainer") != null;
}

function setSvgColorMode(svgData) {
    if (colors.currentForeground === colors.keyLight) {
        return svgData.replaceAll(colors.lightModeSvgStrokeColor, colors.darkModeSvgStrokeColor);
    } else {
        return svgData.replaceAll(colors.darkModeSvgStrokeColor, colors.lightModeSvgStrokeColor);
    }
}

function enableCheckBtnParallel() {
    document.getElementById("check-btn-parallel").disabled = false;
}

function enableCheckBtnSeries() {
    document.getElementById("check-btn-series").disabled = false;
}

function enableLastCalcButton() {
    setTimeout(() => {
        let lastPicture = state.pictureCounter - 1;
        const lastCalcBtn = document.getElementById(`calcBtn${lastPicture}`);
        lastCalcBtn.disabled = false;
    }, 100);
}

async function getCircuitInfo() {
    let circuitInfoPath = await stepSolve.createCircuitInfo();
    let circuitInfoFile = await state.pyodide.FS.readFile(circuitInfoPath, {encoding: "utf8"});
    return JSON.parse(circuitInfoFile);

}

/**
 * First function to be called when the user starts the simplifier.
 * It initializes the step solver and creates the first step (step 0).
 * @param circuitMap {CircuitMap}  - The circuit map containing the circuit file and source directory.
 * @returns {Step0Object}
 */
async function createAndShowStep0(circuitMap) {
    try {
        let paramMap = createParamMap();
        let netlist;
        let generalizeActive = false;
        let netlistContainsWires = false;

        await state.solvers.stepwise.init(circuitMap);

        // Check if generalize is possible
        if (window.definitions.generalizePossible.includes(state.currentCircuitMap.selectorGroup)) {
            netlist = await state.apis.pyodide.readFile(circuitMap.circuitPath+`/${circuitMap.circuitFile}`);

            // Check netlist comments
            let [optionsStr, cleanedNetlist] = extractCommentsAndNetlist(netlist);
            if (optionsStr.includes("--generalize-true")) {
                generalizeActive = true;
            } else if (optionsStr.includes("--generalize-false")) {
                generalizeActive = false;
            } else if (optionsStr.includes("--generalize")) {
                generalizeActive = true; // Generalize without parameter means active
            }
            // Check if wires inside netlist, check if any line starts with "W"
            if (cleanedNetlist.split("\n").some(line => line.startsWith("W"))) {
                // There is at least one wire
                netlistContainsWires = true;
            }
        }

        state.step0Data = await state.solvers.stepwise.createStep0();
        state.currentStep = 0;
        state.allValuesMap.set(`${paramMap.get("volt")}${paramMap.get("total")}`, getSourceVoltageVal());
        state.allValuesMap.set(`I${paramMap.get("total")}`, getSourceCurrentVal());

        nextSimplifierStep(state.step0Data, generalizeActive, netlistContainsWires);
    } catch (error) {
        console.trace(error)
        console.error("Error creating step 0: " + error);
        showMessage(error, "error", false);
        pushErrorEventMatomo(errorActions.step0Error, "(simplifier) " + error);
    }
}

function createSimplHeading() {
    let simplHeading = document.createElement("div");
    simplHeading.classList.add("h5");
    simplHeading.innerHTML = languageManager.currentLang.simplifier.StepwiseHeading;
    simplHeading.style.color = colors.currentForeground;
    simplHeading.style.marginTop = "15px";
    simplHeading.style.width = "350px";
    simplHeading.style.position = "relative";
    simplHeading.style.margin = "auto";
    simplHeading.id = "simplifier-heading";
    return simplHeading;
}

function createTotalCurrentContainer() {
    const firstStepContainer = document.createElement("div");
    firstStepContainer.id = "firstVCStepContainer";
    firstStepContainer.classList.add("container", "justify-content-center");
    return firstStepContainer;
}

function createSolutionsBtnContainer() {
    const solutionsContainer = document.createElement("div");
    solutionsContainer.id = "solutionsBtnContainer";
    solutionsContainer.classList.add("container", "mb-5", "justify-content-center");
    return solutionsContainer;
}

function createTotalCurrentBtn() {
    const totalCurrentBtn = setupVoltageCurrentBtn();
    totalCurrentBtn.textContent = languageManager.currentLang.simplifier.firstVCStepBtn;
    totalCurrentBtn.disabled = false;
    return totalCurrentBtn;
}

function createSolutionsBtn() {
    const totalCurrentBtn = setupVoltageCurrentBtn();
    totalCurrentBtn.textContent = languageManager.currentLang.simplifier.solutionsBtn;
    totalCurrentBtn.disabled = false;
    return totalCurrentBtn;
}

function setStyleAndEvent(element, nextElementsList) {
    element.style.pointerEvents = "bounding-box";
    element.style.cursor = 'pointer';
    element.addEventListener('click', () =>
        chooseElement(element, nextElementsList)
    );
}

function colorArrowsColorful(svgDiv) {
    let labels = svgDiv.querySelectorAll(".arrow");
    for (let label of labels) {
        if (label.classList.contains("voltage-label")) {
            label.style.color = colors.voltageBlue;
            label.style.stroke = colors.voltageBlue;
            label.style.fill = colors.voltageBlue;
            label.style.opacity = "0.8";
        } else if (label.classList.contains("current-label")) {
            label.style.color = colors.currentRed;
            label.style.stroke = colors.currentRed;
            label.style.fill = colors.currentRed;
            label.style.opacity = "0.8";
        }
    }
}

async function highlightHelpButton() {
    let helpBtn = document.getElementById("open-info-gif-btn");
    if (helpBtn) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        helpBtn.style.transition = "background 0.5s, color 0.5s";
        helpBtn.style.background = colors.keyYellow;
        helpBtn.style.color = colors.bootstrapDark;

        setTimeout(() => {
            helpBtn.style.background = "none";
            helpBtn.style.color = colors.keyYellow;
        }, 500);
    }
}


// *********************************************************************************************************************
// ******************************* Bundle: src\pages\simplifier\stepwise\stepwiseModal.js ******************************
// *********************************************************************************************************************
class StepwiseModal extends Modal{
    constructor()
    {
        let idLangMap = new Map([
            ["info-gif-close-btn", () => languageManager.currentLang.simplifier.closeBtn],
            ["info-gif-title", () => languageManager.currentLang.simplifier.infoGifHeading],
            ["info-gif-text", () => languageManager.currentLang.simplifier.infoGifText],
        ])
        super(idLangMap, "stepwiseInfoGif");
    }

    get html()
    {
        return `
        <div class="modal modal-sm fade" id="${this.mainID}" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header justify-content-center" id="info-gif-header">
                        <h5 class="modal-title" id="info-gif-title"></h5>
                    </div>
                    <div class="modal-body" id="info-gif-body">
                        <p id="info-gif-text" class="text-center"></p>
                        <img loading="lazy" class="img-fluid rounded mx-auto d-block" src="./src/resources/simplifier/simplifier.gif" alt="click on two elements and then on check to simplify these two elements">
                    </div>
                    <div class="modal-footer justify-content-center" id="info-gif-footer">
                        <button id="info-gif-close-btn" type="button" class="btn btn-secondary" data-bs-dismiss="modal">${languageManager.currentLang.simplifier.closeBtn}</button>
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

        this.updateColor();
        this.updateLang();

        // a fragment can be added via document.appendChild() without error and does not add anything to the dom to keep
        // the implementation of setup consistent
        return new DocumentFragment()
    }

    updateLang()
    {
        super.updateLang();
    }

    updateColor()
    {
        super.updateColor();
    }

    addEventListeners()
    {

    }

    afterPyodideLoaded()
    {

    }
}

// *********************************************************************************************************************
// ******************************* Bundle: src\pages\simplifier\stepwise\stepwisePage.js *******************************
// *********************************************************************************************************************
/**
 * Page where tasks are solved that involve simplifying a circuit stepwise (with series and parallel relations).
 * Those circuits can consist of resistors, capacitors, inductors or a mixture of those. The circuits could be
 * symbolic but that get pretty ugly fast (unreadable)
 * @extends SimplifierPage
 */
class StepwisePage extends SimplifierPage{
    constructor() {
        let content = {
            modal: new StepwiseModal(),
        }
        // <pageName>-page-container (id of div on index.htlm)
        super(content, "StepwisePage");
    }

    setup() {
        if (!super.beforeSetup()) return;
        document.body.appendChild(this.content.modal.setup());
        super.afterSetup();
    }

    reset(calledFromResetBtn = false){
        this.invalidate();
        SimplifierPage.clear();
        state.valuesShown = new Map();
        state.selectedElements = [];
        state.pictureCounter = 0;
        state.allValuesMap = new Map();
        scrollBodyToTop();
        state.apis.drawingConfig.unlock("# --generalize-false");
    }

    async initialize(){
        if (!super.beforeInit) return
        //setup of content
        try{
            if (!state.pyodideReady &&
                !(state.currentCircuitMap.selectorGroup === window.definitions.selectorIDs.quickstart)) {
                console.warn("stepwise solver called before init")
                return;
            }
            this.reset()

            await createAndShowStep0(state.currentCircuitMap);
            //The div element that contains the SVG representation of the circuit diagram.
            const svgDiv = document.querySelector('.svg-container');
            //The div element that contains the list of elements that have been clicked or selected in the circuit diagram.
            const nextElementsContainer = document.querySelector('.next-elements-container');
            if (svgDiv && nextElementsContainer) {
                resetNextElements(svgDiv, nextElementsContainer);
            }
            super.afterInit();
        }
        catch (error) {
            console.trace(error)
            showMessage(error, "error", false);
        }
    }
}

// *********************************************************************************************************************
// **************************** Bundle: src\pages\simplifier\wheatstone\explanationTexts.js ****************************
// *********************************************************************************************************************
function getExplanation(values) {
    let voltSym = languageManager.currentLang.simplifier.voltageSymbol;
    let str = "";
    str += `<h5 class="text-center">${languageManager.currentLang.wheatstone.explanationTitle}</h5>`;
    str += `<div class="text-center">
                <p class="mb-1">$$${voltSym}q \\cdot \\left(\\frac{R2}{R1 + R2} - \\frac{R4}{R3 + R4}\\right) = ${voltSym}m$$</p>
            </div><br>`;
    if (state.unknown === "R1") {
        str += r1Explanation(values);
    } else if (state.unknown === "R2") {
        str += r2Explanation(values);
    } else if (state.unknown === "R3") {
        str += r3Explanation(values);
    } else if (state.unknown === "R4") {
        str += r4Explanation(values);
    } else if (state.unknown === "Um") {
        str += umExplanation(values);
    } else if (state.unknown === "Uq") {
        str += uqExplanation(values);
    } else if (twoResistorsUnkown()) {
        str += twoResistorsUnknownExplanation(values);
    }
    return str;
}

function twoResistorsUnkown() {
    // Unknown is a string with the missing values, so R1R2 means R1 and R2 are unknown
    // R2R1 will not happen since the order is always R1, R2, R3, R4 (see function createCells(table))
    let unknown = state.unknown;
    return (unknown === "R1R2" || unknown === "R1R3" || unknown === "R1R4" ||
        unknown === "R2R3" || unknown === "R2R4" || unknown === "R3R4");
}

function r1Explanation(values) {
    if (values.Um === 0) {
        return relationFormula(values);
    }
    let uq = languageManager.currentLang.simplifier.voltageSymbol + "q";
    let um = languageManager.currentLang.simplifier.voltageSymbol + "m";
    let r1Val = values.R1 + "\\Omega";
    let r2Val = values.R2 + "\\Omega";
    let r3Val = values.R3 + "\\Omega";
    let r4Val = values.R4 + "\\Omega";
    let uqVal = values.Uq + "V";
    let umVal = values.Um + "V";
    let str = `<h5>${languageManager.currentLang.wheatstone.rearrangeFor} R1</h5>`;
    str += `<div class="text-center">
                <p class="mb-1">$$\\frac{${um}}{${uq}} = \\frac{R2}{R1+R2} - \\frac{R4}{R3+R4}$$</p>
                <p class="mb-1">$$\\frac{R2}{R1+R2} = \\frac{${um}}{${uq}} + \\frac{R4}{R3+R4}$$</p>
                <p class="mb-1">$$R1 = \\frac{R2}{\\frac{${um}}{${uq}} + \\frac{R4}{R3+R4}} - R2$$</p>
                <p class="mb-1">$$R1 = \\frac{${r2Val}}{\\frac{${umVal}}{${uqVal}} + \\frac{${r4Val}}{${r3Val}+${r4Val}}} - ${r2Val}$$</p>
                <p class="mb-1">$$R1 = ${r1Val}$$</p>
            </div>`;
    return str;
}

function r2Explanation(values) {
    if (values.Um === 0) {
        return relationFormula(values);
    }
    let uq = languageManager.currentLang.simplifier.voltageSymbol + "q";
    let um = languageManager.currentLang.simplifier.voltageSymbol + "m";
    let r1Val = values.R1 + "\\Omega";
    let r2Val = values.R2 + "\\Omega";
    let r3Val = values.R3 + "\\Omega";
    let r4Val = values.R4 + "\\Omega";
    let uqVal = values.Uq + "V";
    let umVal = values.Um + "V";
    let str = `<h5>${languageManager.currentLang.wheatstone.rearrangeFor} R2</h5>`;
    str += `<div class="text-center">
                <p class="mb-1">$$\\frac{${um}}{${uq}} = \\frac{R2}{R1+R2} - \\frac{R4}{R3+R4}$$</p>
                <p class="mb-1">$$\\frac{R2}{R1+R2} = \\frac{${um}}{${uq}} + \\frac{R4}{R3+R4}$$</p>
                <p class="mb-1">$$R2 = (R1+R2) \\cdot \\left(\\frac{${um}}{${uq}} + \\frac{R4}{R3+R4}\\right)$$</p>
                <p class="mb-1">$$R2 = R1\\cdot\\frac{${um}}{${uq}} +  R1\\cdot\\frac{R4}{R3+R4} +  R2\\cdot\\frac{${um}}{${uq}} +  R2\\cdot\\frac{R4}{R3+R4}$$</p>
                <p class="mb-1">$$R2\\cdot\\left(1-\\frac{${um}}{${uq}} - \\frac{R4}{R3+R4}\\right) = R1\\cdot\\frac{${um}}{${uq}} +  R1\\cdot\\frac{R4}{R3+R4}$$</p>
                <p class="mb-1">$$R2 = \\frac{R1\\cdot\\frac{${um}}{${uq}} +  R1\\cdot\\frac{R4}{R3+R4}}{1-\\frac{${um}}{${uq}} - \\frac{R4}{R3+R4}}$$</p>
                <p class="mb-1">$$R2 = \\frac{${r1Val}\\cdot\\frac{${umVal}}{${uqVal}} +  ${r1Val}\\cdot\\frac{${r4Val}}{${r3Val}+${r4Val}}}{1-\\frac{${umVal}}{${uqVal}} - \\frac{${r4Val}}{${r3Val}+${r4Val}}}$$</p>
                <p class="mb-1">$$R2 = ${r2Val}$$</p>
            </div>`;
    return str;
}

function r3Explanation(values) {
    if (values.Um === 0) {
        return relationFormula(values);
    }
    let uq = languageManager.currentLang.simplifier.voltageSymbol + "q";
    let um = languageManager.currentLang.simplifier.voltageSymbol + "m";
    let r1Val = values.R1 + "\\Omega";
    let r2Val = values.R2 + "\\Omega";
    let r3Val = values.R3 + "\\Omega";
    let r4Val = values.R4 + "\\Omega";
    let uqVal = values.Uq + "V";
    let umVal = values.Um + "V";
    let str = `<h5>${languageManager.currentLang.wheatstone.rearrangeFor} R3</h5>`;
    str += `<div class="text-center">
                <p class="mb-1">$$\\frac{${um}}{${uq}} = \\frac{R2}{R1+R2} - \\frac{R4}{R3+R4}$$</p>
                <p class="mb-1">$$\\frac{R4}{R3+R4} = \\frac{R2}{R1+R2} - \\frac{${um}}{${uq}}$$</p>
                <p class="mb-1">$$R3 = \\frac{R4}{\\frac{R2}{R1+R2} - \\frac{${um}}{${uq}}} - R4$$</p>
                <p class="mb-1">$$R3 = \\frac{${r4Val}}{\\frac{${r2Val}}{${r1Val}+${r2Val}} - \\frac{${umVal}}{${uqVal}}} - ${r4Val}$$</p>
                <p class="mb-1">$$R3 = ${r3Val}$$</p>
            </div>`;
    return str;
}

function r4Explanation(values) {
    if (values.Um === 0) {
        return relationFormula(values);
    }
    let uq = languageManager.currentLang.simplifier.voltageSymbol + "q";
    let um = languageManager.currentLang.simplifier.voltageSymbol + "m";
    let r1Val = values.R1 + "\\Omega";
    let r2Val = values.R2 + "\\Omega";
    let r3Val = values.R3 + "\\Omega";
    let r4Val = values.R4 + "\\Omega";
    let uqVal = values.Uq + "V";
    let umVal = values.Um + "V";
    let str = `<h5>${languageManager.currentLang.wheatstone.rearrangeFor} R4</h5>`;
    str += `<div class="text-center">
                <p class="mb-1">$$\\frac{${um}}{${uq}} = \\frac{R2}{R1+R2} - \\frac{R4}{R3+R4}$$</p>
                <p class="mb-1">$$\\frac{R4}{R3+R4} = \\frac{R2}{R1+R2} - \\frac{${um}}{${uq}}$$</p>
                <p class="mb-1">$$R4 = (R3+R4) \\cdot \\left(\\frac{R2}{R1+R2} - \\frac{${um}}{${uq}}\\right)$$</p>
                <p class="mb-1">$$R4 = R3 \\cdot \\frac{R2}{R1+R2} - R3 \\cdot \\frac{${um}}{${uq}} + R4 \\cdot \\frac{R2}{R1+R2} - R4 \\cdot \\frac{${um}}{${uq}}$$</p>
                <p class="mb-1">$$R4 \\cdot \\left(1 - \\frac{R2}{R1+R2} + \\frac{${um}}{${uq}}\\right) = R3 \\cdot \\frac{R2}{R1+R2} - R3 \\cdot \\frac{${um}}{${uq}}$$</p>
                <p class="mb-1">$$R4 = \\frac{R3 \\cdot \\frac{R2}{R1+R2} - R3 \\cdot \\frac{${um}}{${uq}}}{1 - \\frac{R2}{R1+R2} + \\frac{${um}}{${uq}}}$$</p>
                <p class="mb-1">$$R4 = \\frac{${r3Val} \\cdot \\frac{${r2Val}}{${r1Val}+${r2Val}} - ${r3Val} \\cdot \\frac{${umVal}}{${uqVal}}}{1 - \\frac{${r2Val}}{${r1Val}+${r2Val}} + \\frac{${umVal}}{${uqVal}}}$$</p>
                <p class="mb-1">$$R4 = ${r4Val}$$</p>
            </div>`;
    return str;
}

function umExplanation(values) {
    let um = languageManager.currentLang.simplifier.voltageSymbol + "m";
    let r1Val = values.R1 + "\\Omega";
    let r2Val = values.R2 + "\\Omega";
    let r3Val = values.R3 + "\\Omega";
    let r4Val = values.R4 + "\\Omega";
    let uqVal = values.Uq + "V";
    let umVal = values.Um + "V";
    return `<div class="text-center">
                <p class="mb-1">$$ ${um} =  ${uqVal} \\cdot \\left(\\frac{${r2Val}}{${r1Val} + ${r2Val}} - \\frac{${r4Val}}{${r3Val} + ${r4Val}}\\right)$$</p>
                <p class="mb-1">$$ ${um} =  ${umVal}$$</p>
            </div><br>`;
}

function uqExplanation(values) {
    let uq = languageManager.currentLang.simplifier.voltageSymbol + "q";
    let um = languageManager.currentLang.simplifier.voltageSymbol + "m";
    let r1Val = values.R1 + "\\Omega";
    let r2Val = values.R2 + "\\Omega";
    let r3Val = values.R3 + "\\Omega";
    let r4Val = values.R4 + "\\Omega";
    let uqVal = values.Uq + "V";
    let umVal = values.Um + "V";
    return `<div class="text-center">
                <p class="mb-1">$$${uq} = \\frac{${um}}{\\left(\\frac{R2}{R1 + R2} - \\frac{R4}{R3 + R4}\\right)}$$</p>
                <p class="mb-1">$$${uq} = \\frac{${umVal}}{\\left(\\frac{${r2Val}}{${r1Val} + ${r2Val}} - \\frac{${r4Val}}{${r3Val} + ${r4Val}}\\right)}$$</p>
                <p class="mb-1">$$${uq} = ${uqVal}$$</p>
            </div><br>`;
}

function twoResistorsUnknownExplanation(values) {
    let uq = languageManager.currentLang.simplifier.voltageSymbol + "q";
    let um = languageManager.currentLang.simplifier.voltageSymbol + "m";
    let r1Val = values.R1 + "\\Omega";
    let r2Val = values.R2 + "\\Omega";
    let r3Val = values.R3 + "\\Omega";
    let r4Val = values.R4 + "\\Omega";
    let uqVal = values.Uq + "V";
    let umVal = values.Um + "V";
    let str = "";
    if (values.Um === 0) {
        str += "<div class='text-center'>";
        str += languageManager.currentLang.wheatstone.bridgeVoltage0;
        str += `<p>$$\\frac{R1}{R2} = \\frac{R3}{R4}$$</p>`;
        str += `<p>$$\\frac{${r1Val}}{${r2Val}} = \\frac{${r3Val}}{${r4Val}}$$</p>`;
    } else {
        // TODO if Um != 0
    }
    return str;
}

function relationFormula(values) {
    // Don't use formula if Um = 0 since calculation with the resistance relation is easier
    let voltSym = languageManager.currentLang.simplifier.voltageSymbol;
    let str = languageManager.currentLang.wheatstone.bridgeVoltage0;
    str += `<div class="text-center">
                <p class="mb-1">$$\\frac{R1}{R2} = \\frac{R3}{R4}$$</p>
            </div>`;
    // Rearranging formula depending on missing value
    if (state.unknown === "R1") {
        str += `<div class="text-center">
                    <p class="mb-1">$$R1 = \\frac{R3 \\cdot R2}{R4}$$</p>
                    <p class="mb-1">$$R1 = \\frac{${values.R3}\\Omega \\cdot ${values.R2}\\Omega}{${values.R4}\\Omega}$$</p>
                    <p class="mb-1">$$R1 = ${(values.R3 * values.R2) / values.R4}\\Omega$$</p>
                </div>`;
    } else if (state.unknown === "R2") {
        str += `<div class="text-center">
                    <p class="mb-1">$$R2 = \\frac{R1 \\cdot R4}{R3}$$</p>
                    <p class="mb-1">$$R2 = \\frac{${values.R1}\\Omega \\cdot ${values.R4}\\Omega}{${values.R3}\\Omega}$$</p>
                    <p class="mb-1">$$R2 = ${(values.R1 * values.R4) / values.R3}\\Omega$$</p>
                </div>`;
    } else if (state.unknown === "R3") {
        str += `<div class="text-center">
                    <p class="mb-1">$$R3 = \\frac{R1 \\cdot R4}{R2}$$</p>
                    <p class="mb-1">$$R3 = \\frac{${values.R1}\\Omega \\cdot ${values.R4}\\Omega}{${values.R2}\\Omega}$$</p>
                    <p class="mb-1">$$R3 = ${(values.R1 * values.R4) / values.R2}\\Omega$$</p>
                </div>`;
    } else if (state.unknown === "R4") {
        str += `<div class="text-center">
                    <p class="mb-1">$$R4 = \\frac{R2 \\cdot R3}{R1}$$</p>
                    <p class="mb-1">$$R4 = \\frac{${values.R2}\\Omega \\cdot ${values.R3}\\Omega}{${values.R1}\\Omega}$$</p>
                    <p class="mb-1">$$R4 = ${(values.R2 * values.R3) / values.R1}\\Omega$$</p>
                </div>`;
    }
    return str;
}

// *********************************************************************************************************************
// **************************** Bundle: src\pages\simplifier\wheatstone\wheatstoneHelper.js ****************************
// *********************************************************************************************************************
async function setupWheatstoneSVGContainer() {
    const circuitContainer = document.createElement('div');
    circuitContainer.classList.add("circuit-container", "row", "justify-content-center", "mt-4", "mb-2");
    let svgData = await state.apis.pyodide.readFile(state.currentCircuitMap.overViewSvgFile, "utf8");
    const svgContainer = await setupWheatstoneSVG(svgData);
    circuitContainer.appendChild(svgContainer)
    return {circuitContainer, svgContainer};
}

async function setupWheatstoneSVG(svgData) {
    const svgDiv = document.createElement('div');
    svgDiv.id = `svgDiv${state.pictureCounter}`;
    svgDiv.classList.add("svg-container", "p-2");
    svgData = setSvgWidthTo(svgData, "100%");
    svgDiv.style.border = `1px solid ${colors.currentForeground}`;
    svgDiv.style.borderRadius = "6px";
    svgDiv.style.width = "350px";
    svgDiv.style.maxWidth = "350px;";
    svgDiv.style.position = "relative";

    // Svg manipulation
    svgData = setSvgColorMode(svgData);
    svgData = svgData.replaceAll("#ffc107", colors.currentForeground);  // recolor from selector
    svgDiv.innerHTML = svgData;
    svgDiv.querySelector("svg").style.scale = "1.3";
    svgDiv.querySelector("svg").style.zIndex = "-10";
    fillLabels(svgDiv);
    hideSvgArrows(svgDiv);
    adaptVoltmeter(svgDiv);
    adaptV1Label(svgDiv);

    // Add value over element labels
    addValueLabels(svgDiv);
    updateValueLabels(svgDiv);

    // SVG Data written, now add eventListeners, only afterward because they would be removed on rewrite of svgData
    addWheatstoneCircuitNavigator(svgDiv);
    addWheatstoneInfoHelpButton(svgDiv);

    return svgDiv;
}

function adaptV1Label(svgDiv) {
    // Hide the V1 label and show the arrow
    let v1Label = svgDiv.querySelector("text.element-label.V1");
    let tspan = v1Label.querySelector("tspan");
    tspan.innerHTML = `${languageManager.currentLang.simplifier.voltageSymbol}q`;
}

function adaptVoltmeter(svgDiv) {
    // Hide the voltmeter label and show the arrow
    let voltmeter = svgDiv.querySelector(".element-label.VMm");
    voltmeter.style.display = "none";

    let voltmeterArrow = svgDiv.querySelectorAll(".voltage-label.arrow.Um");
    for (let arrow of voltmeterArrow) {
        arrow.style.display = "block";
    }
    let voltmeterArrowLabel = svgDiv.querySelector("text.voltage-label.arrow.Um");
    let tspan = voltmeterArrowLabel.querySelector("tspan");
    tspan.innerHTML = `${languageManager.currentLang.simplifier.voltageSymbol}m`;
}

function createWheatHeading() {
    let wheatHeading = document.createElement("div");
    wheatHeading.classList.add("h5");
    wheatHeading.innerHTML = languageManager.currentLang.wheatstone.wheatstoneHeading;
    wheatHeading.style.color = colors.currentForeground;
    wheatHeading.style.marginTop = "15px";
    wheatHeading.style.width = "350px";
    wheatHeading.style.position = "relative";
    wheatHeading.style.margin = "auto";
    wheatHeading.id = "wheat-heading";
    return wheatHeading;
}

function addValueLabels(svgDiv) {
    let R1 = svgDiv.querySelector(".element-label.R1");
    let r1Span = R1.querySelector("tspan");
    let R2 = svgDiv.querySelector(".element-label.R2");
    let r2Span = R2.querySelector("tspan");
    let R3 = svgDiv.querySelector(".element-label.R3");
    let r3Span = R3.querySelector("tspan");
    let R4 = svgDiv.querySelector(".element-label.R4");
    let r4Span = R4.querySelector("tspan");
    let V1 = svgDiv.querySelector(".element-label.V1");
    let v1Span = V1.querySelector("tspan");
    let Vmm = svgDiv.querySelector("text.voltage-label.arrow.Um");
    let vmmSpan = Vmm.querySelector("tspan");

    let cloned = r1Span.cloneNode(true);
    R1.insertBefore(cloned, r1Span);
    cloned = r2Span.cloneNode(true);
    R2.insertBefore(cloned, r2Span);
    cloned = r3Span.cloneNode(true);
    R3.insertBefore(cloned, r3Span);
    cloned = r4Span.cloneNode(true);
    R4.insertBefore(cloned, r4Span);
    cloned = v1Span.cloneNode(true);
    V1.insertBefore(cloned, v1Span);
    cloned = vmmSpan.cloneNode(true);
    Vmm.insertBefore(cloned, vmmSpan);
}

function updateValueLabels(svgDiv) {
    let R1 = svgDiv.querySelector(".element-label.R1");
    let r1Span = R1.querySelector("tspan");
    let R2 = svgDiv.querySelector(".element-label.R2");
    let r2Span = R2.querySelector("tspan");
    let R3 = svgDiv.querySelector(".element-label.R3");
    let r3Span = R3.querySelector("tspan");
    let R4 = svgDiv.querySelector(".element-label.R4");
    let r4Span = R4.querySelector("tspan");
    let V1 = svgDiv.querySelector(".element-label.V1");
    let v1Span = V1.querySelector("tspan");
    let Vmm = svgDiv.querySelector("text.voltage-label.arrow.Um");
    let vmmSpan = Vmm.querySelector("tspan");

    r1Span.innerHTML = state.options[state.currentOption].R1 + "Ω";
    r2Span.innerHTML = state.options[state.currentOption].R2 + "Ω";
    r3Span.innerHTML = state.options[state.currentOption].R3 + "Ω";
    r4Span.innerHTML = state.options[state.currentOption].R4 + "Ω";
    v1Span.innerHTML = state.options[state.currentOption].Uq + "V";
    vmmSpan.innerHTML = state.options[state.currentOption].Um + "V";
}

function addWheatstoneCircuitNavigator(svgDiv) {
    let prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.classList.add("btn", "btn-primary");
    prevBtn.style.position = "absolute";
    prevBtn.style.top = "5px";
    prevBtn.style.right = "48px";
    prevBtn.style.float = "right";
    prevBtn.style.color = colors.keyYellow;
    prevBtn.style.border = `1px solid ${colors.keyYellow}`;
    prevBtn.style.background = "none";
    prevBtn.style.fontWeight = "bold";
    prevBtn.style.zIndex = "10";
    prevBtn.innerText = "←";
    prevBtn.id = "wheat-prev-btn";
    svgDiv.insertAdjacentElement("afterbegin", prevBtn);

    let nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.classList.add("btn", "btn-primary");
    nextBtn.style.position = "absolute";
    nextBtn.style.top = "5px";
    nextBtn.style.right = "5px";
    nextBtn.style.float = "right";
    nextBtn.style.color = colors.keyYellow;
    nextBtn.style.border = `1px solid ${colors.keyYellow}`;
    nextBtn.style.background = "none";
    nextBtn.style.fontWeight = "bold";
    nextBtn.style.zIndex = "10";
    nextBtn.innerText = "→";
    nextBtn.id = "wheat-next-btn";
    svgDiv.insertAdjacentElement("afterbegin", nextBtn);

    if (state.currentOption === 0) {
        prevBtn.disabled = true;
        nextBtn.disabled = false;
    } else if (state.currentOption === (state.options.length - 1)) {
        prevBtn.disabled = false;
        nextBtn.disabled = true;
    }

    prevBtn.onclick = async () => {
        // Disable button when left end reached
        if (state.currentOption === 0) {
            prevBtn.setAttribute("disabled", "true");
        } else {
            prevBtn.removeAttribute("disabled");
            state.currentOption--;
            pageManager.pages.newWheatstonePage.updateContent()
        }
    };
    nextBtn.onclick = async () => {
        // Disable button when right end reached
        if (state.currentOption === (state.options.length - 1)) {
            nextBtn.setAttribute("disabled", "true");
        } else {
            nextBtn.removeAttribute("disabled");
            state.currentOption++;
            pageManager.pages.newWheatstonePage.updateContent()
        }
    };
}

function addWheatstoneInfoHelpButton(svgDiv) {
    let infoBtn = document.createElement("button");
    infoBtn.type = "button";
    infoBtn.classList.add("btn", "btn-primary", "open-info-gif-btn");
    infoBtn.style.position = "absolute";
    infoBtn.style.top = "5px";
    infoBtn.style.left = "5px";
    infoBtn.style.float = "left";
    infoBtn.style.color = colors.keyYellow;
    infoBtn.style.border = `1px solid ${colors.keyYellow}`;
    infoBtn.style.background = "none";
    infoBtn.style.fontWeight = "bold";
    infoBtn.style.zIndex = "10";
    infoBtn.innerText = "?";
    infoBtn.setAttribute("data-bs-toggle", "modal");
    infoBtn.setAttribute("data-bs-target", "#wheatstoneInfoModal");
    infoBtn.id = "open-info-gif-btn-1";
    infoBtn.onclick = () => {infoBtn.blur()};  // make sure focus is removed when opening modal
    svgDiv.insertAdjacentElement("afterbegin", infoBtn);
}

async function getWheatstoneValues() {
    let options = {};
    // TODO don't hardcode !!
    //let optionsFile = state.currentCircuitMap.circuitFile.replace(".txt", `_options.json`);
    let optionsFile = "00_wheat_options.json";
    let optionsPath;
    //if (state.currentCircuitFromUserZip) {
    //    optionsPath = conf.tools.customCircuits.paths.dir + `${state.selectedZipDirName}/${state.currentCircuitMap.sourceDir}` + "/" + optionsFile;
    //} else {
    optionsPath = `${conf.pyodide.paths.circuits}/wheatstone/` + optionsFile;
    //}

    let content;
    try {
        content = await state.apis.pyodide.readFile(optionsPath);
        if (content === null || content === "" || content === undefined) {
            throw new Error("Options file is empty or not found");
        } else {
            options = JSON.parse(content);
        }
    } catch (error) {
        console.trace(error)
        console.error("Error parsing options file: " + error);
        showMessage(error, "error", false);
        options = null;
        pushErrorEventMatomo(errorActions.optionsFileError, error);
    }
    for (let option of options) {
        if (option.R1 === undefined) {
            option.R1 = "?";
        }
        if (option.R2 === undefined) {
            option.R2 = "?";
        }
        if (option.R3 === undefined) {
            option.R3 = "?";
        }
        if (option.R4 === undefined) {
            option.R4 = "?";
        }
        if (option.Uq === undefined) {
            option.Uq = "?";
        }
        if (option.Um === undefined) {
            option.Um = "?";
        }
    }

    return options;
}

function setupButtonContainer() {
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'next-elements-container';
    buttonContainer.id = "nextElementsContainer";
    buttonContainer.classList.add("text-center", "py-1", "mb-3");
    buttonContainer.style.color = colors.currentForeground;
    buttonContainer.innerHTML = `
        <div class="mb-3">
            <button class="btn btn-secondary mx-1" id="reset-btn">reset</button>
            <button class="btn btn-primary mx-1" id="check-btn">check</button>
        </div>  
    `;
    buttonContainer.querySelector("#reset-btn").addEventListener('click', () => {
        pushCircuitEventMatomo(circuitActions.Reset, state.pictureCounter);
        pageManager.pages.newWheatstonePage.resetBtn()
    });
    let checkBtn = buttonContainer.querySelector("#check-btn");
    checkBtn.addEventListener('click', async () => {
        checkBtn.innerHTML = "<span class='spinner-border spinner-border-sm'></span>";
        await checkWheatstoneInput();
        checkBtn.innerHTML = "check";
    });
    return buttonContainer;
}

function createCells(table) {
    // top left
    let row1 = table.insertRow();
    let cell = row1.insertCell();
    if (state.options[state.currentOption].R1 === "?") {
        cell.innerHTML = `\\(R1=${state.options[state.currentOption].R1}\\)`;
        cell.classList.add("wheatstone-unknown");
        state.unknown += "R1";
    } else {
        cell.innerHTML = `\\(R1=${state.options[state.currentOption].R1}\\Omega\\)`;
    }
    cell.id = "R1";
    cell.setAttribute("value", `${state.options[state.currentOption].R1}`);

    // top right
    cell = row1.insertCell();
    if (state.options[state.currentOption].R3 === "?") {
        cell.innerHTML = `\\(R3=${state.options[state.currentOption].R3}\\)`;
        cell.classList.add("wheatstone-unknown");
        state.unknown += "R3";
    } else {
        cell.innerHTML = `\\(R3=${state.options[state.currentOption].R3}\\Omega\\)`;
    }
    cell.id = "R3";
    cell.setAttribute("value", `${state.options[state.currentOption].R3}`);

    // middle left
    let row2 = table.insertRow();
    cell = row2.insertCell();
    if (state.options[state.currentOption].R2 === "?") {
        cell.innerHTML = `\\(R2=${state.options[state.currentOption].R2}\\)`;
        cell.classList.add("wheatstone-unknown");
        state.unknown += "R2";
    } else {
        cell.innerHTML = `\\(R2=${state.options[state.currentOption].R2}\\Omega\\)`;
    }
    cell.setAttribute("value", `${state.options[state.currentOption].R2}`);
    cell.id = "R2";

    // middle right
    cell = row2.insertCell();
    if (state.options[state.currentOption].R4 === "?") {
        cell.innerHTML = `\\(R4=${state.options[state.currentOption].R4}\\)`;
        cell.classList.add("wheatstone-unknown");
        state.unknown += "R4";
    } else {
        cell.innerHTML = `\\(R4=${state.options[state.currentOption].R4}\\Omega\\)`;
    }
    cell.setAttribute("value", `${state.options[state.currentOption].R4}`);
    cell.id = "R4";

    // bottom left
    let row3 = table.insertRow();
    cell = row3.insertCell();
    if (state.options[state.currentOption].Um === "?") {
        cell.innerHTML = `\\(${languageManager.currentLang.simplifier.voltageSymbol}m=${state.options[state.currentOption].Um}\\)`;
        cell.classList.add("wheatstone-unknown");
        state.unknown += "Um";
    } else {
        cell.innerHTML = `\\(${languageManager.currentLang.simplifier.voltageSymbol}m=${state.options[state.currentOption].Um}V\\)`;
    }
    cell.setAttribute("value", `${state.options[state.currentOption].Um}`);
    cell.id = "Um";

    // bottom right
    cell = row3.insertCell();
    if (state.options[state.currentOption].Uq === "?") {
        cell.innerHTML = `\\(${languageManager.currentLang.simplifier.voltageSymbol}q=${state.options[state.currentOption].Uq}\\)`;
        cell.classList.add("wheatstone-unknown");
        state.unknown += "Uq";
    } else {
        cell.innerHTML = `\\(${languageManager.currentLang.simplifier.voltageSymbol}q=${state.options[state.currentOption].Uq}V\\)`;
    }
    cell.setAttribute("value", `${state.options[state.currentOption].Uq}`);
    cell.id = "Uq";
}

function cellClickedHandler(td) {
    td.style.textAlign = "left";
    if (td.classList.contains("wheatstone-unknown")) {
        td.style.color = colors.keyYellow;
        td.style.borderBottom = `1px solid ${colors.keyYellow}`;
        td.style.cursor = "pointer";
        td.addEventListener("click", () => {
            td.style.color = colors.keyYellowDarkened;
            setTimeout(() => {
                td.style.color = colors.keyYellow;
            }, 50);
            const inputPopup = document.getElementById("input-popup");
            inputPopup.style.display = "block";
            const numberInput = document.getElementById("number-input");
            numberInput.focus();
            numberInput.value = "";
            const popupConfirm = document.getElementById("popup-confirm");
            popupConfirm.onclick = async () => {
                let value = parseFloat(numberInput.value);
	            if (isNaN(value)) {
		            setTimeout(() => {
			            showMessage(languageManager.currentLang.alerts.alertNotANumber, "warning");
		            });
		            return;
	            }
	            if(value<0){
		            setTimeout(() => {
			            showMessage(languageManager.currentLang.alerts.alertNegativeNumber, "warning");

		            });
		            return;
	            }
                let id = td.id;
                if (id.toString().includes("Um")) {
                    td.innerHTML = `\\(${languageManager.currentLang.simplifier.voltageSymbol}m=${value}V\\)`;
                } else if (id.toString().includes("Uq")) {
                    td.innerHTML = `\\(${languageManager.currentLang.simplifier.voltageSymbol}q=${value}V\\)`;
                } else {
                    td.innerHTML = `\\(${id}=${value}\\Omega\\)`;
                }
                td.setAttribute("value", value.toString());
                inputPopup.style.display = "none";
                await MathJax.typesetPromise(['#content-col']);
            };
            const popupCancel = document.getElementById("popup-cancel");
            popupCancel.onclick = () => {
                inputPopup.style.display = "none";
            };
        });
    } else {
        td.style.color = colors.currentForeground;
    }
}

function setupValuesTable() {
    let overlay = document.createElement("div");
    overlay.id = "values-table-overlay";
    overlay.style.position = "relative"; // something different from static to get the z-index working
    overlay.style.zIndex = "100";
    let table = document.createElement("table");
    table.classList.add("table", "table-borderless", "mx-auto");
    if (colors.currentBackground === colors.keyDark) {
        table.classList.add("table-dark");
    } else {
        table.classList.add("table-light");
    }
    table.style.width = "fit-content";

    state.unknown = ""; // reset
    createCells(table);

    table.querySelectorAll("td").forEach(td => {
        cellClickedHandler(td);
    });
    overlay.appendChild(table);
    return overlay;
}

function createWheatstoneExplanationContainer(values) {
    let explanationContainer = document.createElement("div");
    explanationContainer.id = "explanation-container";
    explanationContainer.classList.add("explanation-container", "mb-3", "p-2");
    explanationContainer.style.backgroundColor = colors.currentBsBackground;
    explanationContainer.style.color = colors.currentForeground;
    explanationContainer.innerHTML = getExplanation(values);
    return explanationContainer;
}

function makeElementsClickableForWheatstone(svgContainer, electricalElements) {
    electricalElements.forEach(element => {
        element.style.cursor = "pointer";
        element.addEventListener('click', () => {
            let id = element.getAttribute("id");
            if (id === "VMm_Circle") {
                id = "Um";
            }
            if (state.options[state.currentOption][id] === "?") {
                let tableDiv = document.getElementById("values-table-overlay");
                let table = tableDiv.querySelector("table");
                let td = table.querySelector(`#${id}`);
                td.click();
            } else {
                setTimeout(() => {
                    showMessage(languageManager.currentLang.wheatstone.canNotSetElement, "info");
                });
            }
        });
    });
}

function getTableValues() {
    let tableDiv = document.getElementById("values-table-overlay");
    let table = tableDiv.querySelector("table");
    let values = {};
    let row1 = table.rows[0];
    let row2 = table.rows[1];
    let row3 = table.rows[2];
    let topLeft = row1.cells[0];
    let topRight = row1.cells[1];
    let bottomLeft = row2.cells[0];
    let bottomRight = row2.cells[1];
    let um = row3.cells[0];
    let uq = row3.cells[1];
    values.R1 = parseFloat(topLeft.getAttribute("value"));
    values.R2 = parseFloat(bottomLeft.getAttribute("value"));
    values.R3 = parseFloat(topRight.getAttribute("value"));
    values.R4 = parseFloat(bottomRight.getAttribute("value"));
    values.Um = parseFloat(um.getAttribute("value"));
    values.Uq = parseFloat(uq.getAttribute("value"));
    return values;
}

function checkValues(values) {
    let errorCode = 0;
    for (const key in values) {
        if (key === "Um" || key === "Uq") {
            if (isNaN(values[key])) {
                errorCode = 1;
                break;
            } else {
                continue; // Can be positive and negative
            }
        }
        if (isNaN(values[key])) {
            errorCode = 1;
            break;
        } else if (values[key] <= 0) {
            errorCode = 2;
            break;
        }
    }
    return errorCode;
}

async function checkWheatstoneInput() {
    let values = getTableValues();
    let err = checkValues(values);
    if (err !== 0) {
        let errorMessage = "";
        switch (err) {
            case 1:
                errorMessage = languageManager.currentLang.alerts.invalidNumber;
                break;
            case 2:
                errorMessage = languageManager.currentLang.alerts.negativeNumber;
                break;
            default:
                errorMessage = languageManager.currentLang.alerts.somethingIsWrong;
        }
        setTimeout(() => {
            showMessage(errorMessage, "warning");
        }, 0);
        return;
    }
    let equationCorrect = await state.solvers.wheatstone.equationIsValid(values);
    if (!equationCorrect) {
        setTimeout(() => {
            showMessage(languageManager.currentLang.wheatstone.alertInvalidSolution, "warning");
        }, 0);
        subtract1Live();
        return;
    }
    // Success
    let checkBtn = document.getElementById("check-btn");
    checkBtn.setAttribute("disabled", "true");
    let explanation = createWheatstoneExplanationContainer(values);
    let contentCol = document.getElementById("content-col");
    contentCol.append(explanation);
    showVariableConfetti();
    if (!state.currentCircuitFromQrScan && !state.currentCircuitFromUserZip) {
        // Add finished circuit to localStorage
        saveFinishedCircuitAndUpdateSelectorCounters();
    }
    await MathJax.typesetPromise(['#content-col']);
}


// *********************************************************************************************************************
// ***************************** Bundle: src\pages\simplifier\wheatstone\wheatstoneModal.js ****************************
// *********************************************************************************************************************
class WheatstoneModal extends Modal{
    constructor()
    {
        let idLangMap = new Map([
            ["wheatstone-info-gif-title", () => languageManager.currentLang.wheatstone.infoGifHeading],
            ["wheatstone-info-gif-text", () => languageManager.currentLang.wheatstone.infoGifText],
            ["wheatstone-info-gif-close-btn", () => languageManager.currentLang.simplifier.closeBtn],
        ])
        super(idLangMap, "wheatstoneInfoModal");
    }

    get html()
    {
        return `
        <div class="modal modal-sm fade" id="${this.mainID}" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header justify-content-center" id="wheatstone-info-gif-header">
                        <h5 class="modal-title" id="wheatstone-info-gif-title"></h5>
                    </div>
                    <div class="modal-body" id="wheatstone-info-gif-body">
                        <p id="wheatstone-info-gif-text" class="text-center"></p>
                    </div>
                    <div class="modal-footer justify-content-center" id="wheatstone-info-gif-footer">
                        <button id="wheatstone-info-gif-close-btn" type="button" class="btn btn-secondary" data-bs-dismiss="modal">${languageManager.currentLang.simplifier.closeBtn}</button>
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

    updateLang()
    {
        super.updateLang();
    }

    updateColor()
    {
        const infoGif = document.getElementById(this.mainID);
        let content = infoGif.querySelector(".modal-content");
        content.style.color = colors.currentForeground;
        content.style.backgroundColor = colors.currentBsBackground;
        content.style.border = `1px solid ${colors.currentForeground}`;
    }

    addEventListeners()
    {

    }

    afterPyodideLoaded()
    {

    }
}

// *********************************************************************************************************************
// ***************************** Bundle: src\pages\simplifier\wheatstone\wheatstonePage.js *****************************
// *********************************************************************************************************************
/**
 * Page where wheatstone tasks are solved
 * @extends SimplifierPage
 */
class WheatstonePage extends SimplifierPage{
    constructor() {
        let content = {
            modal: new WheatstoneModal(),
        }
        // <pageName>-page-container (id of div on index.htlm)
        super(content, "WheatstonePage");
    }

    reset(calledFromResetBtn){
        this.invalidate();
        SimplifierPage.clear();

        state.pictureCounter = 0;
        //resetExtraLiveModal();
        scrollBodyToTop();
        //resetLives();
        if (calledFromResetBtn) {
            pageManager.changePage(pageManager.pages.newWheatstonePage, true); // Draw the first picture again
        }
    }

    setup() {
        if (!super.beforeSetup()) return;
        document.body.appendChild(this.content.modal.setup());
        super.afterSetup();
    }

    async initialize() {
        if(!super.beforeInit()) return;
        try{

            const {circuitContainer, svgContainer} = await setupWheatstoneSVGContainer();
            const contentCol = document.getElementById("content-col");
            let wheatHeading = createWheatHeading();
            contentCol.appendChild(wheatHeading);
            contentCol.append(circuitContainer);

            let inputPopup = this.#createPopupInput();
            contentCol.append(inputPopup);

            const valuesTable = setupValuesTable();
            svgContainer.append(valuesTable);

            const btnsContainer = setupButtonContainer();

            let elements = getElementsFromSvgContainer(svgContainer);
            // Add voltemeter to elements, needs to be clickable too
            let voltmeter = svgContainer.querySelector("#VMm_Circle");
            if (voltmeter) {
                elements.push(voltmeter);
            }
            makeElementsClickableForWheatstone(svgContainer, elements);

            contentCol.append(btnsContainer);
            await MathJax.typesetPromise(['#content-col']);
            super.afterInit();
        }
        catch(error){
            console.trace(error)
            console.error("Error starting Wheatstone: " + error);
            setTimeout(() => {
                showMessage(error, "error", false);
            }, 0);
            pushErrorEventMatomo(errorActions.wheatstoneStartError, error);
        }
    }

    updateLang() {
        super.updateLang();
    }

    updateColor() {
        super.updateColor();
    }

    addEventListeners() {
        super.addEventListeners();
    }

    afterPyodideLoaded() {

    }

    #createPopupInput() {
        let inputPopup = document.createElement("div");
        inputPopup.innerHTML = `<div id="input-popup" class="position-fixed top-50 start-50 translate-middle p-4 bg-light border rounded shadow"
                                 style="display: none; z-index: 1050; min-width: 200px;">
                                <label for="number-input" class="form-label">${languageManager.currentLang.wheatstone.inputPopupTitle}</label>
                                <input type="number" id="number-input" name="nr-input" min="0" class="form-control mb-2"/>
                                <div class="d-flex justify-content-center" style="gap: 5px">
                                    <button id="popup-cancel" class="btn btn-secondary btn-sm">X</button>
                                    <button id="popup-confirm" class="btn btn-primary btn-sm me-2" style="background-color: ${colors.keyYellow}; border: none; color: ${colors.keyDark}">OK</button>
                                </div>
                            </div>`;
        inputPopup.id = "input-popup-container";
        return inputPopup;
    }

}

// *********************************************************************************************************************
// *********************************** Bundle: src\pages\simplifier\extraLiveModal.js **********************************
// *********************************************************************************************************************
/**
 * Modal that is shown when you lost all lives in the game mode
 * @extends Modal
 */
class ExtraLiveModal extends Modal{
    constructor()
    {
        let idLangMap = new Map([
            ["extra-live-title", () => languageManager.currentLang.kirchhoff.gameOverHeading],
            ["extra-live-text", () => languageManager.currentLang.kirchhoff.extraLiveText],
            ["extra-live-close-btn", () => languageManager.currentLang.simplifier.closeBtn],
        ])
        super(idLangMap, "extraLiveModal");
    }

    get html()
    {
        return `
        <div class="modal modal-sm fade" id="extraLiveModal" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header justify-content-center" id="extra-live-header">
                        <h5 class="modal-title" id="extra-live-title"></h5>
                    </div>
                    <div class="modal-body" id="extra-live-body">
                        <p id="extra-live-text" class="text-center"></p>
                        <img loading="lazy" id="extra-live-mascot-img" style="margin-top: -100px; transform: rotate(6deg) translate(-5px, 30px) scale(0.5)" class="img-fluid rounded mx-auto d-block" src="./src/resources/mascot/sad.svg" alt="mascot_sad">
                        <p id="extra-live-question" class="text-center"></p>
                        <div class="container" style="text-align: center;">
                            <div class="row">
                                <div class="col-sm" id="saveLive1">
                                    1
                                </div>
                                <div class="col-sm" id="saveLive2">
                                    2
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-sm" id="saveLive3">
                                    3
                                </div>
                                <div class="col-sm" id="saveLive4">
                                    4
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer justify-content-center" id="extra-live-footer">
                        <button id="extra-live-close-btn" type="button" class="btn btn-secondary" data-bs-dismiss="modal">${languageManager.currentLang.simplifier.closeBtn}</button>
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
}

// *********************************************************************************************************************
// *********************************** Bundle: src\pages\simplifier\gameOverModal.js ***********************************
// *********************************************************************************************************************
/**
 * Modal that is shown if you lost in the game mode
 * @extends Modal
 */
class GameOverModal extends Modal{
    constructor()
    {
        let idLangMap = new Map([
            ["game-over-title", () => languageManager.currentLang.kirchhoff.gameOverHeading],
            ["game-over-text", () => languageManager.currentLang.kirchhoff.gameOverText],
            ["game-over-close-btn", () => languageManager.currentLang.simplifier.closeBtn],
        ])
        super(idLangMap, "gameOverModal");
    }

    get html()
    {
        return `
        <div class="modal modal-sm fade" id="gameOverModal" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
            <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header justify-content-center" id="game-over-header">
                            <h5 class="modal-title" id="game-over-title"></h5>
                        </div>
                        <div class="modal-body" id="game-over-body">
                            <p id="game-over-text" class="text-center"></p>
                            <img loading="lazy" id="game-over-mascot-img" style="margin-top: -100px; transform: rotate(6deg) translate(-5px, 30px) scale(0.5)" class="img-fluid rounded mx-auto d-block" src="./src/resources/mascot/sad.svg" alt="mascot_sad">
                        </div>
                        <div class="modal-footer justify-content-center" id="game-over-footer">
                            <button id="game-over-close-btn" type="button" class="btn btn-secondary" data-bs-dismiss="modal">${languageManager.currentLang.simplifier.closeBtn}</button>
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
}


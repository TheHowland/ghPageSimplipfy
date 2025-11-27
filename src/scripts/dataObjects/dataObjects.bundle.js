// *********************************************************************************************************************
// ******************************* Bundle: src\scripts\dataObjects\circuitFilesManager.js ******************************
// *********************************************************************************************************************
class CircuitFilesManager {
    /** @type {Array<CircuitSet>} */
    circuitSets= [];
    loaded = false;

    /** @returns {CircuitSet} */
    get quickStartSet() {
        // because of the predefined order from definitions the quickstart is at the first element in the list
        // if it is in the list
        if (this.circuitSets[0].identifier === this.quickStartIdentifier) {
            return this.circuitSets[0];
        }
        else {
            return new CircuitSet(this.quickStartIdentifier, [])
        }
    }

    constructor() {
        // the path to the user uploaded files in pyodide
        this.customCircuitsPath = conf.tools.customCircuits.paths.dir
        // the path to fetched circuits in pyodide
        this.serverCircuitsPath = conf.pyodide.paths.circuits
        this.zipDirName = "";
        this.files = {}

        this.quickStartIdentifier = window.definitions.selectorIDs.quickstart
    }

    async initStandardCircuits(){
        await this.#getStandardFiles();
        await this.#recreateAndFilter(this.serverCircuitsPath);
        await this.mapCircuits(window.definitions.mode.learn);
        this.loaded = true;
    }

    async initCustomCircuits(){
        await this.#getUserFiles();
        await this.#recreateAndFilter(this.customCircuitsPath + "/" + this.zipDirName);
        await this.mapCircuits(window.definitions.mode.custom);
        this.loaded = true;
    }

    /** reads the files uploaded by a user and saves them in this.files for further processing */
    async #getUserFiles(){
        let arrayBuffer;
        let status;

        // Load user circuits from local file with pyodide
        // Check if dir for user circuits exists
        let dirs_;
        [status, dirs_] = await state.apis.pyodide.readDir(conf.pyodide.paths.workingDir);
        if (!dirs_.includes(conf.tools.customCircuits.names.dir)) {
            await state.apis.pyodide.mkdir(this.customCircuitsPath);
        }
        // Check if dir for this circuit.zip name already exists
        this.zipDirName = state.selectedZipDir.name.replace(".zip", "").replace(" ", "_");
        let dirs;
        [status, dirs] = await state.apis.pyodide.readDir(this.customCircuitsPath);
        if (dirs.includes(this.zipDirName)) {
            // Dir exists, delete it
            await state.apis.pyodide.recursiveRmdir(this.customCircuitsPath + "/" + this.zipDirName);
        }
        // Unpack new dir
        arrayBuffer = await state.selectedZipDir.arrayBuffer();

        // Define storage path for user dirs
        let options = Object.assign({}, {extractDir: this.customCircuitsPath});
        // Load the array buffer into pyodide
        await state.apis.pyodide.unpackArchive(arrayBuffer, ".zip", options);

        // Read files of new dir
        [status, this.circuitDirs] = await state.apis.pyodide.readDir(this.customCircuitsPath + "/" + this.zipDirName);
        if (status === "error") {
            // Example for this error:
            // User downloaded Circuits_example.zip the second time, so it is renamed to Circuits_example(1).zip
            // Now conflicting names between Circuits_example inside the zip dir (and the name inside pyodide) and Circuits_example(1).zip
            console.error("Error reading user circuit directory");
            setTimeout(() => {
                showMessage(languageManager.currentLang.alerts.alertMaybeConflictingNames + state.selectedZipDir.name, "info", false);
            });
        }
    }

    /** reads the standard files from the simplipfy.org server and saves them in this.files for further processing */
    async #getStandardFiles(){
        // Load default circuits
        let cirArrBuff = await (await fetch(conf.server.paths.circuits)).arrayBuffer();
        await state.apis.pyodide.unpackArchive(cirArrBuff, ".zip");
        let status;
        [status, this.circuitDirs] = await state.apis.pyodide.readDir(this.serverCircuitsPath);

        // Calculate hash of circuits to check if they are up to date
        // this is used to manage the done x of n circuits on the select page if the circuits hash changes those are
        // reset to 0 of n
        this.getHash(cirArrBuff).then((hash) => {
            // Check if this hash is already stored in localStorage
            let storedHash = storageManager.circuitsHash.loadValue()
            if (storedHash !== hash) {
                // Hash is not stored or different, store it and delete all cashed circuit info
                storageManager.circuitsHash.setValue(hash);
                // Delete all cached circuit info with key name
                // - starting with "doneCircuits-"
                // - ending with "animation-shown"
                storageManager.circuitsDone.reset();
                storageManager.animationShown.reset();
            } else {
                // Hash is the same, no need to update the cache for selector counter etc.
            }
        });
    }

    async getHash(buffer) {
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    /**
     * recreate the folder structure from readPath in this.files
     * @param {string} readPath the path where pyodide reads using FS interface
     * */
    async #recreateAndFilter(readPath){
        this.circuitDirs = this.circuitDirs.filter((file) => file !== "." && file !== ".." && file !== "readme.md");
        this.files = {};

        for (let dir of this.circuitDirs) {
            let circuits = [];
            let status;

            [status, circuits] = await state.apis.pyodide.readDir(`${readPath}/${dir}`);
            circuits = circuits.filter((file) =>
                file !== "."
                && file !== ".."
                && !file.endsWith(".svg")
                && !file.endsWith(".json"));
            this.files[dir] = circuits
        }
        console.log("Read circuit files");
    }

    /** create CircuitSets from the directories
     * @param mode {window.definitions.mode} */
    async mapCircuits (mode = window.definitions.mode.learn) {
        return new Promise(async (resolve) => {

            try {
                /** @type {Object<string>} */
                const ids = window.definitions.selectorIDs
                /** @type {Array<string>} */
                const allowedDirNames = Object.values(window.definitions.allowedDirNames)
                for (let /** @type {string} */ dir of allowedDirNames) {
                    // there are different pages for the solutions so we need to know which folder to map to stepwisePage,
                    // kirchhoffPage, wheatstonePage and maybe more therefore we need to predefine allowed directories

                    if (!this.files[dir]) continue;

                    let newSet = await this.createCircuitSets(dir, ids[dir], mode)
                    this.circuitSets.push(newSet)
                }

                for (let dir of Object.keys(this.files)){
                    if (!allowedDirNames.includes(dir)) {
                        console.error("Forbidden dir name: " + dir);
                        setTimeout(() => {
                            showMessage(languageManager.currentLang.selector.forbiddenDir + dir, "error", false);
                        }, 0);
                    }
                }

                resolve();
            } catch (error) {
                console.trace(error)
                console.error("Error mapping circuits: " + error);
                setTimeout(() => {
                    showMessage(languageManager.currentLang.alerts.alertMappingCircuitsError + error, "info", false);
                });
                pushErrorEventMatomo(errorActions.circuitMappingError, error);
            }
        });
    }

    /**
     *
     * @param dir {string}
     * @param identifier {window.definitions.selectorIDs} identifier from src/source/definitions/colorIdDs.js
     * @param mode {window.definitions.mode} where a circuit is started from (changes paths)
     * @returns {Promise<CircuitSet>}
     */
    async createCircuitSets(dir, identifier, mode) {
        if (!Object.values(window.definitions.selectorIDs).includes(identifier)) {
            console.error("Unknown identifier: " + identifier);
            console.error("Allowed Identifiers: " + Object.values(window.definitions.selectorIDs));
        }

        /** @type {Array<CircuitMap>} */
        let circuitMaps = [];

        for (let circuitFileName of this.files[dir]) {
            let circuit = await (new CircuitMap()).init(circuitFileName, dir, identifier, circuitMaps, mode)
            circuitMaps.push(circuit);
        }

        circuitMaps.sort((a, b) => this._compareByCircuitDivIds(a,b));

        return new CircuitSet(identifier, circuitMaps);
    }

    /**
     * @param a {CircuitMap}
     * @param b {CircuitMap}
     * */
    _compareByCircuitDivIds(a,b) {
        if (a.circuitId < b.circuitId) {
            return -1;
        }
        if (a.circuitId > b.circuitId) {
            return 1;
        }
        return 0;
    }
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\dataObjects\circuitMap.js ***********************************
// *********************************************************************************************************************
class CircuitMap {
    /** @type {string} */
    circuitDivID
    /** @type {string} */
    btn
    /** @type {string} */
    btnOverlay
    /** @type {string} */
    circuitFile
    /** @type {string} */
    sourceDir
    /** @type {string} */
    svgFile
    /** @type {string} */
    selectorGroup
    /** @type {string} */
    voltage
    /** @type {string} */
    frequency
    /** @type {window.definitions.mode} */
    mode

    /**
     *
     * @param circuitFileName {string} name of the file
     * @param dir {window.definitions.allowedDirNames} the directory the circuit is saved in
     * @param id {string} the id of the circuit
     * @param parent {Array<CircuitMap>} the list in which this CircuitMap is saved
     * @param mode {window.definitions.mode} the mode for wich this circuit map is used (changes paths)
     * @returns {CircuitMap} the circuit map for the passed arguments
     */
    //createCircuitMap
    async init(circuitFileName, dir, id, parent,
               mode = window.definitions.mode.learn) {
        this.circuitId = circuitFileName.split(".")[0];
        let circuitId = this.circuitId;

        this.sourceDir = dir;
        this.selectorGroup = id;
        this.circuitFile = circuitFileName;
        this.parent = parent; //can be used to navigate through the list this circuit map is part of
        this.mode = mode;

        let addOn = this.#addOn
        this.circuitDivID = `${addOn}${circuitId}-${id}-div`;
        this.btn = `${addOn}${circuitId}-${id}-btn`;
        this.btnOverlay = `${addOn}${circuitId}-${id}-overlay`;

        let path = this.circuitPath + `/${circuitId}.txt`;
        let result = await this.#readVoltageAndFreq(path);
        this.voltage = result.voltage;
        this.frequency = result.frequency;

        return this;
    }

    /**
     * get a string back that is used to differentiate between accordions the div, btn and overlay id are created as
     * follows in the selector builder: ${addOn}${circuitId}-${id}-div; ${addOn}${circuitId}-${id}-btn,
     * ${addOn}${circuitId}-${id}-overlay
     * @returns {string} returns a string to differentiate between accordions
     * */
    get #addOn(){
        if (this.mode === window.definitions.mode.custom) return "upload-"
        else return ""
    }

    /**
     * @param netlist {string} the netlist of the scanned circuit
     * @returns {CircuitMap} the circuit map for the created netlist
     * saves the scanned netlist into conf.tools.svgScan.path.dir to load it with a SimplifierPage and
     * returns the according CircuitMap
     * */
    async initForScan(netlist){
        await state.apis.pyodide.writeFile(conf.tools.svgScan.paths.dir, netlist);

        this.circuitDivID = `scanned-circuit-div`;
        this.btn = `scanned-circuit-btn`;
        this.btnOverlay = `scanned-circuit-overlay`;
        this.circuitFile = conf.tools.svgScan.names.file;
        this.sourceDir = "";
        this.selectorGroup = "";
        this.voltage = "";
        this.frequency = "";
        this.parent = [this]; //if this.nextCircuitMap is called return this element again
        this.mode = window.definitions.mode.qr

        return this;
    }

    get paramMap() {
        return createParamMap();
    }

    get solutionPath(){
        return conf.pyodide.paths.solutions;
    }

    get circuitPath(){
        if (this.mode === window.definitions.mode.qr) {
            // scanned QR circuits
            return this.qrCircuitsPath
        } else if (this.mode === window.definitions.mode.custom) {
            // Own uploaded zip circuits
            return this.customCircuitsPath
        } else {
            // "normal" circuits
            return this.standardCircuitsPath
        }
    }

    get qrCircuitsPath(){
        return conf.pyodide.paths.workingDir;
    }

    get customCircuitsPath(){
        return conf.tools.customCircuits.paths.dir + `/${state.selectedZipDirName}/${this.sourceDir}`
    }

    get standardCircuitsPath(){
        return `${conf.pyodide.paths.circuits}/${this.sourceDir}`
    }

    /** @returns {string} the path to the location of the overview svg file for the selector under learn */
    get overViewSvgFile(){
        return this.standardCircuitsPath+`/${this.circuitId}_step0.svg`;
    }

    /** @returns {string} the path to the location of the overview svg file for the custom circuits */
    get customOverViewSvgFile(){
        return this.customCircuitsPath+`/${this.circuitId}_step0.svg`;
    }

    /**
     * @returns {Promise<{voltage: string, frequency: string}>}
     */
    async #readVoltageAndFreq(path) {
        let file = await state.apis.pyodide.readFile(path, "utf8");
        const lines = file.split('\n');

        for (let line of lines) {
            const matchDC = line.match(/^V\d+ \d+ \d+ dc \{(.*?)\}/);
            const matchAC = line.match(/^V\d+ \d+ \d+ ac \{(.*?)\} \{.*?\} \{(.*?)\}/);

            if (matchDC) {
                return {voltage: matchDC[1] + "V", frequency: ""};
            } else if (matchAC) {
                let omegaStr = matchAC[2].trim();
                let frequency;
                if (omegaStr.includes("2*pi")) {
                    omegaStr = omegaStr.replace(/pi/g, "Math.PI");
                }
                frequency = eval(omegaStr.replace(/pi/g, "Math.PI")) / (2 * Math.PI);
                return {voltage: matchAC[1] + "V", frequency: this.#formatFrequency(Math.round(frequency))};
            }
        }

        return {voltage: "", frequency: ""};
    }

    #formatFrequency(frequency) {
        if (frequency >= 1e9) {
            return (frequency / 1e9).toFixed(1) + 'GHz';
        } else if (frequency >= 1e6) {
            return (frequency / 1e6).toFixed(1) + 'MHz';
        } else if (frequency >= 1e3) {
            return (frequency / 1e3).toFixed(1) + 'kHz';
        } else {
            return frequency + 'Hz';
        }
    }

    /** uses the parent filed of the CircuitMap to determine the next element in the list
     * this way we don't need to keep which CircuitFilesManager is handling this right now because the circuits
     * know what list they are part of and the next element can be found by getting their index in their parent list and
     * incrementing the index
     * */
    nextCircuitMap(circuitMap) {
        let newIdx = this.parent.indexOf(state.currentCircuitMap)
        if (newIdx <= this.parent.length - 1) {
            return this.parent[newIdx+1];
        }
        else{
            return this.parent[0];
        }
    }

    async svgData(){
        if (this.mode === window.definitions.mode.custom) return this.#getSvgDataCustomCircuits()
        else return this.#getSvgDataServerCircuits()
    }

    /**
     * [bar description]
     * @return {string} svg-data
     */
    async #getSvgDataCustomCircuits(){
        /**
         * @param
         * returns the svg-Data as string
         * cathces a potential file read error internally
         * file will be generated if not found or read error occures
         * read error is printed to the console
         **/
        let isValidSyntax, svgData, errMsgs, warnMsgs;
        let path = this.customOverViewSvgFile
        let isFile = await state.apis.pyodide.isFile(path);

        if (isFile){
            svgData = await state.apis.pyodide.readFile(path);
            return svgData;
        }

        /** @type {HTMLDivElement} */
        const circuitDiv = document.getElementById(this.circuitDivID);
        // generate svg for uploaded circuits
        circuitDiv.style.minHeight = "100px";
        circuitDiv.innerHTML = `<p style="color: ${colors.currentForeground};">${this.circuitFile}</p>`;
        // create step 0 data
        let dirName = state.selectedZipDirName;
        // OLD: await state.stepSolverAPI.initStepSolver(circuitMap.circuitFile, conf.tools.customCircuits.paths.dir + `${dirName}/${circuitMap.sourceDir}`, paramMap);
        // let obj = await state.stepSolverAPI.createStep0();
        // Use force draw instead of stepSolverAPI to not get collision errors
        // Read netlist from user circuits path

        let netlist = await state.apis.pyodide.readFile(conf.tools.customCircuits.paths.dir + `/${state.selectedZipDirName}/${this.sourceDir}/${this.circuitFile}`);
        let paramMap = createParamMap();
        let [optionsString, rawNetlist] = extractCommentsAndNetlist(netlist);
        [isValidSyntax, svgData, errMsgs, warnMsgs] = await state.apis.pyodide.forceDrawing(rawNetlist, paramMap, optionsString);
        return svgData;
    }

    /**
     * [bar description]
     * @return {string} svg-data
     */
    async #getSvgDataServerCircuits(){
        let svgData = await state.apis.pyodide.readFile(this.overViewSvgFile, "utf8");
        return svgData;
    }

}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\dataObjects\circuitSet.js ***********************************
// *********************************************************************************************************************
class CircuitSet {
    /** @type {window.definitions.selectorIDs} */
    identifier
    /** @type {Array<CircuitMap>} */
    circuitMaps

    /**
     * @param identifier {window.definitions.selectorIDs}
     * @param circuitMaps {Array<CircuitMap>}
     * */
    constructor(identifier, circuitMaps) {
        this.identifier = identifier;
        this.circuitMaps = circuitMaps;
    }
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\dataObjects\hashObject.js ***********************************
// *********************************************************************************************************************
class HashObject {
    #qrSessionID;
    #qrSelector;
    #qrCompressedNetlist;
    #ccUser;
    #ccFile;
    #setPage;

    constructor() {
        if (!HashObject.instance) {
            let hash = window.location.hash;
            console.log(hash);

            const cleanHash = hash.startsWith("#") ? hash.slice(1) : hash;
            const params = new URLSearchParams(cleanHash);

            this.#qrSessionID = params.get("id") || false;
            this.#qrSelector = params.get("sel") || false;
            this.#qrCompressedNetlist = params.get("net") || false;
            this.#ccUser = params.get("ccUser") || false;
            this.#ccFile = params.get("ccFile") || false;
            this.#setPage = params.get("setPage") || false;

            HashObject.instance = this;
        }
        return HashObject.instance;
    }

    get hasQrInfo(){
        if (this.#qrSessionID) {
            if (this.#qrSelector && this.#qrCompressedNetlist) {return true};

            if (!this.#qrSelector) {console.warn("SessionID found but no selector specified")}
            if (!this.#qrCompressedNetlist) {console.warn("SessionID found but no netlist specified")};
        }

        return false;
    }

    get qrInfo(){
        return {id: this.#qrSessionID, sel: this.#qrSelector, net: this.#qrCompressedNetlist};
    }

    get hasCustomCircuits(){
        if (this.#ccUser) {
            if (this.#ccFile) {
                return true
            }
            console.warn("missing ccFile param to use custom circuits")
        }
        return false;
    }

    get customCircuits(){
        return {user: this.#ccUser, file: this.#ccFile};
    }

    get hasSetPage(){
        return this.#setPage !== false;
    }

    get setPage() {
        if (this.hasSetPage)
            return this.#setPage;
        else{
            let [_, firstPage] = storageManager.firstPage.load()
            return firstPage;
        }
    }
}

// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\dataObjects\sliderValues.js **********************************
// *********************************************************************************************************************
class SliderValues{
    /**
     * [bar description]
     * @param  {number} value in ms
     * @param  {number} minVal in ms
     * @param  {number} maxVal in ms
     * @param  {number} stepSize in ms
     * @return {SliderValues} returns an object that unifies a value, upper- and lower limit and a step size
     */
    constructor(value, minVal, maxVal, stepSize, digits=1) {
        this.value = new TimeVal(value);
        this.minVal = new TimeVal(minVal);
        this.maxVal = new TimeVal(maxVal);
        this.stepSize = new TimeVal(stepSize);
        this.digits = digits;
    }

    inRange(val){
        if (val >= this.minVal && val <= this.maxVal){
            return true;
        }
        else{
            return false
        }
    }

    /**
     * [bar description]
     * @param  {number} val
     * @return {number} val ronuded to nearest step
     */
    roundToStep(val){
        throw ErrorEvent("Not implemented");
    }
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\dataObjects\stateObject.js **********************************
// *********************************************************************************************************************
// Containing all the necessary information for everything to work,
// compact in one object (what otherwise would be global variables)
class StateObject {
    /** @type {int} */
    loadingProgress = 0;
    /** @type {boolean} */
    circuitsLoaded = false;
    /** @type {Promise} */
    overviewSvgsLoadedPromise = null;
    /** @type {boolean} */
    //true when the python file with the object used on the simplifier pages is loaded and ready to use with pyodide
    solverLoaded = false;

    // Map to store interval ids for tracking qr codes
    /** @type {Map<string, int>} */
    trackerIntervalMap = new Map();

    //Tracks the current step in the circuit simplification process.
    /** @type {int} */
    currentStep = 0;

    // Stores the circuit infos (source voltage, components, omega_0, ...)
    /** @type {Step0Object} */
    step0Data = {};

    //Array to store selected elements in the circuit.
    /** @type {Array<string>} */
    selectedElements = [];

    //Tracks the current step in the circuit simplification process.
    /** @type {string} */
    relation = "null";

    //Stores the currently selected circuit map
    /** @type {CircuitMap} */
    currentCircuitMap = null;

    /** @typedef APIs
     * @property {PyodideAPI | null} pyodide
     * @property {DrawingConfigAPI | null} drawingConfig
     * */
    /** @type {APIs} */
    apis= {
        pyodide: null,
        drawingConfig: null,
    }

    /** @typedef Solvers
     * @property {KirchhoffSolverAPI | null} kirchhoff
     * @property {StepSolverAPI | HardcodedStepSolverAPI} stepwise
     * @property {WheatstoneSolverAPI | null} wheatstone
     * */
    /** @type {Solvers} */
    solvers= {
        stepwise: new HardcodedStepSolverAPI(),
        kirchhoff: null,
        wheatstone: null,
    }

    // Pyodide API
    /** @type {StepSolverAPI} */
    stepSolverAPI = null;
    /** @type {HardcodedStepSolverAPI} */
    hardcodedStepSolverAPI = null;

    doneVoltages = [];
    doneCurrents = [];
    voltEquations = [];

    checkBtnParallelAlreadyClicked = false;
    checkBtnSeriesAlreadyClicked = false;
    gamification = false;
    extraLiveUsed = false;
    lives = 3;
    shakeAlreadySetup = false;
    speedMode = {
        startTime: null,
        duration: null,
        requestId: null,
        div: null
    }

    //ToDo get vals from config file
    simplifierBaseTime = new TimeVal(5000);
    simplifierAddTime = new TimeVal(500); // ms per element
    kirchhoffBaseTime = new TimeVal(10000);
    kirchhoffAddTime = new TimeVal(1000); // ms per element
    timeSliderStepSize = new TimeVal(500);

    options = []; // List of possible wheatstone circuits
    currentOption = 0; // Current option
    unknown = ""; // Unknown variable

    //Boolean to track if the Pyodide environment is ready.
    pyodide = null;
    pyodideReady = false;

    selectorsBuild = false;

    //To count how many svgs are on the screen right now
    pictureCounter = 0;

    //To generate the table for all values
    allValuesMap = new Map();

    // Toggle variables
    valuesShown = new Map();

    selectedZipDir = null;

    fileForQrCode = null;
    html5QrCode = null;
    isScanning = false;

    selectedSvgsZip = null;

    sessionId = null;

    #modeDefinitions = window.definitions.mode

    get currentCircuitFromUserZip(){
        return this.currentCircuitMap.mode === this.#modeDefinitions.custom;
    }

    get currentCircuitFromQrScan(){
        return this.currentCircuitMap.mode === this.#modeDefinitions.qr;
    }

    /**
     * @returns {string} returns the name of the selected zip directory or an empty string if customFiles is not set yet
     * */
    get selectedZipDirName(){
        if (customFiles) return customFiles.zipDirName
        else return ""
    }
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\dataObjects\stepObject.js ***********************************
// *********************************************************************************************************************
/**
 * @typedef {Object} Step0Object
 * @property {string} step
 * @property {Source[]} sources
 * @property {Component[]} allComponents
 * @property {string} componentTypes
 * @property {string} svgData
 */

/**
 * @typedef {Object} Source
 * @property {string} Type
 * @property {string} omega_0
 * @property {string} frequency
 * @property {Impedance} Z
 * @property {Quantity} U
 * @property {Quantity} I
 * @property {boolean} hasConversion
 */

/**
 * @typedef {Object} Component
 * @property {Impedance} Z
 * @property {Quantity} U
 * @property {Quantity} I
 * @property {boolean} hasConversion
 */

/**
 * @typedef {Object} Impedance
 * @property {string} name
 * @property {string} impedance
 * @property {string} cpxVal
 * @property {string} re
 * @property {string} im
 * @property {string} phase
 * @property {string} val
 */

/**
 * @typedef {Object} Quantity
 * @property {string} name
 * @property {string} val
 * @property {string} phase
 */

/** @typedef {"series" | "parallel" | "undefined"} ComponentsRelation*/
/** @typedef {"inSeries" | "inParallel" | "notSeries" | "notParallel" | "notInRelation" | "delta" | "star" | "undefined"} SimplifierState*/

class StepObject {
    /** @type {string} */
    step= ""
    /** @type {boolean} */
    canBeSimplified = false;
    /** @type {Component} */
    simplifiedTo= [];
    /** @type {ComponentsRelation} */
    componentsRelation = "undefined"
    /** @type {SimplifierState} */
    simplifierState = "undefined"
    /** @type {Array<Component>} */
    components= []
    /** @type {Array<Component>} */
    allComponents= []
    /** @type {string} */
    svgData= "<svg></svg>"

    constructor(object) {
        // this is necessary to create _templates of this class without values
        if (!object) return this;

        for (let [key, value] of Object.entries(object)) {
            this[key] = value;
        }

        return this;
    }

    getZVal(component) {
        return component.hasConversion ? component.Z.val : component.Z.impedance;
    }

    getComponentTypes() {
        let r, l, c, z = false
        this.components.forEach((component) => {
            if (component.Z.name.includes("R")) {
                r = true
            } else if (component.Z.name.includes("L")) {
                l = true
            } else if (component.Z.name.includes("C")) {
                c = true
            } else if (component.Z.name.includes("Z")) {
                z = true
            }
        })
        if (z) {
            return "Z"
        } else if (r && l && c) {
            return "RLC"
        } else if (r && l) {
            return "RL"
        } else if (r && c) {
            return "RC"
        } else if (l && c) {
            return "LC"
        } else if (r) {
            return "R"
        } else if (l) {
            return "L"
        } else if (c) {
            return "C"
        }
    }
}


// *********************************************************************************************************************
// ************************************* Bundle: src\scripts\dataObjects\timeVal.js ************************************
// *********************************************************************************************************************
class TimeVal{
    /**
     * [bar description]
     * @param  {number} time in ms
     * @return {TimeVal} class that handles time convertions
     */
    constructor(value) {
        this.value = value;
    }

    inSeconds(roundToDigits = 1){
        return (this.value / 1000).toFixed(roundToDigits)
    }

    inMilliSeconds(val){
        return this.value
    }

    valueOf() {
        return this.value
    }

    ms(){
        return this.value
    }
}


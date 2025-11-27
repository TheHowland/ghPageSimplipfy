// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\pyodideAPI\drawingConfigAPI.js ********************************
// *********************************************************************************************************************
// #####################################################################################
// ########################## Drawing Config API Class #################################
// #####################################################################################

class DrawingConfigAPI {
    constructor(worker) {
        this.worker = worker;
    }

    lock(onStr) {
        if (state.solverLoaded) {
            return requestResponse(this.worker, {
                action: "lock",
                data: {onStr: onStr}
            });
        }
    }

    unlock(setTo) {
        if (state.solverLoaded) {
            return requestResponse(this.worker, {
                action: "unlock",
                data: {setTo: setTo}
            });
        }
    }

    setToDefault() {
        if (state.solverLoaded) {
            return requestResponse(this.worker, {
                action: "setToDefault",
                data: {}
            });
        }
    }

    setOptions(options) {
        if (state.solverLoaded) {
            return requestResponse(this.worker, {
                action: "setOptions",
                data: {options: options}
            });
        }
    }

    isLocked() {
        if (state.solverLoaded) {
            return requestResponse(this.worker, {
                action: "isLocked",
                data: {}
            });
        }
    }
}

// *********************************************************************************************************************
// ************************************ Bundle: src\scripts\pyodideAPI\pyodideAPI.js ***********************************
// *********************************************************************************************************************
// #####################################################################################
// ########################## Pyodide API Class ########################################
// #####################################################################################

class PyodideAPI {
    constructor(worker) {
        this.worker = worker;
    }

    unpackArchive(pkgArrBuff, packageExtension, options) {
        return requestResponse(this.worker, {
            action: "unpackArchive",
            data: { buffer: pkgArrBuff, extension: packageExtension, options: options}
        });
    }

    readDir(path) {
        return requestResponse(this.worker, {
            action: "readdir",
            data: { path: path }
        });
    }

    writeFile(path, content, encoding="utf8") {
        return requestResponse(this.worker, {
            action: "writeFile",
            data: {
                path: path,
                content: content,
                encoding: encoding
            }
        });
    }

    isFile(path) {
        return requestResponse(this.worker, {
            action: "isFile",
            data: {
                path: path
            }
        });
    }

    deleteFile(path) {
        return requestResponse(this.worker, {
            action: "unlink",
            data: { path: path }
        });
    }

    loadSolver() {
        return requestResponse(this.worker, {
            action: "loadSolve",
            data: {}
        });
    }

    readFile(path, encoding="utf8") {
        return requestResponse(this.worker, {
            action: "readFile",
            data: { path: path, encoding: encoding }
        });
    }

    runPython(code) {
        return requestResponse(this.worker, {
            action: "runPython",
            data: { code: code}
        });
    }

    importPackage(packageName) {
        return this.runPython("import " + packageName);
    }

    pyimport(moduleName) {
        return requestResponse(this.worker, {
            action: "pyimport",
            data: { module: moduleName }
        });
    }

    recursiveRmdir(path) {
        return requestResponse(this.worker, {
            action: "recursiveRmdir",
            data: {path: path}
        });
    }

    mkdir(path) {
        return requestResponse(this.worker, {
            action: "mkdir",
            data: { path: path }
        });
    }

    isValidCircuitFile(filename, filepath) {
        return requestResponse(this.worker, {
            action: "isValidCircuitFile",
            data: {
                circuitFile: filename,
                circuitPath: filepath
            }
        });
    }

    isValidCircuitString(circuitString) {
        return requestResponse(this.worker, {
            action: "isValidCircuitString",
            data: {
                fileString: circuitString
            }
        });
    }

    forceDrawing(circuitString, paramMap, optionsString) {
        return requestResponse(this.worker, {
            action: "forceDrawing",
            data: {
                circuitString: circuitString,
                paramMap: paramMap,
                optionsString: optionsString
            }
        });
    }

    // TODO move to SVGGeneratorAPI
    generateSvgFiles(path) {
        return requestResponse(this.worker, {
            action: "generateSvgFiles",
            data: { path: path }
        });
    }

    getGeneratorProgress() {
        return requestResponse(this.worker, {
            action: "getGeneratorProgress",
            data: {}
        });
    }

    initSVGGenerator(path) {
        return requestResponse(this.worker, {
            action: "initSVGGenerator",
            data: { path: path }
        });
    }

    getCircuitFiles() {
        return requestResponse(this.worker, {
            action: "getCircuitFiles",
            data: {}
        });
    }

    generateSvgFile(file) {
        return requestResponse(this.worker, {
            action: "generateSvgFile",
            data: { file: file }
        });
    }

    zipFiles(path) {
        return requestResponse(this.worker, {
            action: "zipFiles",
            data: { path: path }
        });
    }
}


// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\pyodideAPI\pyodideWorkerAPI.js ********************************
// *********************************************************************************************************************

// #####################################################################################
// ########################## Functions for API Calls ##################################
// #####################################################################################
/**
 * A deferred object containing a Promise and its external resolve function.
 *
 * @template T
 * @typedef {Object} Deferred
 * @property {Promise<T>} promise - The promise that can be externally resolved.
 * @property {function((T|PromiseLike<T>)): void} resolve - Function to resolve the promise.
 */

/**
 * Creates a deferred object with a Promise and its resolve function.
 *
 * @template T
 * @returns {Deferred<T>}
 */
function getPromiseAndResolve() {
    let resolve;
    let promise = new Promise((res) => {
        resolve = res;
    });
    return { promise, resolve };
}

// Use id to identify the message, just a counter
let lastId = 1;
function getId() {
    return lastId++;
}

function getResolve(msg, resolve, event) {
    // Filter the corresponding output, see pyodideWorker.js for return objects
    // Useful to get the objects inside the events instead of an object
    // await readFiles -> [f1, f2, ...] instead of {files: [f1, f2, ...]}
    // With this we don't have to bother on the consumer side which call
    // we made, but always can just get the expected output
    try {
        // ###################### Pyodide API ########################
        // Only for functions which require a specific return value
        if (msg.action === "readdir") {
            resolve([event.data.status, event.data.files]);
        } else if (msg.action === "pyimport") {
            resolve(event.data.module);
        } else if (msg.action === "readFile") {
            resolve(event.data.file);
        } else if (msg.action === "isFile"){
          resolve(event.data.isFile)
        } else if (msg.action === "runPython") {
            resolve(event.data.result);
        } else if (msg.action === "isValidCircuitFile") {
            resolve([event.data.isValid, event.data.errorMsgs, event.data.warnMsgs]);
        } else if (msg.action === "isValidCircuitString") {
            resolve([event.data.isValid, event.data.errorMsgs, event.data.warnMsgs]);
        } else if (msg.action === "forceDrawing") {
            resolve([event.data.isValidSyntax, event.data.svgData, event.data.errMsgs, event.data.warnMsgs]);
        } else if (msg.action === "getCircuitFiles") {
            resolve(event.data.files);
        }
        // ###################### Simplifier API ########################
        // Only for functions which require a specific return value
        else if (msg.action === "createStep0") {
            resolve(event.data.step0);
        } else if (msg.action === "simplifyNCpts") {
            resolve(event.data.simplifiedStep);
        }
        // ###################### Drawing Config API ###################
        else if (msg.action === "isLocked") {
            resolve(event.data.isLocked);
        }
        // ###################### Kirchhoff API ########################
        // Only for functions which require a specific return value
        else if (msg.action === "checkVoltageLoopRule") {
            resolve([event.data.errorCode, event.data.eq]);
        } else if (msg.action === "checkJunctionRule") {
            resolve([event.data.errorCode, event.data.eqs]);
        } else if (msg.action === "foundAllVoltEquations") {
            resolve(event.data.foundAll);
        } else if (msg.action === "foundAllEquations") {
            resolve(event.data.foundAll);
        } else if (msg.action === "equations") {
            resolve(event.data.equations);
        } else if (msg.action === "equationsURI") {
            resolve(event.data.equationsURI);
        }
        // ###################### WheatstoneSolver API ###################
        //  -
        else if (msg.action === "equationIsValid") {
            resolve(event.data.valid);
        }
        // ###################### Error handling #######################
        else {
            // Always filter out id
            let {id, ...data} = event.data;
            resolve(data);
        }
    } catch (error) {
        console.trace(error)
        console.error("Error in getResolve: ", error);
        showMessage(error, "error", false);
        pushErrorEventMatomo(errorActions.workerAPIError, error);
    }
}

// Common response for pyodide backend, uses promises and resolves
/** @returns {Promise} */
function requestResponse(worker, msg) {
    try {
        const {promise, resolve} = getPromiseAndResolve();
        const idWorker = getId();
        worker.addEventListener("message", function listener(event) {
            try {
                if (event.data.status === "info") {
                    console.log("WORKER INFO: ", event);
                } else if (event.data.status === "error") {
                    console.error("ERROR IN WORKER");
                    console.error(event);
                }
                if (event.data?.id !== idWorker) {
                    return; // Ignore messages that don't match our id
                }
                // This listener is done so remove it.
                worker.removeEventListener("message", listener);
                getResolve(msg, resolve, event);
            } catch (error) {
                console.trace(error)
                console.error("Error in requestResponse: ", error);
                showMessage(error, "error", false);
                pushErrorEventMatomo(errorActions.workerAPIError, "Request Response Error: " + error);
            }
        });
        worker.postMessage({id: idWorker, ...msg});
        return promise;
    } catch (error) {
        console.trace(error)
        console.error("Error in requestResponse: ", error);
        showMessage(error, "error", false);
        pushErrorEventMatomo(errorActions.workerAPIError, "Request Response Error: " + error);
    }
}


// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\pyodideAPI\solverInterface.js *********************************
// *********************************************************************************************************************
// this should be treated as an abstract class. Each Solver has to implement those functions.
// add the files of classes that derive from this class to .bundleLast from this directory
class SolverInterface {
    /** @type {Worker | null} */
    worker;

    constructor(worker) {
        this.worker = worker;
    }

    init(){

    }

    reset(){

    }
}

// *********************************************************************************************************************
// ******************************** Bundle: src\scripts\pyodideAPI\workerAvailability.js *******************************
// *********************************************************************************************************************
function testForWorkerAvailability() {
    let workerCanBeUsed = !!window.Worker;
    // Show alert if worker cannot be used, don't load further
    if (!workerCanBeUsed) {
        alert("Web Worker not supported in this browser\n" +
            "Please try a newer browser version or a different browser\n" +
            "You could use:\n" +
            "- Google Chrome (since version 4-134)\n" +
            "- Microsoft Edge (since version 12-133)\n" +
            "- Safari (since version 4-18.2)\n" +
            "- Mozilla Firefox (since version 3.5-136)\n" +
            "- Samsung Internet (since version 4-26)\n" +
            "- Safari on iOS (since version 5-18.2)\n" +
            "- Chrome for Android (since version 134)\n" +
            "- Basically anything that's not 10 years old :)\n");
        window.stop();
    }
}


// *********************************************************************************************************************
// ****************************** Bundle: src\scripts\pyodideAPI\hardcodedStepSolverAPI.js *****************************
// *********************************************************************************************************************
// This file contains the HardcodedStepSolverAPI class, which is used to solve the quickstart circuits
// With this, the user doesn't have to wait for pyodide to load and can start solving circuits while
// the pyodide backend is still loading

// ###################################################################################
// #### IMPORTANT #### Has to implement the exact same functions as the StepSolverAPI
// ###################################################################################
class HardcodedStepSolverAPI extends SolverInterface{
    constructor() {
        super(null);
    }

    set worker(worker) {
        throw new Error("Hardcoded step solver does not support an worker")
    }

    get worker() {
        throw new Error("Hardcoded step solver does not have an worker")
    }

    /** @param {CircuitMap} circuitMap */
    async init(circuitMap) {
        this.circuitFile = circuitMap.circuitFile;
        this.circuitPath = circuitMap.circuitPath;
        this.paramMap = circuitMap.paramMap;

        // Fetch the solutions file
        let langSuffix;
        let shortLangSymbol = languageManager.langSymbol;
        if (shortLangSymbol === window.definitions.shortLanguageSymbols.german) {
            langSuffix = "de";
        } else {
            langSuffix = "en";
        }
        this.solutionsFile = this.circuitFile.replace(".txt", `_solutions.${langSuffix}.json`);
        let solutionsPath = this.circuitPath + "/" + this.solutionsFile;
        try {
            let content = await state.apis.pyodide.readFile(solutionsPath);
            this.solutions = JSON.parse(content);
        } catch (error) {
            console.trace(error)
            console.error("Error fetching solutions file: " + error);
            showMessage(error, "error", false);
            this.solutions = null;
            pushErrorEventMatomo(errorActions.solutionsFileError, error);
        }
    }

    /** @returns {Step0Object} */
    async createStep0() {
        // Returns a Step0Object, see stepObject.js
        // StepSolverAPI returns a Promise, but if the function is called with await, and we only return
        // an object instead of promise it will be automatically wrapped in a promise, so nothing to do
        try {
            if (this.solutions === null) {
                throw new Error("Solutions file not available");
            }
            return this.solutions["step0"];
        } catch (error) {
            console.trace(error)
            console.error("Error creating Step0: " + error);
            showMessage(error, "error", false);
            pushErrorEventMatomo(errorActions.step0Error, "(hardcoded) " + error);
        }
    }

    /** @returns {StepObject} */
    simplifyNCpts(selectedElements,relation) {
        // Returns a StepObject, see stepObject.js
        // StepSolverAPI returns a Promise, but if the function is called with await, and we only return
        // an object instead of promise it will be automatically wrapped in a promise, so nothing to do
        try {
            if (this.solutions === null) {
                throw new Error("Solutions file not available");
            }

            let key = selectedElements.join(".");
            let mappedKey = this.solutions.map[key];
            let stepObj = this.solutions[mappedKey];

            console.log("Hardcoded simplifyNCpts called with relation:", relation);
            console.log("StepObject relation is:", stepObj.componentsRelation);

            if (relation === stepObj.componentsRelation){
                return stepObj;
            }
            else {
                console.warn(
                    `⚠️ Relation mismatch: expected '${relation}', but stepObject is '${stepObj.componentsRelation}'`
                );
                showMessage(
                    `The selected relation (${relation}) does not match the actual relation (${stepObj.componentsRelation}).`,
                    "warning",
                    false
                );
                return null;
            }
        } catch (error) {
            console.trace(error)
            console.error("Error simplifying NCpts: " + error);
            showMessage(error, "error", false);
            pushErrorEventMatomo(errorActions.simplifyNCptsError, "(hardcoded) " + error);
        }
    }
}

// *********************************************************************************************************************
// ******************************** Bundle: src\scripts\pyodideAPI\kirchhoffSolverAPI.js *******************************
// *********************************************************************************************************************
// #####################################################################################
// ########################## Kirchhoff API Class ######################################
// #####################################################################################

class KirchhoffSolverAPI extends SolverInterface {
    /**
     * @param {CircuitMap} circuitMap
     * */
    init(circuitMap) {
        return requestResponse(this.worker, {
            action: "initKirchhoffSolver",
            data: { circuitFile: circuitMap.circuitFile, circuitPath: circuitMap.circuitPath, paramMap: circuitMap.paramMap },
        });
    }

    reset() {
        return requestResponse(this.worker, {
            action: "resetKirchhoffSolver",
            data: {}
        });
    }

    checkVoltageLoopRule(selectedElements) {
        return requestResponse(this.worker, {
            action: "checkVoltageLoopRule",
            selectedElements: selectedElements
        });
    }

    checkJunctionRule(selectedElements) {
        return requestResponse(this.worker, {
            action: "checkJunctionRule",
            selectedElements: selectedElements
        });
    }

    foundAllVoltEquations() {
        return requestResponse(this.worker, {
            action: "foundAllVoltEquations",
            data: {}
        });
    }

    async foundAllEquations() {
        let eqs = await state.solvers.kirchhoff.equations();
        // filter "-" out of the list
        let filteredEqs = eqs.filter(eq => eq !== "-");
        // get number of cpts from step0 data
        let cpts = state.step0Data.allComponents.length;
        // check if number of equations is equal to number of cpts
        if (filteredEqs.length < cpts) {
            return false;
        } else {
            return true;
        }
        // TODO !!!
        /*return requestResponse(this.worker, {
            action: "foundAllEquations",
            data: {}
        });*/
    }

    equations() {
        return requestResponse(this.worker, {
            action: "equations",
            data: {}
        });
    }

    /**
     * Returns the equations from equations() but U is replaced with R*I
     */
    equationsURI() {
        return requestResponse(this.worker, {
            action: "equationsURI",
            data: {}
        });
    }
}


// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\pyodideAPI\stepSolverAPI.js **********************************
// *********************************************************************************************************************

// #####################################################################################
// ########################## StepSolver API Class #####################################
// #####################################################################################

class StepSolverAPI extends SolverInterface{
    /**
     * @param {CircuitMap} circuitMap
     * */
    init(circuitMap) {
        return requestResponse(this.worker, {
            action: "initStepSolver",
            data: { circuitFile: circuitMap.circuitFile, circuitPath: circuitMap.circuitPath, paramMap: circuitMap.paramMap }
        });
    }

    reset() {
        return requestResponse(this.worker, {
            action: "resetStepSolver",
            data: {}
        });
    }

    /** @returns {Promise<Step0Object>} */
    createStep0() {
        // Returns a Step0Object, see stepObject.js
        return requestResponse(this.worker, {
            action: "createStep0",
            data: {}
        });
    }

    /** @returns {Promise<StepObject>} */
    simplifyNCpts(selectedElements, relation) {
        // Returns a StepObject, see stepObject.js
        return requestResponse(this.worker, {
            action: "simplifyNCpts",
            selectedElements: selectedElements,
            relation: relation
        });
    }
}

// *********************************************************************************************************************
// ******************************* Bundle: src\scripts\pyodideAPI\wheatstoneSolverAPI.js *******************************
// *********************************************************************************************************************
// #####################################################################################
// ########################## Wheatstone API Class #####################################
// #####################################################################################

class WheatstoneSolverAPI extends SolverInterface{
    equationIsValid(v) {
        return requestResponse(this.worker, {
            action: "equationIsValid",
            data: { R1: v.R1, R2: v.R2, R3: v.R3, R4: v.R4, Uq: v.Uq, Um: v.Um }
        });
    }
}


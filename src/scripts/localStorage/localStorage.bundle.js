// *********************************************************************************************************************
// ******************************* Bundle: src\scripts\localStorage\localStorageWriter.js ******************************
// *********************************************************************************************************************
/**
 * Base class to manage writing and reading to and from the local storage of the browser. The concept is to write and
 * read info from a key, each class has a fixed key. This avoids knowing the key and misspelling it and creating multiple
 * instances in the local storage. Read and writes are implemented in this class. The information is processed and managed
 * by the child class. Creating instances of LocalStorageWriter makes no sense. Derive from it if you want to save
 * some value to the local storage of the browser.
 * @abstract
 */
class LocalStorageWriter{
     /**
     * @param key {string} a value from the list localStorageKeys
     */
    constructor(key) {
        this.key = key;
    }

    /**
     * write a value with to the local storage of the browser with the class specific key (this.key)
     * @param value {string} string to write to the local storage of the browser
     */
    _set(value){
        localStorage.setItem(this.key, value)
    }

    /**
     * @returns {Array<boolean | string>} [success, value], success true if value was in storage and read, value is the read string
     */
    _get(){
        let val = localStorage.getItem(this.key)

        if (val === null || val === undefined){
            return [false, ""]
        }

        return [true, val]
    }

    /**
     * direct access to the local storage of the browser, try to avoid this method
     * @param item {string} the key to read from
     * @returns {Array<boolean, string>} [success, result] success true if read was successfully and result is the string
     * read from the local storage of the browser
     * @private
     */
    _universalGet(item){
        let result = localStorage.getItem(item)
        if (result === null || result === undefined){
            return [false, ""]
        }
        return [true, result]
    }

    /**
     * direct access to the local storage of the browser, try to avoid this method
     * @param item {string} the key to remove
     * @private
     */
    _universalRemove(item){
        localStorage.removeItem(item)
    }

    /**
     *
     * @returns {number} returns 0 if key was not found, returns 1 if key was deleted
     */
    _delete(){
        let [isKey, val] = this._get()

        if (isKey){
            localStorage.removeItem(this.key)
            return 1
        }

        return 0
    }
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\localStorage\animationShown.js ********************************
// *********************************************************************************************************************
class AnimationShown extends LocalStorageWriter{
    #data = {};
    #keys = []

    constructor() {
        super("animationShown");
        this.#createKeys()
        let [success, data] = this.load()
        if (!success) {
            for (let key of this.#keys) {
                this.#data[key] = false
            }
            this.save()
        }
    }

    #createKeys(){
        for (let key in window.definitions.selectorIDs){
            let selName = window.definitions.selectorIDs[key]
            if (this.#keys.indexOf(selName) === -1) {
                this.#keys.push(selName);
            }
        }
    }

    reset(){
        for (let key of this.#keys){
            this.#data[key] = false;
        }
        this.save();
    }

    setValue(key, value){
        this.load();
        this.#data[key] = value;
        this.save();
    }

    loadValue(key){
        this.load();
        return this.#data[key];
    }

    save(){
        // names follow definition in window.definitions.selectorIDs
        let data = JSON.stringify(this.#data)
        super._set(data)
    }

    load(){
        let [success, data] = super._get()
        if(success){
            let dataObj = JSON.parse(data)
            for (let key of this.#keys){
                if (dataObj.hasOwnProperty(key)){
                    this.#data[key] = dataObj[key]
                }else{
                    console.log(`unsaved animationShown key:${key}, assmued to be false`)
                    this.#data[key] = false
                }
            }
            return [true, dataObj]
        }
        return [false, null];
    }
}

// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\localStorage\circuitHash.js **********************************
// *********************************************************************************************************************
class CircuitHash extends LocalStorageWriter{
    constructor() {
        super("circuitsHash");
    }

    loadValue(){
        let [success, hash] = super._get();
        if (success) {
            return hash;
        }
        else{
            return "";
        }
    }

    setValue(value){
        super._set(value);
    }
}

// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\localStorage\circuitsDone.js *********************************
// *********************************************************************************************************************
class CircuitsDone extends LocalStorageWriter{
    #data = {};
    #keys = []

    constructor() {
        super("circuitsDone");
        this.#createKeys()
        let [success, data] = this.load()
        if (!success) {
            for (let key of this.#keys) {
                this.#data[key] = []
            }
            this.save()
        }
    }

    #createKeys(){
        for (let key in window.definitions.selectorIDs){
            let selName = window.definitions.selectorIDs[key]
            if (this.#keys.indexOf(selName) === -1) {
                this.#keys.push(selName);
            }
        }
    }

    reset(){
        for (let key of this.#keys){
            this.#data[key] = [];
        }
        this.save();
    }

    addValue(key, value){
        this.load();
        this.#data[key].push(value);
        this.save();
    }

    loadValue(key){
        this.load();
        return this.#data[key];
    }

    save(){
        // names follow definition in window.definitions.selectorIDs
        let data = JSON.stringify(this.#data)
        super._set(data)
    }

    load(){
        let [success, data] = super._get()
        if(success){
            let dataObj = JSON.parse(data)
            for (let key of this.#keys){
                if (dataObj.hasOwnProperty(key)){
                    this.#data[key] = dataObj[key]
                }else{
                    this.#data[key] = []
                }
            }
            return [true, dataObj]
        }
        return [false, null];
    }
}

// *********************************************************************************************************************
// ****************************** Bundle: src\scripts\localStorage\gameModeSliderValues.js *****************************
// *********************************************************************************************************************
class GameModeSliderValues extends LocalStorageWriter {
    constructor() {
        super("gameModeSliderValues");
    }

    readStateVals(){
        let sbt = state.simplifierBaseTime
        let sat = state.simplifierAddTime
        let kbt = state.kirchhoffBaseTime
        let kat = state.kirchhoffAddTime

        return [sbt, sat, kbt, kat]
    }

    toJSON(sbt, sat, kbt, kat){
        return `{"sbt": "${sbt.ms()}", "sat": "${sat.ms()}", "kbt": "${kbt.ms()}", "kat": "${kat.ms()}"}`
    }

    _writeJsonToStorage(jsonString){
        super._set(jsonString);
    }

    save(){
        let [sbt, sat, kbt, kat] = this.readStateVals()
        this._writeJsonToStorage(this.toJSON(sbt, sat, kbt, kat))
    }

    load(){
        let [success, data] = super._get()
        if (success) {
            let dataObj = JSON.parse(data)
            state.simplifierBaseTime = new TimeVal(dataObj.sbt)
            state.simplifierAddTime = new TimeVal(dataObj.sat)
            state.kirchhoffBaseTime = new TimeVal(dataObj.kbt)
            state.kirchhoffAddTime = new TimeVal(dataObj.kat)

            return 0
        }

        return -1

    }
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\localStorage\savedLanguage.js *********************************
// *********************************************************************************************************************
class SavedLanguage extends LocalStorageWriter{

    constructor() {
        super("language");
    }

    save(lang){
        super._set(lang);
    }

    async load() {
        let [success, lang] = super._get()
        if (success) {
            await languageManager.setLang(lang);
        } else {
            await languageManager.setBrowserLang();
        }
        return [success, lang]
    }
}

// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\localStorage\trackingIDs.js **********************************
// *********************************************************************************************************************
class TrackingIDs extends LocalStorageWriter{
    #data = {}

    constructor() {
        super("trackingIDs");
        let [success, data] = this.load()
        if (!success) {
            this.#data = {};
            this.save()
        }
    }

    loadValue(id){
        let [success, savedData] = this.load()
        if (success){
            for (let [savedID, data] of Object.entries(savedData)){
                if(id == savedID){
                    return data;
                }
            }
        }
        return [false, {}]
    }

    removeValue(id){
        let [success, savedData] = this.load()
        if (success && savedData.hasOwnProperty(id)){
            delete this.#data[id];
            this.save();
            return true;
        }
        return false;
    }

    load(){
        let [success, data] = super._get()

        if(success){
            let dataObj = JSON.parse(data)
            this.#data = dataObj
            return [true, dataObj]
        }
        return [false, {}]
    }

    save(){
        // names follow definition in window.definitions.selectorIDs
        let data = JSON.stringify(this.#data)
        super._set(data)
    }

    saveValue(id, key, file_name, netlist=null){
        this.load();
        if (this.#data.hasOwnProperty(id.toString())){
            console.warn(`tracking id: ${id}, overwritten`)
        }
        this.#data[id.toString()] = {"key": key.toString(), "file_name": file_name, "netlist": netlist};
        this.save();
    }

    reset(){
        this.#data = {};
        this.save();
    }
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\localStorage\firstPage.js ***********************************
// *********************************************************************************************************************
class FirstPage extends LocalStorageWriter{

    /**
     *
     * @param pageName {PageName}
     */
    constructor(pageName="newLandingPage") {
        super("firstPage");
    }

    /**
     * saves the name of the page that is the first page that is displayed when simplipfy.org is accessed.
     * Names can be any key of pageManager.pages but some pages need further setup to make sense to display keep that in
     * mind. E.g. any Simplifier page only displays useful information if a circuit is selected first.
     * @param pageName {PageName}
     */
    save(pageName){
        this._set(pageName);
    }

    /**
     * will throw an error if loading fails, should always succeed
     * @returns {Array<boolean, string>}
     */
    load() {
        let [success, pageName] = super._get()
        if (!success) {
            this.save("newLandingPage");
        }
        return [true, pageName]
    }
}

// *********************************************************************************************************************
// ******************************* Bundle: src\scripts\localStorage\landingPageVisits.js *******************************
// *********************************************************************************************************************
class LandingPageVisits extends LocalStorageWriter{

    /**
     *
     * @param checkFn {Function}
     * @param callback {Function}
     */
    constructor(
        checkFn = (visits, message) => { return visits === 2 && message},
        callback = (/** @type {LandingPageVisits} */ lpv) => {
            lpv.save(2, false)
            lpv.checkFn = () => {
                return false
            }
            (new bootstrap.Modal(document.getElementById("skipLandingModal"))).show()
        }
    ) {
        super("landingPageVisits");
        this.checkFn = checkFn;
        this.callback = callback;
    }

    /**
     * save the values as json to the local storage
     * @param num {int} number of page visits
     * @param message {boolean} if a message is shown or not
     */
    save(num, message){
        super._set(JSON.stringify({"visits": num, "message": message}));
    }

    /**
     * @returns {Array<int, string>} [int, str]
     */
    load() {
        let [success, data] = super._get()
        if (!success) {
            data = {"visits": 0, "message": true}
            this.save(0, true);
        }
        else{
            data = JSON.parse(data);
        }

        return [data.visits, data.message];
    }

    increment(){
        let [visits, message] = this.load()
        visits += 1

        if (this.checkFn(visits, message)) {
            this.callback(this)
        }
        else{
            this.save(visits, true)
        }
    }
}

// *********************************************************************************************************************
// ****************************** Bundle: src\scripts\localStorage\localStorageManager.js ******************************
// *********************************************************************************************************************
class LocalStorageManager {
    /** @type {LocalStorageManager} */
    instance = null;
    initialized = false;
    /** @type {GameModeSliderValues}*/
    gameModeStorage = null;
    /** @type {SavedLanguage}*/
    language = null;
    /** @type {AnimationShown}*/
    animationShown = null;
    /** @type {CircuitsDone}*/
    circuitsDone = null;
    /** @type {CircuitHash}*/
    circuitsHash = null;
    /** @type {TrackingIDs}*/
    trackingIDs = null;
    /** @type {FirstPage} */
    firstPage = null;

    constructor() {
        if (this.instance) {
            return this.instance
        }
        this.instance = this;

        this.gameModeStorage = new GameModeSliderValues();
        this.language = new SavedLanguage();
        this.animationShown = new AnimationShown();
        this.circuitsDone = new CircuitsDone();
        this.circuitsHash = new CircuitHash();
        this.trackingIDs = new TrackingIDs();
        this.firstPage = new FirstPage();
        this.landingPageVisits = new LandingPageVisits();

        return this.instance;
    }
}


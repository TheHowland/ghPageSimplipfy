// *********************************************************************************************************************
// **************************** Bundle: src\scripts\definitions\allowedCircuitDirectories.js ***************************
// *********************************************************************************************************************
// This is to define which directories are allowed to be used for circuits
// It could be anything but it's good to check it because maybe some have different things to show and need to be adapted
/** @type {{allowedDirNames: Object<string,string>}} */
window.definitions = window.definitions || {};
window.definitions.allowedDirNames = {
    quickstart: "quickstart",
    resistor: "resistor",
    symbolic: "symbolic",
    capacitor: "capacitor",
    inductor: "inductor",
    mixed: "mixed",
    kirchhoff: "kirchhoff",
    wheatstone: "wheatstone",
    magnetic: "magnetic"
}

// *********************************************************************************************************************
// ******************************** Bundle: src\scripts\definitions\colorDefinitions.js ********************************
// *********************************************************************************************************************
class ColorDefinitions {

    keyYellow = "#FFC107";
    keyYellowDarkened = "#af8807";
    keyLight = "white";
    keyDark = "black";
    kirchhoffGray = "gray";
    keyGreyedOut = "#b1b1b1";
    voltageBlue = "#9898ff";
    lightVoltageBlue = "#bdbdbd";//"#c0c0ff";
    currentRed = "red";
    lightCurrentRed = "#bdbdbd"; //"#ffafaf";
    bootstrapDark = "#212529";
    bootstrapWhite = "#f8f9fa";
    languagesDarkBg = "#33393f";
    languagesLightBg = "#efefef";
    correctEquationColor = "green";
    wrongEquationColor = "red";
    syntaxErrorRed = "#ff3131";
    warningOrange = "#ff7835";

    prevNextBtnBackgroundColor = this.keyYellow;

    bsColorSchemeLight = "light";
    bsColorSchemeDark = "dark";

    lightModeSvgStrokeColor = this.keyDark;
    darkModeSvgStrokeColor = this.keyLight;

    #darkMode = () => this.setValues(this.keyLight, this.keyYellow, this.keyDark, this.bootstrapDark,
        this.bsColorSchemeDark, this.darkModeSvgStrokeColor, this.languagesDarkBg)

    #lightMode = () => this.setValues( this.keyDark, this.keyDark, this.keyLight, this.bootstrapWhite,
        this.bsColorSchemeLight, this.lightModeSvgStrokeColor, this.languagesLightBg)

    current = {
        foregorund: "",
        headingForeground: "",
        backgrond: "",
        bsBackground: "",
        bsColorScheme: "",
        svgStrokeColor: "",
    }

    constructor() {
        this.#darkMode();
    }

    setValues(fg, hfg, bg, bsbg, cs, svgsc, lbg){
        this.currentForeground = fg;
        this.currentHeadingsForeground = hfg;
        this.currentBackground = bg;
        this.currentBsBackground = bsbg;
        this.currentBsColorScheme = cs;
        this.currentSvgStrokeColor = svgsc;
        this.currentlanguagesBg = lbg;
    }

    setDarkModeColors() {
        this.#darkMode();
        updateBsClassesTo(this.currentBsColorScheme, "bg", document.getElementById("bootstrap-overrides"));
    }

    setLightModeColors() {
        this.#lightMode();
        updateBsClassesTo(this.currentBsColorScheme, "bg", document.getElementById("bootstrap-overrides"));
    }

    get getOldSvgForegroundColor() {
        if (this.currentForeground === this.keyLight){
            return this.keyDark;
        }
        else if(this.currentForeground === this.keyDark){
            return this.keyLight;
        }
        else{
            throw Error(`Unknown foreground color key, ${this.currentForeground}`);
        }
    }
}

// *********************************************************************************************************************
// ************************************* Bundle: src\scripts\definitions\emojis.js *************************************
// *********************************************************************************************************************
window.definitions = window.definitions || {};
window.definitions.goodEmojis = [
        "💪",
        "😁",
        "😄",
        "😊",
        "👏",
        "🎉",
        "❤️",
        "💖",
        "🔥",
        "🌟",
        "✨",
        "🚀",
        "⭐",
        "✨",
        "👏",
        "👍",
        "👌",
        "✌️",
        "🙏",
        "😊",
        "😀",
        "😁",
        "😎",
        "🤓",
];

window.definitions.badEmojis = [
        "😵‍💫",
        "😢",
        "😓",
        "😭",
        "🤕",
        "🤷",
        "🤷‍♀️️",
        "🤷‍♂️",
        "😕",
        "💩",
        "💀",
        "💔",
        "💣",
        "😱",
        "😨",
        "😰",
        "😦",
        "😧",
        "😥",
        "😢",
        "😭",
        "😪",
        "😓",
        "🤯",
];

window.definitions.onlyChoose2Emojis = [
        "🤭",
        "😬",
        "🤪",
        "🥴",
        "🤨",
        "🤡",
    ];


// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\definitions\languageSymbols.js ********************************
// *********************************************************************************************************************
window.definitions = window.definitions || {};
window.definitions.shortLanguageSymbols = {
    german : "de",
    english : "en",
    french : "fr",
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\definitions\romanNumbersMap.js ********************************
// *********************************************************************************************************************
// A map from numbers to roman numbers for display purposes of linear equation systems
window.definitions = window.definitions || {};
window.definitions.romanNumbersMap = new Map();
window.definitions.romanNumbersMap.set(1, "I");
window.definitions.romanNumbersMap.set(2, "II");
window.definitions.romanNumbersMap.set(3, "III");
window.definitions.romanNumbersMap.set(4, "IV");
window.definitions.romanNumbersMap.set(5, "V");
window.definitions.romanNumbersMap.set(6, "VI");
window.definitions.romanNumbersMap.set(7, "VII");
window.definitions.romanNumbersMap.set(8, "VIII");
window.definitions.romanNumbersMap.set(9, "IX");
window.definitions.romanNumbersMap.set(10, "X");

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\definitions\selectorIDs.js **********************************
// *********************************************************************************************************************
// this also is the order of the selectors in the accordions
window.definitions = window.definitions || {};
window.definitions.selectorIDs = {
    resistor: "res",
    quickstart: "quick",
    capacitor: "cap",
    inductor: "ind",
    mixed: "mixed",
    symbolic: "sym",
    kirchhoff: "kirch",
    wheatstone: "wheat",
    magnetic: "mag",
    simplifier: "simplifier",
}

//if an selector has no counter in the UI place it in this list
window.definitions.noCounter = [
    window.definitions.selectorIDs.quickstart,
];

// *********************************************************************************************************************
// ************************************ Bundle: src\scripts\definitions\startFrom.js ***********************************
// *********************************************************************************************************************
window.definitions = window.definitions || {};
window.definitions.mode = {
    learn : 0,
    custom : 1,
    qr : 2
}

// *********************************************************************************************************************
// ***************************** Bundle: src\scripts\definitions\toggleSymbolDefinition.js *****************************
// *********************************************************************************************************************
// Define the symbols that should be shown in the circuit to toggle between names and values
window.definitions = window.definitions || {};
window.definitions.toggleSymbol = {
    namesShown: "→",
    valuesShown: "←",
}

// *********************************************************************************************************************
// ******************************* Bundle: src\scripts\definitions\generalizePossible.js *******************************
// *********************************************************************************************************************
window.definitions = window.definitions || {};
window.definitions.generalizePossible = [
    window.definitions.selectorIDs.resistor,
    window.definitions.selectorIDs.capacitor,
    window.definitions.selectorIDs.inductor,
    window.definitions.selectorIDs.mixed,
    window.definitions.selectorIDs.simplifier
]


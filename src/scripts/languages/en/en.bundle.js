// *********************************************************************************************************************
// ****************************** Bundle: src\scripts\languages\en\tools\toolsDescr.en.js ******************************
// *********************************************************************************************************************
toolDescrEnTexts = {
    qrGenHead:
        "QR-Code Generator",
    qrGenText:
        "Use the QR Code Generator to create a QR code from a netlist. This generates a specific link to the circuit.",
    qrScanHead:
        "QR-Code Scanner",
    qrScanText:
        "Scan the QR code with a QR code scanner or a smartphone. The user will be automatically redirected to the appropriate page.",
    trackViewerHead:
        "QR-Code live tracking",
    trackViewerText:
        "Perfect for use in the classroom as a teacher: Monitor users' progress for shared switching.",
    liveDrawHead:
        "Custom Netlist",
    liveDrawText:
        "Views a live drawing of your custom typed Netlist",
    svgGenHead:
        "SVG Generator",
    svgGenText:
        "Generate SVG files for your own circuit collections to reduces loading time",
    customCircuitsHead:
        "Custom Circuits",
    customCircuitsText:
        "Upload a circuit collection (zip-file) with your own circuits. More information under info in custom circuits tab"
}

// *********************************************************************************************************************
// ******************************* Bundle: src\scripts\languages\en\tools\toolsHelp.en.js ******************************
// *********************************************************************************************************************
toolsHelpEnTexts = {
    qrCodeGen:
        "If you want to share a specific circuit, you can convert the file into a QR code here. " +
        "The QR code will redirect the user directly to the circuit.\n<b>Show the QR code on a white background for best results.</b>",
    qrCodeScan:
        "Use this QR scanner to save yourself the loading time of the page if a circuit is shared via QR code. You can also scan a QR code with your smartphone to access the circuit directly, but then the page needs to be reloaded.",
    trackViewer:
        "After entering the trackingId with key (separated by -) you can track what users do with the circuit. Hover over an icon to see what the user did.",
    svgGen:
        "<b>Important note:</b> The zip folder needs to contain the further folders like resistor, capacitor, ... See also the Circuits_example.zip in your own circuits as example",
    customCircuits:
        "Upload a zip file with your circuits (nothing gets uploaded, all your file stay on your " +
        "local machine). The zip file must have the following structure:<br><br>" +
        "<p style='text-align: left'>" +
        "MyCircuits.zip<br>" +
        "-- MyCircuits<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- resistor<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file2.txt<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- capacitor<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- inductor<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- symbolic<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- mixed<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- kirchhoff<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
        "<br></p>" +
        "Download <a href='./Circuits_example.zip' download='Circuits_example.zip'>Circuits_example.zip</a> with an example of how the zip file should look like.<br>" +
        "You do not have to use all folders, but you can not use any others than the following:<br>" +
        "resistor, capacitor, inductor, symbolic, mixed, kirchhoff<br>",
    netlistComments:
        "# --generalize:<br>" +
        "This creates a general form of the circuit from the netlist<br><br>" +
        "# --optimize-mobile:<br>" +
        "Rotates the circuit vertically if it is wider than it is high to make it more readable on smartphones<br><br>" +
        "# --optimize-desktop:<br>" +
        "Rotates the circuit horizontally if it is higher than it is wide to make it more readable on desktops<br><br>" +
        "Only one of the optimize options can be used at a time, generalize needs to be active for this.<br><br>" +
        "# --shownodes-true:<br>" +
        "Shows the node numbers of the circuit<br><br>",
}

// *********************************************************************************************************************
// ************************ Bundle: src\scripts\languages\en\tools\toolsLiveTrackingEvents.en.js ***********************
// *********************************************************************************************************************
toolsLiveTrackingEventsEnTexts = {
    circuitScanned:
        "Circuit scanned",
    circuitFinsihed:
        "Finished",
    circuitAborted:
        "Aborted",
    circuitReset:
        "Reset",
    circuitClosing:
        "Circuit closed",
    circuitErrCanNotSimpl:
        "Cannot simplify",
    circuitViewVcExplanation:
        "View voltage and current",
    circuitViewZExplanation:
        "View impedance calculation",
    circuitViewTotalExplanation:
        "View total calculation",
    circuitViewSolutions:
        "View solutions",
    generalizeOn:
        "Generalize on",
    generalizeOff:
        "Generalize off",
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\en\tools\tools.en.js ********************************
// *********************************************************************************************************************
toolsEnTexts = {
    //Accordeon Headings
    genQrAccHeading:
        "QR-Code Generator",
    scanQRCodeAccHeading:
        "QR-Code Scanner",
    liveDrawingAccHeading:
        "Custom netlist",
    svgGeneratorAccHeading:
        "SVG Generator",
    trackAccHeading:
        "QR-Code live tracking",
    customCircuitsAccHeading:
        "Custom Circuit Collections",

    //Generate Qr-Code
    generateQrCode:
        "Generate QR code",
    svgGeneratorText:
        "Load a .zip file and get the SVGs of every circuit inside",
    generateSvgsBtn:
        "Generate SVGs",
    downloadSvgsBtn:
        "Download SVGs",
    selOrNetNull:
        "Selector or netlist null, something is not correct with the qr code. Please try again.",
    dontShareKey:
        "Don't share the key with anyone",
    qrSimplifierOption:
        "Elementwise",
    qrKirchhoffOption:
        "Kirchhoff",

    //Scan Qr-Code
    errorStartingCamera:
        "Error starting camera.",
    invalidQRCode:
        "Error in QR Code",
    scanQrCodeBtn:
        "Scan QR code",
    tryScanAgain:
        "The scan went wrong. Try again.",
    QRloadingNote:
        "You scanned a QR code. Loading environment, please wait...",

    //live drawing
    startTyping:
        "Start typing...",
    generalize:
        "Generalize",
    optimizeMobile:
        "Mobil optimized",
    optimizeDesktop:
        "Desktop optimized",
    showNodes:
        "Show nodes",

    //liveTracking
    liveTrackingEvents : toolsLiveTrackingEventsEnTexts,

    //helps texts on page
    helpBtn:
        "Info",
    helpTexts : toolsHelpEnTexts,

    //General
    copyBtn:
        "Copy",
    copiedImg:
        "Copied",
    example:
        "Example",

    //custom Circuits
    loadZip: "Load Zip-file",
    customCircuitsText : "Load custom circuit file collections",

    //Tool descriptions on bottom of page
    descrTexts : toolDescrEnTexts,
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\languages\en\alerts.en.js ***********************************
// *********************************************************************************************************************
alertsEnTexts = {
    canNotSimplify:
        "Can not simplify those elements",
    isNotParallel:
        "The chosen elements are not parallel",
    isNotSeries:
        "The chosen elements are not in series",
    chooseAtLeastTwoElements:
        "Choose at least two elements",
    notToggleable:
        "Complex elements can not be toggled here, see calculations",
	// already used in kirchhoff.en.js at line 43
	invalidVoltageLoop:
        "Invalid voltage loop",
	// already used in kirchhoff.en.js at line 41
	loopAlreadyExists:
        "Voltage loop already exists in equations",
    // already used in kirchhoff.en.js at line 51
	invalidJunction:
        "Invalid junction",
	// already used in kirchhoff.en.js at line 49
	junctionAlreadyExists:
        "Junction already exists in equations",
    // no usage found
	//errorInit:
    //    "Error while starting circuit<br>Please try to reload the page<br>",
    error:
        "Error<br>",
    mappingCircuitsError:
        "Error while mapping circuits<br>",
    tooManyJunctionNodes:
        "Selection contains more than one node",
    // no usage found
	// wrongAnswer:
    //     "Wrong answer",
	// no usage found
	// gameOver:
    //     "No lives left",
    invalidLoopOrder:
        "Invalid order of voltages",
    dependentEquation:
        "The equation is linearly dependent on an equation that has already been added",
    somethingIsWrong:
        "Something went wrong",
    notAllVoltLoopsFound:
        "You have not found all voltage loops yet",
    notAllEquationsFound:
        "Not enough equations are found to solve the circuit",
    invalidNumber:
        "Invalid number",
    negativeNumber:
        "The number must be greater than 0",
    noDirSelected:
        "No zip file selected",
    errorSettingUpOwnCircuits:
        "Error while setting up own circuits...",
    unknownDir:
        "Unknown directory, only use the following directores:<br>" +
        "resistor, capacitor, inductor, symbolic, mixed, kirchhoff, wheatstone<br>" +
        "Unkown directory: ",
    unknownFileType:
        "Unknown file type, only use the following file types:<br>" +
        "txt, json, svg<br>" +
        "Unkown file: ",
    invalidCircuitFile:
        "Invalid circuit file, something is wrong with the netlist (console for more info)<br>",
    errorInFile:
        "Error in file",
    // no usage found
	// noValidLink:
    //     "Please enter a valid link",
    // no usage found
	noValidLinkCheck:
        "The appended link does not seem to be a valid link",
    maybeConflictingNames:
        "The zip dir could not be read even though it was loaded. Maybe check if the name of zip dir is the same as the dir " +
        "inside the zip dir, otherwise try rezipping the directory.<br>Name of zip dir: ",
    speedModeTooSlow:
        "You were too slow!",
    canNotGeneralize:
        "Problems while generalizing the circuit...",
    pleaseEnterValidID:
        "Please enter a valid ID",
    pleaseEnterKey:
        "Please enter a key",
    keyIsNotCorrect:
        "The key is not correct",
    pageLoadingTimeOut:
        "Sorry something went wrong while loading the page (page time out)<br>(╯°□°）╯︵ ┻━┻",
    forbiddenDir:
        "The following directory is not allowed: "
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\en\cheatsheet.en.js *********************************
// *********************************************************************************************************************
cheatsheetEnTexts = {
    resistanceColHeading:
        "Resistance R",
    reactanceColHeading:
        "Reactance X",
    resistorRowHeading:
        "Resistor R",
	resistorHeading:
		"Resistor",
    capacitorRowHeading:
        "Capacitor C",
	capacitorHeading:
		"Capacitor",
    inductorRowHeading:
        "Inductor L",
	inductorHeading:
		"Inductor",
    subTableSeriesHeading:
        "Series",
    subTableParallelHeading:
        "Parallel",
    subTableHeading:
        "SUBSTITUTION FORMULAS",
	subResistorText:
		"<b>Parallel</b><br/>" +
		"To simplify parallel resistors, the inverse values of the resistors are added together. This gives the inverse value of the equivalent resistance.\n" + "<br/>" +
		"In parallel circuits, the current is divided and the voltage remains the same. \n" + "<br/>" +
		"<b>Series</b><br/>" +
		"To simplify resistors connected in series, the resistance values are added together. This gives the resistance value of the equivalent resistor.\n" + "<br/>" +
		"In series circuits, the current remains the same and the voltage is divided." + "<br/>",
	subCapacitorText:
		"<b>Parallel</b><br/>" +
		"To simplify parallel capacitors, the capacities are added together. This gives the capacitance of the equivalent capacitor.\n"+ "<br/>"+
		"<b>Series</b><br/>" +
		"To simplify capacitors connected in series, the inverse values of the capacities are added together. These give the inverse value of the capacitance of the equivalent capacitor.\n" + "<br/>",
	subInductorText:
		"<b>Parallel</b><br/>" +
		"To simplify parallel inductors, the inverse values of the inductance are added together. These result in the inverse value of the inductance of the equivalent inductor.\n"+ "<br/>" +
		"<b>Series</b><br/>" +
		"To simplify a series of connected inductors, their inductance values are added together. This gives the inductance of the equivalent inductor.\n" + "<br/>",
	resReaTableHeading:
        "COMPLEX IMPEDANCE",
	complexText:
		"<b>General</b><br/>" +
		"The complex resistance, \\(\\underline{Z}\\)" +
		" also known as electrical impedance, describes the changing resistance of frequency-influenced components such as coils or capacitors and occurs in alternating current circuits. " +
		"It consists of a real part \\(R\\) and an imaginary part \\(X\\)."+
		"\\[\\underline{Z} = R + j \\cdot X\\]"+
		"The real part is also referred to as effective resistance, and the imaginary part is also referred to as reactance. " +
		"Alternatively, the impedance can be specified in Euler form, where the magnitude of the impedance \\(|\\underline{Z}|\\) represents the apparent resistance and \\(φ\\) represents the phase shift angle."+
		"\\[\\underline{Z} = |\\underline{Z}| \\cdot e^jφ\\]"+
		"The apparent resistance can be calculated using the formula \\(|\\underline{Z}|= \\sqrt{R^2+X^2}\\), and the phase shift angle is determined using \\(φ = tan^{-1}(\\frac{X}{R})\\).<br/><br/>"+
		"<b>Resistor</b><br/>"+
		"Ohmic resistors only represent the effective resistance and do not include any reactive resistance. " +
		"\\[\\underline{Z_R} = R\\]"+
		"<b>Inductor</b><br/>"+
		"Inductors only have reactive resistance, which increases with higher inductance and frequency. " +
		"\\[\\underline{Z_L} = ω \\cdot L\\]"+
		"<b>Capasitor</b><br/>"+
		"Capacitors only have negative reactive resistance, which decreases as capacity and frequency increase. " +
		"\\[\\underline{Z_C} = -\\frac{1}{ω \\cdot C}\\]"+
		"<b>Series connection of resistor and inductor</b><br/>"+
		"If a resistor and an inductor are connected in series in an alternating current circuit, the impedance can be calculated by combining the effective resistance and reactance. " +
		"\\[\\underline{Z} = R + j \\cdot ω \\cdot L\\]"+
		"<b>Series connection of resistor and capasitor</b><br/>"+
		"If a resistor and a capacitor are connected in series in an alternating current circuit, the impedance can be calculated by combining the effective resistance and reactance. " +
		"\\[\\underline{Z} = R - j \\cdot \\frac{1}{ω \\cdot C}\\]"+
		"<b>Series connection of resistor, inductor and capasitor</b><br/>"+
		"If a resistor, an inductor, and a capacitor are connected in series in an alternating current circuit, the impedance can be calculated by combining the effective resistance and the combined reactive resistances. " +
		"\\[\\underline{Z} = R +j \\cdot (ω \\cdot L - \\frac{1}{ω \\cdot C})\\]",
	wheatstoneFormulaHeading:
        "WHEATSTONE BRIDGE",
	wheatstoneText:
		"<b>Balanced bridge</b>"+"<br/>"+
		"In order for the bridge to be balanced, the bridge voltage \\(V_M\\) must be zero. This case is given for the following ratio of resistances:" +
		"\\[\\frac{R_1}{R_2} = \\frac{R_3}{R_4}\\]" +
		"<b>Unbalanced bridge</b>"+"<br/>"+
		"If the ratio of a balanced bridge is not given, the bridge voltage \\(V_M\\) can be calculated as follows:" +
		"\\[V_M = V_q \\cdot (\\frac{R_2}{R_1 + R_2} - \\frac{R_4}{R_3 +R_4})\\]",
	explanationHeading:
		"Explanation",
	kirchhoffLawHeading:
		"KIRCHHOFF'S LAWS",
	kirchhoffLawLoopHeading:
		"Loop Law",
	kirchhoffLawNodeHeading:
		"Node Law",
	kirchhoffLawLoopText:
		"The sum of all voltages pointing in the loop direction, with all voltages pointing against the loop direction, is zero. " +
		"\\[\\sum_{k=1}^{n} I_k =0\\]",
	kirchhoffLawNodeText:
		"The current flowing into a node adds up to zero with the current flowing out."+
		"\\[\\sum_{k=1}^{n} V_k =0\\]",
}

// *********************************************************************************************************************
// ******************************* Bundle: src\scripts\languages\en\dataLegalAbout.en.js *******************************
// *********************************************************************************************************************
dataLegalAboutEnTexts = {
    dataPrivacyBackBtn:
        "Back to Homepage",
    dataPrivacyHeading:
        "Data Privacy",
    dataPrivacyText:
        "",
    legalNoticeHeading:
        "Legal Notice",
    aboutText:
        "This tool is hosted by Pforzheim University, Germany.<br>" +
        "The software is developed under the supervision of Prof.Dr. Stefan Kray and is funded by the Foundation for Innovation in University Teaching.<br>" +
        "The tool is intended to help students and pupils learn about electrical engineering topics.<br><br>" +
        "The project is open-source and can be viewed on GitHub at the following link: <a href='https://github.com/prof-sky/simplipfy'>Github-Repo</a><br><br>" +
        "<h3>Used Libraries</h3>" +
        "<ul>" +
        "<li><a href='https://github.com/prof-sky/lcapy/tree/lcapy-inskale'>Lcapy (adapted)</a> [LGPL-2.1 license]</li>" +
        "<li><a href='https://github.com/prof-sky/simplipfy/tree/main/Schemdraw'>SchemDraw (adapted)</a> [MIT license]</li>" +
        "<li><a href='https://github.com/pyodide/pyodide'>Pyodide</a> [MPL-2.0 license]</li>" +
        "<li><a href='https://github.com/codemirror/dev/'>CodeMirror</a> [MIT license]</li>" +
        "<li><a href='https://github.com/davidshimjs/qrcodejs'>QRCode.js</a> [MIT license]</li>" +
        "<li><a href='https://github.com/mebjas/html5-qrcode'>Html5-QRCode</a> [Apache-2.0 license]</li>" +
        "<li><a href='https://github.com/catdad/canvas-confetti'>Canvas Confetti</a> [ISC license]</li>" +
        "<li><a href='https://github.com/veltman/flubber'>Flubber</a> [MIT license]</li>" +
        "</ul>"
}

// *********************************************************************************************************************
// ***************************** Bundle: src\scripts\languages\en\extraLiveQuestions.en.js *****************************
// *********************************************************************************************************************
extraLiveQuestionsEn = {
    q1: {
        q: "What is the meaning of life?",
        a: [["42", 1], ["1", 0], ["2", 0], ["3", 0]],
    },
    q2: {
        q: "What is 2 * 2?",
        a: [["4", 1], ["1", 0], ["2", 0], ["3", 0]],
    },

    sets: ["q1", "q2"]
}


// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\languages\en\kirchhoff.en.js *********************************
// *********************************************************************************************************************
kirchhoffEnTexts = {
    VInfoGifHeading:
        "Explanation Mesh Analysis",
    VInfoGifText:
        "Click on the labels of the voltage arrows to select a mesh. " +
        "The direction of the mesh is determined by the order of the selected elements. " +
        "When you are finished, click on 'check' to check the mesh. " +
        "If you have found all voltage meshes, click on 'Nodal Analysis' to begin the Nodal Analysis. " +
        "(If you have found enough voltage meshes, you don't need to find any junction equations)",
    IInfoGifHeading:
        "Explanation Nodal Analysis",
    IInfoGifText:
        "Click on the labels of the current arrows to select a junction. " +
        "When you are finished, click on 'check' to check the junction. " +
        "Then select the correct equation. " +
	    "If there are no more junctions, click on the labels of two equivalent currents to obtain the remaining equations. " +
        "When you are finished, click on 'Finish' to check if you have found enough equations.",
    voltageHeading:
        "Mesh Analysis: <br> Choose all elements of a mesh in the correct order",
    currentHeading:
        "Nodal Analysis: <br> Choose all elements of a node",
    missingEquations:
        "All found equations:",
    chooseCorrectEquation:
        "Choose the correct equation",
    gameOverHeading:
        "You have no lives left!",
    gameOverText:
        "You have already used your extra life, try again",
    extraLiveText:
        "Oh no, try again or solve the task correctly to get an extra life",
    givenValues:
        "Given values",
    foundAllVoltageLoops:
        "All voltage meshes found",
    foundEnoughVoltLoops:
        "Enough equations found to solve the circuit without current equations",
    finishBtn:
        "Finish",
    junctionBtn:
        "Nodal Analysis",
    loopAlreadyExists:
        "Mesh already exists",
    invalidVoltageLoop:
        "Invalid mesh",
    finishedVoltages:
        "Mesh analysis finished",
    wrongCurrentEq:
        "Wrong current equation",
    junctionAlreadyExists:
        "Node already exists",
    invalidJunction:
        "Invalid Node",
    equationsHeading:
        "Found equations",
    equationsURIHeading:
        "\\(V\\) replaced with \\(RI\\)",
    nextElementsVoltLawHeading:
        "Next elements for mesh",
    nextElementsCurrentHeading:
        "Next elements for current equation"
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\languages\en\landing.en.js **********************************
// *********************************************************************************************************************
landingEnTexts = {
    startBtn:
        "START",
    landingPageGreeting:
        "a free browser tool for learning<br>" +
        "how to simplify electrical circuits",
    keyFeature1heading:
        "Understanding",
    keyFeature1:
        "Get an intuitive understanding for how electrical circuits are simplified",
    keyFeature2heading:
        "Browser based",
    keyFeature2:
        "No need for an additional app on your phone, this tool works completely " +
        "inside your browser",
    keyFeature3heading:
        "Variety",
    keyFeature3:
        "You can not only simplify circuits, but also learn about Kirchhoff's laws and Wheatstone",
    landingPageExplanation1:
        "simplipfy is optimized for use on smartphones and tablets, but can also be used on desktop. " +
        "In addition to predefined circuits, you can also create and upload your own circuits.",
    modalOk:
        "Set page",
    modalAbort:
        "Cancel",
    modalRemindMeLater:
        "Ask me again",
    modalTitle:
        "Change Landing Page",
    modalBody:
        "Do you want to change your starting page to learning? You can always change the page simplipfy.org shows you first in the settings."
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\en\loadingPage.en.js ********************************
// *********************************************************************************************************************
loadingPageEnTexts = {
    label: "Loading content, please be patient..."
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\en\navigation.en.js *********************************
// *********************************************************************************************************************
// Texts are displayed with uppercase letters except dataprivacy and legal
navigationEnTexts = {
    "home": "Home",
    "simplifier": "Learning",
    "cheatsheet": "Cheatsheet",
    "upload": "Custom Circuits",
    "tools": "Tools",
    "news": "News",
    "about": "about",
    "darkmode": "Darkmode",
    "gamemode": "gamemode",
    "dataprivacy": "Data Privacy",
    "legal": "Legal",
    "settings": "Settings",
}

// *********************************************************************************************************************
// ************************************ Bundle: src\scripts\languages\en\news.en.js ************************************
// *********************************************************************************************************************
newsEnTexts = {
    newsHeading: "News",
    newsList: [
        {
            date: "2025-07-23",
            text:
                "• QR Track Viewer added\n" +
                "• QR Scanner added\n" +
                "• Wheatstone tasks created\n",
        },
        {
            date: "2025-05-16",
            text:
                "• Live netlist drawing added\n" +
                "• Load own circuits added\n" +
                "• QR code generator added\n" +
                "• News page created\n" +
                "• Tool page created\n",
        },
    ],
}

// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\languages\en\selector.en.js **********************************
// *********************************************************************************************************************
selectorEnTexts = {
    selectorWaitingNote:
        "Loading circuits...",
    selectorHeadings:
        {
            [window.definitions.selectorIDs.quickstart] : "TUTORIAL",
            [window.definitions.selectorIDs.resistor] :  "RESISTORS",
            [window.definitions.selectorIDs.capacitor] : "CAPACITORS",
            [window.definitions.selectorIDs.inductor] : "INDUCTORS",
            [window.definitions.selectorIDs.mixed] : "MIXED CIRCUITS",
            [window.definitions.selectorIDs.symbolic] : "SYMBOLIC CALCULATION",
            [window.definitions.selectorIDs.kirchhoff] : "KIRCHHOFF",
            [window.definitions.selectorIDs.wheatstone] : "WHEATSTONE",
            [window.definitions.selectorIDs.magnetic] : "MAGNETIC",
        },
    overviewModalBtn:
        "Overview",
    messages:
        [
            "Loading circuits",
            "Loading resistors",
            "Loading capacitors",
            "Loading inductors",
            "I know that there were some resistors here...",
            "Looking for a calculator",
            "A resistor walks into a bar...",
        ],
    overviewDropdown:
        "OVERVIEW",
}

// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\languages\en\settings.en.js **********************************
// *********************************************************************************************************************
settingsEnTexts = {
    resetCountersText:
        "<b>Reset circuits</b><br>Resets the counters of all circuits made.",
    resetTrackIDsText:
        "<b>Reset Tracking IDs</b><br>Resets the IDs saved for QR-Code tracking, displayed when the input field is clicked.",
    resetBtn:
        "Reset",
    resetMessage:
        "Reset!",
    speedModeSettingsTitle:
        "Speedmode",
    simplifierBaseTimeLabel:
        "Base time for elementwise simplification",
    simplifierAddTimeLabel:
        "Additional time per element",
    kirchhoffBaseTimeLabel:
        "Base time for Kirchhoff's laws",
    kirchhoffAddTimeLabel:
        "Additional time per element",
    setLandingHeading:
        "Set Landing Page",
    setLandingTitle:
        "Here you can set the page that is shown when you visit or reload simplipfy.org.",
    landingPage:
        "Landing Page - Page with information about simplipfy.org you have seen this on your first visit",
    selectPage:
        "Learning Page - Page where you choose your circuits to solve.",
    toolsPage:
        "Tools Page - Page with handy tools for teachers and professors."
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\en\simplifier.en.js *********************************
// *********************************************************************************************************************
simplifierEnTexts = {
    closeBtn:
        "Close",
    infoGifHeading:
        "How to use",
    infoGifText:
        "Click the elements you want to simplify and check your selection " +
        "with the 'check' button. " +
        "If the elements can be simplified, you will see the next step and can " +
        "choose the next elements there. " +
        "Use the switch to toggle between a generalized " +
        "and the original representation. The representations show the " +
        "same circuit, but the generalized view can help to recognize " +
        "series and parallel elements.",
    nextElementsHeading:
        "Chosen elements",
    showCalculationBtn:
        "Calculation",
    hideCalculationBtn:
        "Hide",
    showVoltageBtn:
        "Voltage/Current",
    hideVoltageBtn:
        "Hide",
    firstVCStepBtn:
        "Total current",
    solutionsBtn:
        "Solutions",
    msgVoltAndCurrentAvailable:
        "You can now go back and check how to calculate the voltages and currents",
    msgShowVoltage:
        "See if you can calculate the voltages and currents yourself, assuming that",
    msgCongratsFinishedCircuit:
        "Well done, you finished the circuit!",
    relationTextParallel:
        "The elements are in parallel",
    relationTextSeries:
        "The elements are in series",
    relationTextNoRelation:
        "No relation between those elements",
    voltageSymbol:
        "V",
    totalSuffix:
        "tot",
    effectiveSuffix:
        "eff",
    theElements:
        "The elements",
    areSimplifiedTo:
        "are simplified to",
    calculationHeading:
        "Calculation",
    complexImpedanceHeading:
        "Complex Impedance for",
    currentCalcHeading:
        "Calculate current for",
    currentStaysTheSame:
        "The current stays the same",
    voltageSplits:
        "The voltage splits up",
    voltageStaysTheSame:
        "The voltage stays the same",
    currentSplits:
        "The current splits up",
    backBtn:
        "back",
    onlyImaginaryPart:
        "Only imaginary part, back to ",
    nextCircuit:
        "Next circuit",
    StepwiseHeading:
        "Simplify the circuit by choosing at least two elements in series or parallel",
    missingExplanation:
        "It seems like we don't have an explanation for this step yet, sorry! 😥",
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\languages\en\upload.en.js ***********************************
// *********************************************************************************************************************
uploadEnTexts = {
    //ToDo remove or move to tools
    uploadHelpBtn:
        "Help",
    uploadBtn:
        "Load circuits",
    uploadModalTitle:
        "Use custom circuits",
    uploadModalText:
        "Upload a zip file with your circuits (nothing gets uploaded, all your file stay on your " +
        "local machine). The zip file must have the following structure:<br><br>" +
        "<p style='text-align: left; width: fit-content; margin-left: auto; margin-right: auto'>" +
        "MyCircuits.zip<br>" +
        "-- MyCircuits<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- resistor<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file2.txt<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- capacitor<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- inductor<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- symbolic<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- mixed<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- kirchhoff<br>" +
        "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
        "<br></p>" +
        "Download <a href='./Circuits_example.zip' download='Circuits_example.zip'>Circuits_example.zip</a> with an example of how the zip file should look like.<br>" +
        "You do not have to use all folders, but you can not use any others than the following:<br>" +
        "resistor, capacitor, inductor, symbolic, mixed, kirchhoff<br>",
    downloadInfoMsg:
        "A link was attached, should the circuits be downloaded from this link?<br><b>Only click yes if you were expecting this link!</b><br>",
    no:
        "No",
    yes:
        "Yes",
    uploadNote:
        "Select the zip folder you just downloaded"
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\en\wheatstone.en.js *********************************
// *********************************************************************************************************************
wheatstoneEnTexts = {
    infoGifHeading:
        "How to use the Wheatstone Bridge",
    infoGifText:
        "Use the given values and the formula for the calculation of the Wheatstone bridge to calculate the missing value",
    inputPopupTitle:
        "Enter a value",
    explanationTitle:
        "Wheatstone Calculation",
    alertInvalidSolution:
        "The solution is not correct",
    canNotSetElement:
        "This element can not be set",
    bridgeVoltage0:
        "The voltage Vm is 0V,<br> the resistance ratios must be equal",
    rearrangeFor:
        "Rearrange for",
    wheatstoneHeading:
        "Enter all missing values",
}

// *********************************************************************************************************************
// ************************************ Bundle: src\scripts\languages\en\lang.en.js ************************************
// *********************************************************************************************************************
// Remember to add the .js files in index.html if new files are added
window.english = {
    landingPage: landingEnTexts,
    selector: selectorEnTexts,
    alerts: alertsEnTexts,
    simplifier: simplifierEnTexts,
    kirchhoff: kirchhoffEnTexts,
    cheatSheetPage: cheatsheetEnTexts,
    dataLegal: dataLegalAboutEnTexts,
    extraLiveQuestions: extraLiveQuestionsEn,
    navigation: navigationEnTexts,
    wheatstone: wheatstoneEnTexts,
    uploadPage: uploadEnTexts,
    newsPage: newsEnTexts,
    toolsPage: toolsEnTexts,
    settingsPage: settingsEnTexts,
    loadingPage: loadingPageEnTexts,
}

/**
* @ignore
* @typedef {typeof english} EnglishLang
* */


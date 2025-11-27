// *********************************************************************************************************************
// ****************************** Bundle: src\scripts\languages\de\tools\toolsDescr.de.js ******************************
// *********************************************************************************************************************
toolDescrDeTexts = {
    qrGenHead:
        "QR-Code Generator",
    qrGenText:
        "Nutze den QR-Code-Generator, um aus einer Netzliste einen QR-Code zu erstellen. Dieser erzeugt einen spezifischen Link zu der Schaltung.",
    qrScanHead:
        "QR-Code Scanner",
    qrScanText:
        "Scanne den QR-Code mit dem QR-Code Scanner oder einem Smartphone. Der Nutzer wird automatisch zur passenden Seite geleitet.",
    trackViewerHead:
        "QR-Code live tracking",
    trackViewerText:
        "Perfekt für die Nutzung im Unterricht als Lehrer: Beobachte den Fortschritt der Nutzer für die geteilte Schaltung.",
    liveDrawHead:
        "Eigene Netzliste",
    liveDrawText:
        "Erhalte ein live gezeichnetes Bild, deiner selbst geschriebenen Netzliste",
    svgGenHead:
        "SVG Generator",
    svgGenText:
        "Generiere SVG-Dateien für eigene Schaltkreissammlungen, um die Ladezeit zu verkürzen",
    customCircuitsHead:
        "Eigene Schaltkreissammlung",
    customCircuitsText:
        "Laden Sie eine Schaltkreissammlung (ZIP-Datei) mit Ihren eigenen Schaltkreisen hoch. Weitere Informationen" +
        ` finden Sie unter „Info“ auf der Registerkarte „Eigene Schaltkreissammlung"`

}

// *********************************************************************************************************************
// ******************************* Bundle: src\scripts\languages\de\tools\toolsHelp.de.js ******************************
// *********************************************************************************************************************
toolsHelpDeTexts = {
    qrCodeGen:
        "Wenn du eine bestimmte Schaltung teilen m&oumlchtest, dann kannst du die Datei hier zu einem QR-Code umwandeln. " +
        "Dieser QR-Code leitet den Nutzer direkt zur Schaltung weiter.\n<b>Zeige diesen QR Code auf einem weißen Hintergrund an, um die besten Ergebnisse zu bekommen.</b>",
    qrCodeScan:
        "Nutze diesen QR-Scanner um dir die Ladezeit der Seite zu sparen, wenn eine Schaltung per QR Code geteilt wird. Du kannst auch einen QR-Code mit deinem Smartphone scannen, um direkt zur Schaltung zu gelangen, dann muss jedoch die Seite neu geladen werden.",
    trackViewer:
        "Nach Eingeben der TrackingId mit Schlüssel (mit - getrennt) kannst du verfolgen was die Nutzer mit der Schaltung machen. Gehe mit der Maus über ein Symbol um zu sehen, was der Nutzer gemacht hat.",
    svgGen:
        "<b>Wichtiger Hinweis:</b> Der zip Ordner muss die weiteren Ordner enthalten wie resistor, capacitor, ... Siehe auch das Circuits_example.zip in den eigenen Schaltungen als Beispiel",
    netlistComments:
        "# --generalize:<br>" +
        "Erstellt eine allgemeine Form des Schaltkreises aus der Netzliste<br><br>" +
        "# --optimize-mobile:<br>" +
        "Dreht den Schaltkreis vertikal, wenn er breiter als hoch ist, um ihn auf Smartphones lesbarer zu machen<br><br>" +
        "# --optimize-desktop:<br>" +
        "Dreht den Schaltkreis horizontal, wenn er h&oumlher als breit ist, um ihn auf Desktops lesbarer zu machen<br><br>" +
        "Nur eine der Optimierungsoptionen kann gleichzeitig verwendet werden, generalize muss aktiv sein, damit dies funktioniert." +
        "<br><br>" +
        "# --shownodes-true:<br>" +
        "Zeigt die Knotennummern des Schaltkreises an<br><br>",
    customCircuits:
        "L&aumldt eine ZIP-Datei mit eigenen Schaltkreisen von Ihrem Computer (kein Server upload)." +
        "Die ZIP-Datei ben&oumltigt die folgende Ordner-Strucktur:<br><br>" +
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
        "Download <a href='./Circuits_example.zip' download='Circuits_example.zip'>Circuits_example.zip</a> f&uumlr ein Beispiel ZIP-Datei.<br>" +
        "Sie m&uumlssen nicht alle Ordner verwenden, m&uumlssen sich aber auf die folgenden Ordner beschr&aumlnken:<br>" +
        "resistor, capacitor, inductor, symbolic, mixed, kirchhoff<br>",
}

// *********************************************************************************************************************
// ************************ Bundle: src\scripts\languages\de\tools\toolsLiveTrackingEvents.de.js ***********************
// *********************************************************************************************************************
toolsLiveTrackingEventsDeTexts = {
    circuitScanned:
        "Schaltkreis gescannt",
    circuitFinsihed:
        "Fertig",
    circuitAborted:
        "Abgebrochen",
    circuitReset:
        "Reset",
    circuitClosing:
        "Schaltung verlassen",
    circuitErrCanNotSimpl:
        "Kann nicht vereinfacht werden",
    circuitViewVcExplanation:
        "Spannung und Strom angezeigt",
    circuitViewZExplanation:
        "Impedanzberechnung angezeigt",
    circuitViewTotalExplanation:
        "Gesamtberechnung angezeigt",
    circuitViewSolutions:
        "Lösungen angezeigt",
    generalizeOn:
        "Generalisieren an",
    generalizeOff:
        "Generalisieren aus",
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\de\tools\tools.de.js ********************************
// *********************************************************************************************************************
toolsDeTexts = {
    example:
        "Beispiel",
    genQrAccHeading:
        "QR-Code Generator",
    scanQRCodeAccHeading:
        "QR-Code Scanner",
    liveDrawingAccHeading:
        "Eigene Netzliste",
    trackAccHeading:
        "QR-Code live tracking",
    svgGeneratorAccHeading:
        "SVG-Generator",
    startTyping:
        "Leg los ...",
    generateQrCode:
        "QR-Code generieren",
    helpBtn:
        "Info",
    copyBtn:
        "Kopieren",
    copiedImg:
        "Kopiert",
    errorStartingCamera:
        "Fehler beim Starten der Kamera.",
    invalidQRCode:
        "Fehler im QR-Code",
    scanQrCodeBtn:
        "QR-Code scannen",
    tryScanAgain:
        "Der Scan ist fehlgeschlagen. Versuche es erneut.",
    svgGeneratorText:
        "Lade eine .zip-Datei hoch und erhalte die SVGs von jedem Schaltkreis darin",
    generateSvgsBtn:
        "SVGs generieren",
    downloadSvgsBtn:
        "SVGs herunterladen",
    QRloadingNote:
        "Du hast einen QR-Code gescannt. Lade Umgebung, bitte warten...",
    selOrNetNull:
        "Selector oder Netzliste ist null, etwas passt mit dem QR Code nicht. Bitte versuche es erneut.",
    generalize:
        "Generalisieren",
    optimizeMobile:
        "Mobil optimiert",
    optimizeDesktop:
        "Desktop optimiert",
    showNodes:
        "Knoten anzeigen",
    dontShareKey:
        "Teile den Schlüssel nicht mit anderen",
    qrSimplifierOption:
        "Elementweise",
    qrKirchhoffOption:
        "Kirchhoff",

    descrTexts : toolDescrDeTexts,
    liveTrackingEvents : toolsLiveTrackingEventsDeTexts,
    helpTexts : toolsHelpDeTexts,
    customCircuitsAccHeading:
        "Eigene Schaltkreissammlung",
    customCircuitsText : "Eigene Schaltkreissammlung laden",
    loadZip: "Zip-Datei laden",
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\languages\de\alerts.de.js ***********************************
// *********************************************************************************************************************
alertsDeTexts = {
    canNotSimplify:
        "Diese Elemente k&oumlnnen nicht vereinfacht werden",
    isNotParallel:
        "Diese Elemente sind nicht parallel",
    isNotSeries:
        "Diese Elemente sind nicht in Reihe",
    chooseAtLeastTwoElements:
        "W&aumlhle mindestens zwei Elemente",
    notToggleable:
        "Komplexe Elemente k&oumlnnen hier nicht dargestellt werden, siehe Rechnungen",
    invalidVoltageLoop:
        "Ung&uumlltige Spannungsmasche",
    loopAlreadyExists:
        "Spannungsmasche existiert bereits in Gleichungen",
    invalidJunction:
        "Ung&uumlltiger Stromknoten",
    junctionAlreadyExists:
        "Stromknoten existiert bereits in Gleichungen",
    tooManyJunctionNodes:
        "Auswahl enth&aumllt mehr als einen Knoten",
    errorInit:
        "Fehler beim Initialisieren der Schaltung<br>Bitte lade die Seite neu<br>",
    error:
        "Fehler<br>",
    mappingCircuitsError:
        "Fehler beim Mappen der Schaltungen<br>",
    wrongAnswer:
        "Falsche Antwort",
    gameOver:
        "Keine Leben mehr",
    invalidLoopOrder:
        "Ung&uumlltige Reihenfolge der Spannungen",
    dependentEquation:
        "Die Gleich ist linear abh&aumlngig zu einer bereits hinzugefügten Gleichung",
    somethingIsWrong:
        "Etwas lief falsch",
    notAllVoltLoopsFound:
        "Du hast noch nicht alle Spannungsmaschen gefunden",
    notAllEquationsFound:
        "Es fehlen noch Gleichungen um die Schaltung zu l&oumlsen",
    invalidNumber:
        "Ung&uumltige Zahl",
    negativeNumber:
        "Die Zahl muss gr&oumlsser als 0 sein",
    noDirSelected:
        "Keine Zip-Datei gewählt",
    errorSettingUpOwnCircuits:
        "Fehler beim Einrichten eigener Schaltungen...",
    unknownDir:
        "Unbekannter Ordner, benutze nur die folgenden Ordner:<br>" +
        "resistor, capacitor, inductor, symbolic, mixed, kirchhoff, wheatstone<br>" +
        "Unbekannter Ordner: ",
    unknownFileType:
        "Unbekannter Dateityp, benutze nur die folgenden Dateitypen:<br>" +
        "txt, json, svg<br>" +
        "Unbekannte Datei: ",
    invalidCircuitFile:
        "Ung&uumlltige Schaltungsdatei, etwas stimmt nicht mit der Netzliste (siehe Konsole)<br>",
    errorInFile:
        "Fehler in der Datei",
    noValidLink:
        "Bitte gib einen gültigen Link ein",
    noValidLinkCheck:
        "Der angehängte Link scheint kein korrekter Link zu sein",
    maybeConflictingNames:
        "Der zip-Ordner konnte nicht gelesen werden obwohl er geladen wurde. Prüfe einmal ob der Name des gezippten Ordners der selbe ist wie der Name des Ordners innerhalb des zip-Ordners. "+
        "Ansonsten probiere den Ordner neu zu zippen und versuche es noch einmal<br>Name des gezippten Ordners: ",
    speedModeTooSlow:
        "Du warst zu langsam!",
    canNotGeneralize:
        "Beim Generalisieren des Kreises treten Probleme auf...",
    pleaseEnterValidID:
        "Bitte gib eine gültige ID ein",
    pleaseEnterKey:
        "Bitte gib einen key ein",
    keyIsNotCorrect:
        "Der eingegebene key ist nicht korrekt",
    forbiddenDir:
        "Das folgende Verzeichnis ist nicht erlaubt: "
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\de\cheatsheet.de.js *********************************
// *********************************************************************************************************************
cheatsheetDeTexts = {
    resistanceColHeading:
        "Widerstand R",
    reactanceColHeading:
        "Blindwiderstand X",
    resistorRowHeading:
        "Widerstand R",
	resistorHeading:
		"Widerstand",
    capacitorRowHeading:
        "Kondensator C",
	capacitorHeading:
		"Kondensator",
    inductorRowHeading:
        "Spule L",
	inductorHeading:
		"Spule",
    subTableSeriesHeading:
        "Serie",
    subTableParallelHeading:
        "Parallel",
    subTableHeading:
        "ZUSAMMENFASSUNGS-FORMELN",
	subResistorText:
		"<b>Parallel\n</b><br/>" +
		"Für die Vereinfachung von parallel liegenden Widerständen, werden die Kehrwerte der Widerstände miteinander addiert. Diese ergeben den Kehrwert des Ersatzwiderstandes.\n" +  "<br/>" +
		"In Parallelschaltungen teilt sich der Strom auf und die Spannung bleibt gleich.\n" +  "<br/>" +
		"<b>In Reihe</b>\n<br/>" +
		"Für die Vereinfachung von in Reihe liegenden Widerständen, werden die Widerstandswerte miteinander addiert. Diese ergeben den Widerstandswert des Ersatzwiderstand.\n" +  "<br/>" +
		"In Reihenschalungen bleibt der Strom gleich und die Spannung teilt sich auf.\n" +  "<br/>",
	subCapacitorText:
		"<b>Parallel</b>\n<br/>" +
		"Für die Vereinfachung von parallel liegenden Kondensatoren, werden die Kapazitäten miteinander addiert. Diese ergeben die Kapazität des Ersatzkondensator.\n"+ "<br/>" +
		"<b>In Reihe</b>\n<br/>" +
		"Für die Vereinfachung von in Reihe liegenden Kondensatoren, werden die Kehrwerte der Kapazitäten miteinander addiert. Diese ergeben den Kehrwert der Kapazität des Ersatzkondensator.\n" + "<br/>",
	subInductorText:
		"<b>Parallel</b>\n<br/>" +
		"Für die Vereinfachung von parallel liegenden Spulen, werden die Kehrwerte der Induktivität miteinander addiert. Diese ergeben den Kehrwert der Induktivität der Ersatzspule.\n"+  "<br/>" +
		"<b>In Reihe</b>\n<br/>" +
		"Für die Vereinfachung von in Reihe liegenden Spulen, werden die Induktivitätswerte miteinander addiert. Diese ergeben die Induktivität der Ersatzspule.\n" +  "<br/>",
	resReaTableHeading:
        "KOMPLEXER WIDERSTAND",
	complexText:
		"<b>Allgemein</b><br/>"+
		"Der komplexe Widerstand"+ " \\(\\underline{Z}\\)"+
		", auch elektrische Impedanz genannt, beschreibt den sich wechselnden Widerstand von frequenzbeeinflussten Bauteilen, wie Spulen oder Kondensatoren und tritt in Wechselstromkreisen auf. " +
		"Er setzt sich aus einem Realteil \\(R\\) und Imaginärteil \\(X\\) zusammen."+
		"\\[\\underline{Z} = R + j \\cdot X\\]"+
		"Der Realteil wird auch als Wirkwiderstand bezeichnet und der Imaginärteil wird auch mit Blindwiderstand oder Reaktanz bezeichnet. " +
		"Alternativ kann die Impedanz in Eulerform angegeben werden, in dem der Betrag der Impedanz \\(|\\underline{Z}|\\) für den Scheinwiderstand steht und \\(φ\\) für den Phasenverschiebungswinkel."+
		"\\[\\underline{Z} = |\\underline{Z}| \\cdot e^jφ\\]"+
		"Der Scheinwiederstand ist mit der Formel \\(|\\underline{Z}|= \\sqrt{R^2+X^2}\\) berechenbar und der Phasenverschiebungswinkel wird mit \\(φ = tan^{-1}(\\frac{X}{R})\\) bestimmt.<br/><br/>"+
		"<b>Widerstand</b><br/>"+
		"Die ohmschen Widerstände bilden nur den Wirkwiderstand ab und enthalten keinen Blindwiderstand. \\[\\underline{Z_R} = R\\]"+
		"<b>Spule</b><br/>"+
		"Spulen besitzen lediglich einen Blindwiderstand, der mit höherer Induktivität und Frequenz steigt. \\[\\underline{Z_L} = ω \\cdot L\\]"+
		"<b>Kondensator</b><br/>"+
		"Bei Kondensatoren ist nur ein negativer Blindwiderstand vorhanden, welcher mit steigender Kapazität und Frequenz geringer wird. \\[\\underline{Z_C} = -\\frac{1}{ω \\cdot C}\\]"+
		"<b>Reihenschaltung von Widerstand und Spule</b><br/>"+
		"Wird in einem Wechselstromkreis ein Widerstand und eine Spule in Reihe geschaltet, so lässt sich die Impedanz durch die Kombination von Wirk- und Blindwiderstand berechnen. \\[\\underline{Z} = R + j \\cdot ω \\cdot L\\]"+
		"<b>Reihenschaltung von Widerstand und Kondensator</b><br/>"+
		"Wird in einem Wechselstromkreis ein Widerstand und ein Kondensator in Reihe geschaltet, so lässt sich die Impedanz durch die Kombination von Wirk- und Blindwiderstand berechnen. \\[\\underline{Z} = R - j \\cdot \\frac{1}{ω \\cdot C}\\]"+
		"<b>Reihenschaltung von Widerstand, Spule und Kondensator</b><br/>"+
		"Wird in einem Wechselstromkreis ein Widerstand, eine Spule und ein Kondensator in Reihe geschaltet, so lässt sich die Impedanz durch die Kombination von Wirkwiderstand und die zusammengefassten Blindwiderstände berechnen. \\[\\underline{Z} = R +j \\cdot (ω \\cdot L - \\frac{1}{ω \\cdot C})\\]",
    wheatstoneFormulaHeading:
        "WHEATSTONE-BRÜCKE",
	wheatstoneText:
		"<b>Ausgeglichene Brücke</b><br>"+
		`Damit die Brücke ausgeglichen ist, muss die Brückenspannung \\(U_M\\) gleich null sein. Dieser Fall ist für das folgende Verhältnis der Widerstände gegeben:` +
		"\\[\\frac{R_1}{R_2} = \\frac{R_3}{R_4}\\]" +
		"<b>Unausgeglichene Brücke</b><br/>"+
		`Ist das Verhältnis einer ausgeglichenen Brücke nicht gegeben, so lässt sich die Brückenspannung \\(U_M\\) wie folgt berechnen:` +
		`\\[U_M = U_q \\cdot (\\frac{R_2}{R_1 + R_2} - \\frac{R_4}{R_3 +R_4})\\]`,
	explanationHeading:
		"Erklärung",
	kirchhoffLawHeading:
		"KIRCHHOFFSCHE GESETZE",
	kirchhoffLawLoopHeading:
		"Maschenregel",
	kirchhoffLawNodeHeading:
		"Knotenregel",
	kirchhoffLawLoopText:
		"Die Summe aller in Maschenrichtung zeigenden Spannungen und aller gegen die Maschenrichtung zeigenden Spannungen ist null. " +
		"\\[\\sum_{k=1}^{n} I_k =0\\]",
	kirchhoffLawNodeText:
		"Der in einen Knoten fließende Strom ergibt mit dem herausfließenden Strom in Summe null."+
		"\\[\\sum_{k=1}^{n} U_k =0\\]",
}

// *********************************************************************************************************************
// ******************************* Bundle: src\scripts\languages\de\dataLegalAbout.de.js *******************************
// *********************************************************************************************************************
dataLegalAboutDeTexts = {
    dataPrivacyBackBtn:
        "Zur&uumlck zur Homepage",
    dataPrivacyHeading:
        "Datenschutz",
    dataPrivacyText:
        "",
    legalNoticeHeading:
        "Impressum",
    aboutText:
        "simplipfy wird von der Hochschule Pforzheim betrieben.<br>" +
        "Die Software wird unter der Leitung von Prof.Dr. Stefan Kray entwickelt " +
        "und von der Stiftung Innovation in der Hochschullehre gef&oumlrdert.<br>" +
        "Das Tool soll Studierenden und Schülern beim Erlernen von " +
        "Elektrotechnik-Themen helfen.<br><br>" +
        "Das Projekt ist open-source und kann unter folgendem Link auf " +
        "GitHub eingesehen werden: <a href='https://github.com/prof-sky/simplipfy'>" +
        "Github-Repo</a><br><br>" +
        "<h3>Benutzte Bibliotheken</h3>" +
        "<ul>" +
        "<li><a href='https://github.com/prof-sky/lcapy/tree/lcapy-inskale'>Lcapy (adaptiert)</a> [LGPL-2.1 license]</li>" +
        "<li><a href='https://github.com/prof-sky/simplipfy/tree/main/Schemdraw'>SchemDraw (adaptiert)</a> [MIT license]</li>" +
        "<li><a href='https://github.com/pyodide/pyodide'>Pyodide</a> [MPL-2.0 license]</li>" +
        "<li><a href='https://github.com/codemirror/dev/'>CodeMirror</a> [MIT license]</li>" +
        "<li><a href='https://github.com/davidshimjs/qrcodejs'>QRCode.js</a> [MIT license]</li>" +
        "<li><a href='https://github.com/mebjas/html5-qrcode'>Html5-QRCode</a> [Apache-2.0 license]</li>" +
        "<li><a href='https://github.com/catdad/canvas-confetti'>Canvas Confetti</a> [ISC license]</li>" +
        "<li><a href='https://github.com/veltman/flubber'>Flubber</a> [MIT license]</li>" +
        "</ul>"
}

// *********************************************************************************************************************
// ***************************** Bundle: src\scripts\languages\de\extraLiveQuestions.de.js *****************************
// *********************************************************************************************************************
extraLiveQuestionsDe = {
    q1: {
        q: "Wie vereinfacht man zwei Widerstände in Reihe?",
        a: [["Rges = R1 + R2", 1], ["Rges = R2 - R1", 0], ["1/Rges = 1/(R1+R2)", 0], ["Rges = R1/R2", 0]],
    },
    q2: {
        q: "Was ist 2 * 2?",
        a: [["4", 1], ["1", 0], ["2", 0], ["3", 0]],
    },

    sets: ["q1", "q2"]
}


// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\languages\de\kirchhoff.de.js *********************************
// *********************************************************************************************************************
kirchhoffDeTexts = {
    VInfoGifHeading:
        "Anleitung Maschenanalyse",
    VInfoGifText:
        "Klicke auf die Bezeichnung der Spannungspfeile um eine Spannungsmasche auszuw&aumlhlen. " +
        "Die Richtung der Masche wird über die Reihenfolge der Auswahl der Elemente festgelegt. " +
        "Wenn du fertig bist, klicke auf 'check' um die Masche zu pr&uumlfen. " +
        "Wenn du alle Spannungsmaschen gefunden hast, klicke auf 'Knotenanalyse' um die Knotenanalyse zu beginnen. " +
        "(Wenn du genug Spannungsmaschen gefunden hast, musst du keine Knotengleichungen mehr aufstellen)",
    IInfoGifHeading:
        "Anleitung Knotenanalyse",
    IInfoGifText:
        "Klicke auf die Bezeichnung der Strompfeile um einen Knoten auszuw&aumlhlen. " +
        "Wenn du fertig bist, klicke auf 'check' um den Knoten zu pr&uumlfen. " +
        "W&aumlhle dann die richtige Gleichung aus. " +
	    "Wenn du alle Knoten gefunden hast, klicke auf die Bezeichnung der Strompfeile identischer Ströme um die restlichen Stromgleichungen zu finden. " +
        "Wenn du fertig bist, klicke auf 'Fertig' um zu pr&uumlfen ob du genug Gleichungen gefunden hast. ",
    voltageHeading:
        "Maschenanalyse <br> W&aumlhle alle Elemente einer Masche in der richtigen Reihenfolge aus",
    currentHeading:
        "Knotenanalyse <br> W&aumlhle alle Elemente eines Knoten aus",
    missingEquations:
        "Alle gefundenen Gleichungen:",
    chooseCorrectEquation:
        "W&aumlhle die richtige Gleichung",
    gameOverHeading:
        "Du hast keine Leben mehr!",
    gameOverText:
        "Du hast dein Extra-Leben bereits verbraucht, probiere es noch einmal",
    extraLiveText:
        "Oh nein, probiere es noch einmal oder l&oumlse die Aufgabe richtig um ein Leben zu erhalten",
    givenValues:
        "Gegebene Werte",
    foundAllVoltageLoops:
        "Alle Spannungsmaschen gefunden",
    foundEnoughVoltLoops:
        "Genug Gleichungen gefunden um Kreis ohne Stromgleichungen zu l&oumlsen",
    finishBtn:
        "Fertig",
    junctionBtn:
        "Knotenanalyse",
    loopAlreadyExists:
        "Masche existiert bereits",
    invalidVoltageLoop:
        "Ungültige Masche",
    finishedVoltages:
        "Maschenregel fertig",
    wrongCurrentEq:
        "Falsche Stromgleichung",
    junctionAlreadyExists:
        "Knoten existiert bereits",
    invalidJunction:
        "Ungültiger Knoten",
	equationsHeading:
		"Gefundene Gleichungen",
	equationsURIHeading:
		"\\(U\\) ersetzt mit \\(RI\\)",
	nextElementsVoltLawHeading:
        "N&aumlchste Elemente f&uumlr Masche",
    nextElementsCurrentHeading:
        "N&aumlchste Elemente f&uumlr Stromgleichung",
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\languages\de\landing.de.js **********************************
// *********************************************************************************************************************
landingDeTexts = {
    startBtn:
        "START",
    landingPageGreeting:
        "Ein kostenloses Browsertool um<br>" +
        "zu lernen wie Schaltungsnetze vereinfacht werden",
    keyFeature1heading:
        "Verstehen",
    keyFeature1:
        "Bekomme ein intuitives Gef&uumlhl daf&uumlr, wie Schaltkreise vereinfacht werden",
    keyFeature2heading:
        "Browserbasiert",
    keyFeature2:
        "Du brauchst keine weitere App auf deinem Smartphone, das Tool l&aumluft komplett in deinem Browser",
    keyFeature3heading:
        "Vielfalt",
    keyFeature3:
        "Neben Schaltkreisvereinfachung kannst du auch Kirchhoff und Wheatstone lernen",
    landingPageExplanation1:
        "simplipfy wurde für eine Nutzung am Smartphone und Tablet optimiert, kann aber auch auf dem Desktop " +
        "genutzt werden. Neben vorgegeben Schaltungen kannst du auch eigene Kreise erstellen und hochladen.",
    modalOk:
        "Startseite ändern",
    modalAbort:
        "Abbrechen",
    modalRemindMeLater:
        "Später",
    modalTitle:
        "Startseite ändern",
    modalBody:
        "Möchten sie die Startseite zur Auswahlseite ändern? Sie können dies jederzeit in den Einstellungen anpassen."
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\de\loadingPage.de.js ********************************
// *********************************************************************************************************************
loadingPageDeTexts = {
    label: "Lade Seiteninhalt, bitte gedulden Sie sich einen Moment..."
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\de\navigation.de.js *********************************
// *********************************************************************************************************************
// Texts are displayed with uppercase letters except dataprivacy and legal
navigationDeTexts = {
    "home": "Startseite",
    "simplifier": "Lernen",
    "cheatsheet": "Cheatsheet",
    "upload": "Eigene Schaltungen",
    "tools": "Tools",
    "news": "Aktuelles",
    "about": "Über",
    "darkmode": "Darkmode",
    "gamemode": "Spielemodus",
    "dataprivacy": "Datenschutz",
    "legal": "Impressum",
    "settings": "Einstellungen",
}

// *********************************************************************************************************************
// ************************************ Bundle: src\scripts\languages\de\news.de.js ************************************
// *********************************************************************************************************************
newsDeTexts = {
    newsHeading: "Aktuelles",
    newsList: [
        {
            date: "23.07.2025",
            text:
                "• QR Track Viewer hinzugefügt\n" +
                "• QR Scanner hinzugefügt\n" +
                "• Wheatstone Aufgaben erstellt\n",
        },
        {
            date: "16.05.2025",
            text:
                "• Live-Netzliste-Zeichnung hinzugefügt\n" +
                "• Eigene Schaltungen laden hinzugefügt\n" +
                "• QR-Code-Generator hinzugefügt\n" +
                "• Aktuelles-Seite erstellt\n" +
                "• Tool-Seite erstellt\n",
        },
    ],
}

// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\languages\de\selector.de.js **********************************
// *********************************************************************************************************************
selectorDeTexts = {
    selectorWaitingNote:
        "Schaltungen werden geladen...",
    selectorHeadings:
        {
            [window.definitions.selectorIDs.quickstart] : "TUTORIAL",
            [window.definitions.selectorIDs.resistor] :  "WIDERSTÄNDE",  // use the ä character because &auml is not rendered correctly here
            [window.definitions.selectorIDs.capacitor] : "KONDENSATOREN",
            [window.definitions.selectorIDs.inductor] : "SPULEN",
            [window.definitions.selectorIDs.mixed] : "GEMISCHTE SCHALTUNGEN",
            [window.definitions.selectorIDs.symbolic] : "SYMBOLISCHE RECHNUNG",
            [window.definitions.selectorIDs.kirchhoff] : "KIRCHHOFF",
            [window.definitions.selectorIDs.wheatstone] : "WHEATSTONE",
            [window.definitions.selectorIDs.magnetic] : "MAGNETIC",
        },
    overviewModalBtn:
        "Übersicht",
    messages:
        [
            "Lade Schaltungen...",
            "Lade Widerstände...",
            "Lade Kondensatoren...",
            "Lade Spulen...",
            "Irgendwo waren doch noch Widerstände...",
            "Suche Taschenrechner...",
            "Geht ein Widerstand in eine Bar...",
            "Widerstand ist zwecklos...",
        ],
    overviewDropdown:
        "ÜBERSICHT",
}

// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\languages\de\settings.de.js **********************************
// *********************************************************************************************************************
settingsDeTexts = {
    resetCountersText:
        "<b>Gemachte Schaltungen zurücksetzen</b><br>Setzt die Zähler der gemachten Schaltungen zurück.",
    resetTrackIDsText:
        "<b>Tracking IDs zurücksetzen</b><br>Setzt die für das QR-Code tracking gespeicherten IDs zurück." +
        "Damit ist die Liste gemeint, die angezeigt wird, wenn das Eingabefeld angecklickt wird.",
    resetBtn:
        "Zurücksetzen",
    resetMessage:
        "Zurückgesetzt!",
    speedModeSettingsTitle:
        "Speedmode",
    simplifierBaseTimeLabel:
        "Basiszeit für die Vereinfachung",
    simplifierAddTimeLabel:
        "Zusätzliche Zeit pro Element",
    kirchhoffBaseTimeLabel:
        "Basiszeit für Kirchhoff",
    kirchhoffAddTimeLabel:
        "Zusätzliche Zeit pro Element",
    setLandingHeading:
        "Startseite ändern",
    setLandingTitle:
        "Hier können sie die Startseite ändern, die sie sehen, wenn sie simplipfy.org besuchen.",
    landingPage:
        "Start Seite",
    selectPage:
        "Lernen Seite",
    toolsPage:
        "Tools Seite"
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\de\simplifier.de.js *********************************
// *********************************************************************************************************************
simplifierDeTexts = {
    closeBtn:
        "Schlie&szligen",
    infoGifHeading:
        "Anleitung",
    infoGifText:
        "Klicke auf die Elemente die du vereinfachen m&oumlchtest und " +
        "&uumlberpr&uumlfe deine Auswahl mit dem 'check' Button. " +
        "Wenn die Elemente vereinfacht werden k&oumlnnen, siehst du den " +
        "n&aumlchsten Schritt und kannst dort die n&aumlchsten " +
        "Elemente ausw&aumlhlen. Benutze den Schalter um zwischen einer generalisierten " +
        "und der urspr&uumlnglichen Darstellung zu wechseln. Die Darstellungen zeigen jeweils den " +
        "selben Schaltkreis an, jedoch kann die generalisierte Ansicht dabei helfen " +
        "Reihen- und Parallelschaltungen zu erkennen.",
    nextElementsHeading:
        "Ausgew&aumlhlte Elemente",
    showCalculationBtn:
        "Rechnung",
    hideCalculationBtn:
        "Ausblenden",
    showVoltageBtn:
        "Spannung/Strom",
    hideVoltageBtn:
        "Ausblenden",
    firstVCStepBtn:
        "Gesamtstrom",
    solutionsBtn:
        "Ergebnisse",
    msgVoltAndCurrentAvailable:
        "Du kannst nun zur&uumlckscrollen und schauen wie die Spannungen und Str&oumlme berechnet werden k&oumlnnen",
    msgShowVoltage:
        "Probiere selbst die Spannungen und Str&oumlme auszurechnen, mit der Annahme, dass",
    msgCongratsFinishedCircuit:
        "Bravo, du hast die Schaltung vereinfacht",
    relationTextParallel:
        "Die Elemente sind parallel zueinander",
    relationTextSeries:
        "Die Elemente sind in Reihe zueinander",
    relationTextNoRelation:
        "Keine Beziehung zwischen den Elementen",
    voltageSymbol:
        "U",
    totalSuffix:
        "ges",
    effectiveSuffix:
        "eff",
    theElements:
        "Die Elemente",
    areSimplifiedTo:
        "wurden vereinfacht zu",
    calculationHeading:
        "Rechnung",
    complexImpedanceHeading:
        "Komplexer Widerstand f&uumlr",
    currentCalcHeading:
        "Berechnen des Stroms f&uumlr",
    currentStaysTheSame:
        "Der Strom bleibt gleich",
    voltageSplits:
        "Die Spannung teilt sich auf",
    voltageStaysTheSame:
        "Die Spannung bleibt gleich",
    currentSplits:
        "Der Strom teilt sich auf",
    backBtn:
        "zur&uumlck",
    onlyImaginaryPart:
        "Rein imagin&aumlr, zur&uumlck zu ",
    nextCircuit:
        "N&aumlchste Schaltung",
    StepwiseHeading:
        "Vereinfache die Schaltung, indem du mindestens zwei Elemente in Reihe oder parallel ausw&aumlhlst.",
    missingExplanation:
        "Sieht so aus, als h&aumltten wir für diesen Schritt noch keine Erkl&aumlrung, sorry! 😥",
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\languages\de\upload.de.js ***********************************
// *********************************************************************************************************************
uploadDeTexts = {
    uploadHelpBtn:
        "Hilfe",
    uploadBtn:
        "Lade Kreise",
    uploadModalTitle:
        "Eigene Schaltkreise nutzen",
    uploadModalText:
        "Lade hier eigene Kreise als zip-datei (hier wird nichts hochgeladen, deine Dateien bleiben " +
        "nur lokal bei dir). Die Zip-Datei muss die folgende Struktur haben:<br><br>" +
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
        "Download <a href='./Circuits_example.zip' download='Circuits_example.zip'>Circuits_example.zip</a> mit einem Beispiel, wie die Zip-Datei aussehen sollte.<br>" +
        "Du musst nicht alle Ordner verwenden, kannst aber keine anderen als die folgenden verwenden:<br>" +
        "resistor, capacitor, inductor, symbolic, mixed, kirchhoff<br>",
    downloadInfoMsg:
        "Es wurde ein link angehängt, sollen die Schaltungen von diesem Link heruntergeladen werden?<br><b>Klicke nur ja wenn du diesen link erwartest!</b><br>",
    no:
        "Nein",
    yes:
        "Ja",
    uploadNote:
        "Wähle hier den zip Ordner den du gerade heruntergeladen hast"
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\de\wheatstone.de.js *********************************
// *********************************************************************************************************************
wheatstoneDeTexts = {
    infoGifHeading:
        "Anleitung",
    infoGifText:
        "Nutze die gegebenen Werte und die Formel f&uumlr die Berechnung der Wheatstone-Br&uumlcke um die fehlende Gr&oumlsse zu berechnen",
    inputPopupTitle:
        "Gib einen Wert ein",
    explanationTitle:
        "Wheatstone Berechnung",
    alertInvalidSolution:
        "Die L&oumlsung ist nicht korrekt",
    canNotSetElement:
        "Dieses Element kann nicht gesetzt werden",
    bridgeVoltage0:
        "Die Spannung Um ist 0V,<br> die Widerstandsverh&aumlltnisse m&uumlssen gleich sein",
    rearrangeFor:
        "Umstellen nach",
    wheatstoneHeading:
        "Gib alle fehlenden Werte ein",
}

// *********************************************************************************************************************
// ************************************ Bundle: src\scripts\languages\de\lang.de.js ************************************
// *********************************************************************************************************************
// Remember to add the .js files in index.html if new files are added
window.german = {
    landingPage : landingDeTexts,
    selector : selectorDeTexts,
    alerts : alertsDeTexts,
    simplifier : simplifierDeTexts,
    kirchhoff : kirchhoffDeTexts,
    cheatSheetPage : cheatsheetDeTexts,
    dataLegal : dataLegalAboutDeTexts,
    extraLiveQuestions : extraLiveQuestionsDe,
    navigation : navigationDeTexts,
    wheatstone : wheatstoneDeTexts,
    uploadPage : uploadDeTexts,
    newsPage : newsDeTexts,
    toolsPage : toolsDeTexts,
    settingsPage : settingsDeTexts,
    loadingPage: loadingPageDeTexts,
}





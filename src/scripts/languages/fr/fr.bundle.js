// *********************************************************************************************************************
// ****************************** Bundle: src\scripts\languages\fr\tools\toolsDescr.fr.js ******************************
// *********************************************************************************************************************
toolDescrFrTexts = {
    qrGenHead:
        "Générateur de QR-Code",
    qrGenText:
        "Utilisez le générateur de codes QR pour créer un code QR à partir d'une liste de connexions. Cela crée un lien spécifique vers le circuit.",
    qrScanHead:
        "Scanner de QR-Code",
    qrScanText:
        "Scannez le code QR avec un scanner ou un smartphone. L'utilisateur sera automatiquement redirigé vers la page appropriée.",
    trackViewerHead:
        "Suivi en direct du QR-Code",
    trackViewerText:
        "Idéal pour une utilisation en classe en tant qu'enseignant : surveillez les progrès des utilisateurs pour la commutation partagée.",
    liveDrawHead:
        "Plus&nbsp;de&nbsp;circuits",
    liveDrawText:
        "Créez des circuits supplémentaires avec l'outil de dessin en direct ou générez des SVG à partir de listes de réseaux existantes.",
    svgGenHead:
        "Générateur SVG",
    svgGenText:
        "Générez des fichiers SVG pour vos propres collections de circuits afin de réduire le temps de chargement",
    customCircuitsHead:
        "Propre collection de circuits",
    customCircuitsText:
        "Téléchargez une collection de circuits (fichier zip) contenant vos propres circuits. " +
        `Plus d'informations sous l'onglet « Info » dans la section "Circuits personnalisés"`
}

// *********************************************************************************************************************
// ******************************* Bundle: src\scripts\languages\fr\tools\toolsHelp.fr.js ******************************
// *********************************************************************************************************************
toolsHelpFrTexts = {
    qrCodeGen:
        "If you want to share a specific circuit, you can convert the file into a QR code here. " +
        "The QR code will redirect the user directly to the circuit.\n<b>Show the QR code on a white background for best results.</b>",
    qrCodeScan:
        "Use this QR scanner to save yourself the loading time of the page if a circuit is shared via QR code. You can also scan a QR code with your smartphone to access the circuit directly, but then the page needs to be reloaded.",
    trackViewer:
        "After entering the trackingId with key (separated by -) you can track what users do with the circuit. Hover over an icon to see what the user did.",
    svgGen:
        "<b>Important note:</b> The zip folder needs to contain the further folders like resistor, capacitor, ... See also the Circuits_example.zip in your own circuits as example",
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
// ************************ Bundle: src\scripts\languages\fr\tools\toolsLiveTrackingEvents.fr.js ***********************
// *********************************************************************************************************************
toolsLiveTrackingEventsFrTexts = {
    circuitScanned:
        "Circuit scanné",
    circuitFinsihed:
        "Fini",
    circuitAborted:
        "Avorté",
    circuitReset:
        "Réinitialiser",
    circuitClosing:
        "Fermer",
    circuitErrCanNotSimpl:
        "Impossible de simplifier",
    circuitViewVcExplanation:
        "Afficher la tension et le courant",
    circuitViewZExplanation:
        "Afficher le calcul d'impédance",
    circuitViewTotalExplanation:
        "Afficher le calcul total",
    circuitViewSolutions:
        "Afficher les solutions",
    generalizeOn:
        "Généraliser activé",
    generalizeOff:
        "Généraliser désactivé",
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\fr\tools\tools.fr.js ********************************
// *********************************************************************************************************************
toolsFrTexts = {
    example: "Exemple",
    genQrAccHeading: "Générateur de QR-Code",
    scanQRCodeAccHeading: "Scanner de QR-Code",
    liveDrawingAccHeading: "Écrire la netlist",
    trackAccHeading: "Suivi en direct du QR-Code",
    svgGeneratorAccHeading: "Générateur SVG",
    startTyping: "Commencez à taper ...",
    netlistCommentTooltips: "# - Généraliser:<br> Cela crée une forme générale du circuit de la netlist<br><br> # - optimiser-mobile:<br> Fait pivoter le circuit verticalement s'il est plus large que haut pour le rendre plus lisible sur les smartphones<br><br> # --optimize-desktop:<br> Fait pivoter le circuit horizontalement s'il est plus élevé que large pour le rendre plus lisible sur les ordinateurs de bureau<br><br> Une seule des options Optimize peut être utilisée à la fois, la généralisation doit être active pour cela.<br><br># --shownodes-true:<br> Affiche les numéros de nœuds du circuit<br><br>",
    generateQrCode: "Générer du code QR",
    helpBtn: "Info",
    whyQrCodeTooltip: "Si vous souhaitez partager un circuit spécifique, vous pouvez convertir le fichier en un code QR ici.  Le code QR redirigera l'utilisateur directement vers le circuit. \ N <b> Affichez le code QR sur un fond blanc pour de meilleurs résultats. </b>",
    helpQrScanText: "Utilisez ce scanner QR pour économiser le temps de chargement de la page. Vous pouvez également scanner un code QR avec votre smartphone pour accéder directement au circuit, mais la page doit être rechargée.",
    helpTrackViewer: "Après avoir entré l'ID de suivi avec la clé (séparée par -), vous pouvez suivre ce que les utilisateurs font avec le circuit. Passez la souris sur une icône pour voir ce que l'utilisateur a fait.",
    helpSvgGen: "<b>Note importante :</b> Le dossier zip doit contenir les autres dossiers comme résistor, condensateur, ... Voir aussi le Circuits_example.zip dans vos circuits personnels comme exemple",
    copyBtn: "Copie",
    copiedImg: "Copié",
    errorStartingCamera: "Caméra de démarrage d'erreur.",
    invalidQRCode: "Erreur dans le code QR",
    scanQrCodeBtn: "Scanner le code QR",
    tryScanAgain: "Le scan a mal tourné. Essayer à nouveau.",
    svgGeneratorText: "Chargez un fichier .zip et obtenez les SVG de chaque circuit à l'intérieur",
    generateSvgsBtn: "Générer des SVG",
    downloadSvgsBtn: "Télécharger SVGS",
    QRloadingNote: "Vous avez numérisé un code QR. Environnement de chargement, veuillez patienter ...",
    generalize: "Généralisation",
    optimizeMobile: "Optimisé pour smartphone",
    optimizeDesktop: "Optimisé pour PC",
    showNodes: "Afficher les nœuds",
    dontShareKey:
        "Ne partagez pas la clé",
    qrSimplifierOption:
        "Élément par élément",
    qrKirchhoffOption:
        "Kirchhoff",
    descrTexts : toolDescrFrTexts,
    helpTexts : toolsHelpFrTexts,
    liveTrackingEvents : toolsLiveTrackingEventsFrTexts,
    customCircuitsAccHeading:
        "Collections de circuits personnalisés",
    customCircuitsText : "Charger des collections de fichiers de circuits personnalisés",
    loadZip: "charger le fichier zip",
}


// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\languages\fr\alerts.fr.js ***********************************
// *********************************************************************************************************************
alertsFrTexts = {
    canNotSimplify:
	    "Je ne peux pas simplifier ces éléments",
    chooseAtLeastTwoElements:
	    "Choisis au moins deux éléments",
    notToggleable:
	    "Les éléments complexes ne peuvent pas être basculés ici, voir les calculs",
    invalidVoltageLoop:
	    "Boucle de tension non valide",
    loopAlreadyExists:
	    "La boucle de tension existe déjà dans les équations",
    invalidJunction:
	    "Jonction non valide",
    junctionAlreadyExists:
	    "La jonction existe déjà dans les équations",
	tooManyJunctionNodes:
		"La sélection contient plus d'un nœud",
    errorInit:
	    "Erreur lors du démarrage du circuit<br>Veuillez essayer de recharger la page",
    error:
	    "Erreur",
    mappingCircuitsError:
	    "Erreur lors de la cartographie des circuits",
    wrongAnswer:
	    "Mauvaise réponse",
    gameOver:
	    "Il ne reste plus de vie",
    invalidLoopOrder:
	    "Ordre des tensions non valides",
    dependentEquation:
	    "L'équation dépend linéairement d'une équation déjà ajoutée",
    somethingIsWrong:
	    "Quelque chose s'est mal passé",
    notAllVoltLoopsFound:
	    "Tu n'as pas encore trouvé toutes les boucles de tension",
    notAllEquationsFound:
	    "Il ne se trouve pas assez d'équations pour résoudre le circuit",
    invalidNumber:
	    "Numéro non valide",
    negativeNumber:
	    "Le nombre doit être supérieur à 0",
    noDirSelected:
	    "Aucun fichier zip sélectionné",
    errorSettingUpOwnCircuits:
	    "Erreur lors de la configuration de propres circuits ...",
    unknownDir:
	    "Répertoire inconnu, utilise uniquement les répertoires suivants:<br> " +
	    "Résistance, condensateur, inductance, symbolique, mixte, kirchhoff, wheatstone<br> " +
	    "Répertoire inconnu:",
    unknownFileType:
	    "Type de fichier inconnu, utilise uniquement les types de fichiers suivants:<br> " +
	    "Txt, JSON, SVG<br> " +
	    "Fichier inconnu:",
    invalidCircuitFile:
	    "Fichier de circuit non valide, quelque chose ne va pas avec la netlist (console pour plus d'informations)",
    errorInFile:
	    "Erreur dans le fichier",
    noValidLink:
	    "Saisis un lien valide",
    noValidLinkCheck:
	    "Le lien annexé ne semble pas être un lien valide",
    maybeConflictingNames:
	    "Le zip dir n'a pas pu être lu même s'il était chargé. Vérifie peut-être si le nom de Zip Dir est le même que le Dir  à l'intérieur du zip dir, " +
	    "sinon essaie de rez-surface le répertoire.<br>Nom de Zip Dir:",
    speedModeTooSlow:
	    "Tu étais trop lent",
    canNotGeneralize:
	    "Pas possible de généraliser ces éléments",
    pleaseEnterValidID:
	    "Entre un ID valide",
    pleaseEnterKey:
	    "Entre une clé",
    keyIsNotCorrect:
	    "La clé n'est pas correcte",
}


// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\fr\cheatsheet.fr.js *********************************
// *********************************************************************************************************************
cheatsheetFrTexts = {
    resistanceColHeading:
	    "Résistance r",
    reactanceColHeading:
	    "Réactance x",
    resistorRowHeading:
	    "Résistance r",
    capacitorRowHeading:
	    "Condensateur C",
    inductorRowHeading:
	    "Inducteur L",
    subTableSeriesHeading:
	    "Série",
    subTableParallelHeading:
	    "Parallèle",
    subTableHeading:
	    "Formules de substitution",
    resReaTableHeading:
	    "Impédance complexe",
    wheatstoneFormulaHeading:
	    "PONT DE WHEATSTONE"
}

// *********************************************************************************************************************
// ******************************* Bundle: src\scripts\languages\fr\dataLegalAbout.fr.js *******************************
// *********************************************************************************************************************
dataLegalAboutFrTexts = {
    dataPrivacyBackBtn:
	    "Retour à la page d'accueil",
    dataPrivacyHeading:
	    "Confidentialité des données",
    dataPrivacyText:
	    "",
    legalNoticeHeading:
	    "Mentions légales",
    aboutText:
	    "Cet outil est hébergé par l'Université de Pforzheim, en Allemagne.<br>" +
	    "Le logiciel est développé sous la supervision du professeur Stefan Kray " +
	    "et financé par la Fondation pour l'innovation dans l'enseignement universitaire.<br>" +
	    "Cet outil est destiné à aider les étudiants et les élèves à se familiariser " +
	    "avec les sujets liés au génie électrique.<br><br>" +
	    "Le projet est open source et peut être consulté sur GitHub au " +
	    "lien suivant : <a href='https://github.com/prof-sky/simplipfy'>" +
	    "Github-Repo</a><br><br>" +
	    "<h3>Bibliothèques utilisées</h3>" +
	    "<ul>" +
	    "<li><a href='https://github.com/prof-sky/lcapy/tree/lcapy-inskale'>Lcapy (adapté)</a> [Licence LGPL-2.1]</li>" +
	    "<li><a href='https://github.com/prof-sky/simplipfy/tree/main/Schemdraw'>SchemDraw (adapté)</a> [licence MIT]</li>" +
	    "<li><a href='https://github.com/pyodide/pyodide'>Pyodide</a> [Licence MPL-2.0]</li>" +
	    "<li><a href='https://github.com/codemirror/dev/'>CodeMirror</a> [licence MIT]</li>" +
	    "<li><a href='https://github.com/davidshimjs/qrcodejs'>QRCode.js</a> [licence MIT]</li>" +
        "<li><a href='https://github.com/mebjas/html5-qrcode'>Html5-QRCode</a> [Apache-2.0 license]</li>" +
	    "<li><a href='https://github.com/catdad/canvas-confetti'>Canvas Confetti</a> [ISC license]</li>" +
	    "<li><a href='https://github.com/veltman/flubber'>Flubber</a> [MIT license]</li>" +
        "</ul>"
}

// *********************************************************************************************************************
// ***************************** Bundle: src\scripts\languages\fr\extraLiveQuestions.fr.js *****************************
// *********************************************************************************************************************
extraLiveQuestionsFr = {
    q1: {
        q: "Quel est le sens de la vie?",
        a: [["42", 1], ["1", 0], ["2", 0], ["3", 0]],
    },
    q2: {
        q: "Qu'est-ce que 2 * 2?",
        a: [["4", 1], ["1", 0], ["2", 0], ["3", 0]],
    },

    sets: ["q1", "q2"]

}


// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\languages\fr\kirchhoff.fr.js *********************************
// *********************************************************************************************************************
kirchhoffFrTexts = {
    VInfoGifHeading:
	    "Boucle de tension d'explication",
    VInfoGifText:
	    "Clique sur les étiquettes des flèches de tension pour sélectionner une boucle de tension." +
	    "La direction de la boucle est déterminée par l'ordre des éléments sélectionnés.  " +
	    "Lorsque vous avez terminé, clique sur 'check' pour vérifier la boucle.  " +
	    "Si tu as trouvé toutes les boucles de tension, clique sur 'Loi de jonction' pour vérifier la loi sur la jonction.  " +
	    "(Si tu as trouvé suffisamment de boucles de tension, tu n'as pas besoin de trouver d'équations de jonction)",
    IInfoGifHeading:
	    "Explication jonctions actuelles",
    IInfoGifText:
	    "Clique sur les étiquettes des flèches actuelles pour sélectionner une jonction.  " +
	    "Lorsque tu as terminé, clique sur vérifier pour vérifier la jonction.  " +
	    "Sélectionne ensuite l'équation correcte.  " +
	    "Lorsque tu as terminé, clique sur «Finer» pour vérifier si tu as trouvé suffisamment d'équations.",
    voltageHeading:
	    "Équations de tension",
    currentHeading:
	    "Équations actuelles",
    missingEquations:
	    "Toutes les équations trouvées:",
    chooseCorrectEquation:
	    "Choisis la bonne équation",
    gameOverHeading:
	    "Il ne reste plus de vie!",
    gameOverText:
	    "Tu as déjà utilisé votre vie supplémentaire, réessayez",
    extraLiveText:
	    "Oh non, réessaie ou résous correctement la tâche pour obtenir une vie supplémentaire",
    givenValues:
	    "Valeurs donnés",
    foundAllVoltageLoops:
	    "Toutes les boucles de tension trouvées",
    foundEnoughVoltLoops:
	    "Suffisamment d'équations trouvées pour résoudre le circuit sans équations de courant",
    finishBtn:
	    "Finition",
	junctionBtn:
		"Loi de jonction",
    loopAlreadyExists:
        "La boucle existe déjà",
    invalidVoltageLoop:
        "Tension de boucle invalide",
    finishedVoltages:
        "Tensions de boucle terminées",
    wrongCurrentEq:
        "Équation de courant incorrecte",
    junctionAlreadyExists:
        "Le nœud existe déjà",
    invalidJunction:
        "Nœud invalide",
	equationsHeading:
		"Équations trouvées",
	equationsURIHeading:
		"\\(U\\) remplacé par \\(RI\\)",
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\languages\fr\landing.fr.js **********************************
// *********************************************************************************************************************
landingFrTexts = {
	startBtn:
		"COMMENCER",
    landingPageGreeting:
	    "Un outil de navigateur gratuit pour l'apprentissage<br> " +
	    "Comment simplifier les circuits électriques",
    keyFeature1heading:
	    "Compréhension",
    keyFeature1:
	    "Obtenez une compréhension intuitive de la façon dont les circuits électriques sont simplifiés",
    keyFeature2heading:
	    "Le navigateur",
    keyFeature2:
	    "Pas besoin d'une application supplémentaire sur votre téléphone, cet outil fonctionne complètement  à l'intérieur de votre navigateur",
    keyFeature3heading:
	    "Variété",
    keyFeature3:
	    "Vous pouvez non seulement simplifier les circuits, mais aussi en savoir plus sur les lois et Wheatstone de Kirchhoff",
    landingPageExplanation1:
	    "Simplipfy est optimisé pour une utilisation sur les smartphones et les tablettes, mais peut également être utilisé sur le bureau.  " +
	    "En plus des circuits prédéfinis, vous pouvez également créer et télécharger vos propres circuits.",
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\fr\loadingPage.fr.js ********************************
// *********************************************************************************************************************
loadingPageFrTexts = {
    label: "Chargement du contenu, veuillez patienter..."
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\fr\navigation.fr.js *********************************
// *********************************************************************************************************************

navigationFrTexts = {
    "home": "Accueil",
    "simplifier": "Apprentissage",
    "cheatsheet": "Feuille de triche",
    "upload": "Circuits personnalisés",
    "tools": "Outils",
    "news": "Nouvelles",
    "about": "à propos",
    "darkmode": "Mode sombre",
    "gamemode": "mode de jeu",
    "dataprivacy": "Confidentialité des données",
    "legal": "Légal",
    "settings": "Paramètres",
}

// *********************************************************************************************************************
// ************************************ Bundle: src\scripts\languages\fr\news.fr.js ************************************
// *********************************************************************************************************************
newsFrTexts = {
    newsHeading: "Nouvelles",
    newsList: [
        {
            date: "2025-07-23",
            text:
                "• Visionneuse de pistes QR ajoutée\n" +
                "• Scanner QR ajouté\n" +
                "• Tâches Wheatstone créées\n",
        },
        {
            date: "2025-05-16",
            text:
                "• Dessin de la liste des connexions en direct ajouté\n" +
                "• Chargement de vos propres circuits ajouté\n" +
                "• Générateur de codes QR ajouté\n" +
                "• Page d'actualités créée\n" +
                "• Page d'outils créée\n",
        },
    ],
}

// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\languages\fr\selector.fr.js **********************************
// *********************************************************************************************************************
selectorFrTexts = {
    selectorWaitingNote:
        "Les circuits sont chargés...",
    selectorHeadings:
        {
	        [window.definitions.selectorIDs.quickstart]: "TUTORIEL",
	        [window.definitions.selectorIDs.resistor]:  "RÉSISTANCES",
	        [window.definitions.selectorIDs.capacitor]: "CAPACITORS",
	        [window.definitions.selectorIDs.inductor]: "CONDENSATEURS",
	        [window.definitions.selectorIDs.mixed]: "CIRCUITS MIXTES",
	        [window.definitions.selectorIDs.symbolic]: "CALCUL SYMBOLIQUE",
	        [window.definitions.selectorIDs.kirchhoff]: "KIRCHHOFF",
	        [window.definitions.selectorIDs.wheatstone]: "WHEATSTONE",
	        [window.definitions.selectorIDs.magnetic] : "MAGNÉTIQUE",
        },
    overviewModalBtn:
        "Aperçu",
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
        "APERÇU",
}

// *********************************************************************************************************************
// ********************************** Bundle: src\scripts\languages\fr\settings.fr.js **********************************
// *********************************************************************************************************************
settingsFrTexts = {
    resetCountersText:
        "<b>Réinitialiser les circuits</b><br>Réinitialise les compteurs de tous les circuits réalisés.",
    resetTrackIDsText:
        "<b>Réinitialiser les identifiants de suivi</b><br>Réinitialise les identifiants enregistrés " +
	    "pour le suivi du code QR, affichés lorsque le champ de saisie est cliqué.",
    resetBtn:
        "Réinitialiser",
    resetMessage:
        "Réinitialisé !",
    speedModeSettingsTitle:
        "Mode vitesse",
    simplifierBaseTimeLabel:
        "Temps de base pour la simplification élémentaire",
    simplifierAddTimeLabel:
        "Temps supplémentaire par élément",
    kirchhoffBaseTimeLabel:
        "Temps de base pour les lois de Kirchhoff",
    kirchhoffAddTimeLabel:
        "Temps supplémentaire par élément",
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\fr\simplifier.fr.js *********************************
// *********************************************************************************************************************
simplifierFrTexts = {
    closeBtn:
	    "Fermer",
    infoGifHeading:
	    "Comment utiliser",
    infoGifText:
	    "Clique sur les éléments que à simplifier et " +
	    "vérifier la sélection  avec le bouton 'check'. " +
	    "Si les éléments peuvent être simplifiés, tu vois " +
	    "l'étape suivante et tu peux choisir les prochains éléments là-bas. " +
	    "Tu peux utiliser le commutateur pour basculer entre une représentation généralisée  et " +
	    "la représentation originale. " +
	    "Les représentations montrent le même circuit, " +
	    "mais la vue généralisée peut aider à reconnaître les éléments en série et en parallèle.",
    nextElementsHeading:
	    "Éléments choisis",
    nextElementsVoltLawHeading:
	    "Éléments suivants pour Loop",
    nextElementsCurrentHeading:
	    "Éléments suivants pour l'équation de courant",
    showCalculationBtn:
	    "Calcul",
    hideCalculationBtn:
	    "Cacher",
    showVoltageBtn:
	    "Tension / courant",
    hideVoltageBtn:
	    "Cacher",
    firstVCStepBtn:
	    "Courant total",
    solutionsBtn:
	    "Solutions",
    msgVoltAndCurrentAvailable:
	    "Tu peux maintenant revenir en arrière et vérifier comment calculer les tensions " +
	    "et les courants",
    msgShowVoltage:
	    "Voyez si tu peux calculer vous-même les tensions " +
	    "et les courants, en supposant que",
    msgCongratsFinishedCircuit:
	    "Bravo, tu as terminé le circuit!",
    relationTextParallel:
	    "Les éléments sont en parallèle",
    relationTextSeries:
	    "Les éléments sont en série",
    relationTextNoRelation:
	    "Aucune relation entre ces éléments",
    voltageSymbol:
	    "U",
    totalSuffix:
	    "tot",
    effectiveSuffix:
	    "effesser",
    theElements:
	    "Les éléments",
    areSimplifiedTo:
	    "sont simplifiés à",
    calculationHeading:
	    "Calcul",
    complexImpedanceHeading: "" +
	    "Impédance complexe pour",
    currentCalcHeading:
	    "Calculer le courant pour",
    currentStaysTheSame:
	    "Le courant reste le même",
    voltageSplits:
	    "La tension se divise",
    voltageStaysTheSame:
	    "La tension reste la même",
    currentSplits:
	    "Le courant se divise",
    backBtn:
	    "dos",
    onlyImaginaryPart:
	    "Seule partie imaginaire, retour à",
    nextCircuit:
	    "Circuit suivant",
}

// *********************************************************************************************************************
// *********************************** Bundle: src\scripts\languages\fr\upload.fr.js ***********************************
// *********************************************************************************************************************
uploadFrTexts = {
    uploadHelpBtn:
	    "Aide",
    uploadBtn:
	    "Circuits de chargement",
    uploadModalTitle:
	    "Utiliser ses propres circuits",
    uploadModalText:
	    "Téléchargez un fichier zip avec vos circuits (rien n'est téléchargé, " +
	    "tout votre fichier reste sur votre machine  locale). Le fichier zip doit avoir la structure suivante:<br><br> " +
	    "<p style='text-align: left; width: fit-content; margin-left: auto; margin-right: auto'>  " +
	    "MyCircuits.zip<br> " +
	    "-- MyCircuits<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- résistance<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file2.txt<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- Condensateur<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- inducteur<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- symbolique<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- mixte<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- Kirchhoff<br> " +
	    "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;-- file1.txt<br>" +
	    "<br></p>  " +
	    "Télécharger <a href = '. / circuits_example.zip' download = 'circuits_example.zip'> circuits_example.zip </a> avec un exemple de la façon dont le fichier zip devrait ressembler.<br> " +
	    "Vous n'avez pas à utiliser tous les dossiers, mais vous ne pouvez en utiliser d'autres que les suivants:<br> " +
	    "Résistance, condensateur, inductance, symbolique, mixte, kirchhoff",
    downloadInfoMsg:
	    "Un lien a été joint, si les circuits devraient être téléchargés à partir de ce lien?<br><b> cliquez uniquement sur OUI si vous attendiez ce lien! </b>",
    no:
	    "Non",
    yes:
	    "Oui",
	uploadNote:
		"Sélectionnez le dossier zip que vous venez de télécharger"
}

// *********************************************************************************************************************
// ********************************* Bundle: src\scripts\languages\fr\wheatstone.fr.js *********************************
// *********************************************************************************************************************
wheatstoneFrTexts = {
    infoGifHeading:
	    "Comment utiliser le pont de Wheatstone",
    infoGifText:
	    "Utilise les valeurs données et la formule pour le calcul du pont de Wheatstone pour calculer la valeur manquante",
    inputPopupTitle:
	    "Entre une valeur",
    explanationTitle:
	    "Calcul de la pierre de blé",
    alertInvalidSolution:
	    "La solution n'est pas correcte",
    canNotSetElement:
	    "Cet élément ne peut pas être défini",
    bridgeVoltage0:
	    "La machine virtuelle de tension est 0V,<br> Les rapports de résistance doivent être égaux",
    rearrangeFor:
	    "Réorganiser",
}

// *********************************************************************************************************************
// ************************************ Bundle: src\scripts\languages\fr\lang.fr.js ************************************
// *********************************************************************************************************************
// Remember to add the .js files in index.html if new files are added
window.french = {
    landingPage : landingFrTexts,
    selector : selectorFrTexts,
    alerts : alertsFrTexts,
    simplifier : simplifierFrTexts,
    kirchhoff : kirchhoffFrTexts,
    cheatSheetPage : cheatsheetFrTexts,
    dataLegal : dataLegalAboutFrTexts,
    extraLiveQuestions : extraLiveQuestionsFr,
    navigation : navigationFrTexts,
    wheatstone : wheatstoneFrTexts,
    uploadPage : uploadFrTexts,
    newsPage : newsFrTexts,
    toolsPage : toolsFrTexts,
    settingsPage : settingsFrTexts,
    loadingPage: loadingPageFrTexts,
}





// *********************************************************************************************************************
// ********************************** Bundle: src\pages\cheatSheet\complexImpedance.js *********************************
// *********************************************************************************************************************
class ComplexImpedance extends Content{
    constructor() {
        let idLangMap = new Map([
            ["resistanceReactanceTableHeading", () => languageManager.currentLang.cheatSheetPage.resReaTableHeading],
            ["resistance", () => languageManager.currentLang.cheatSheetPage.resistanceColHeading],
            ["reactance", () => languageManager.currentLang.cheatSheetPage.reactanceColHeading],
            ["resistor", () => languageManager.currentLang.cheatSheetPage.resistorRowHeading],
            ["capacitor", () => languageManager.currentLang.cheatSheetPage.capacitorRowHeading],
            ["inductor", () => languageManager.currentLang.cheatSheetPage.inductorRowHeading],
	        ["complexText", () => languageManager.currentLang.cheatSheetPage.complexText],
	        ["complexHeading",()=>languageManager.currentLang.cheatSheetPage.explanationHeading],

        ])
        super(idLangMap, "cheatSheet-complexImpedance");
    }

    get html(){
        return `
        <div id=${this.mainID} class="container-fluid pb-3 mb-3" style="max-width: 600px;">
            <p id="resistanceReactanceTableHeading" class="big-heading">${languageManager.currentLang.cheatSheetPage.resReaTableHeading}</p>
            <div class="table-responsive">
                <table class="table table-dark">
                    <thead>
                    <tr>
                        <th scope="col"></th>
                        <th scope="col" id="resistance">${languageManager.currentLang.cheatSheetPage.resistanceColHeading}</th>
                        <th scope="col" id="reactance">${languageManager.currentLang.cheatSheetPage.reactanceColHeading}</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr>
                        <th scope="row" id="resistor">${languageManager.currentLang.cheatSheetPage.resistorRowHeading}</th>
                        <td id="resistorResistance">$$R$$</td>
                        <td id="resistorReactance">$$0$$</td>
                    </tr>
                    <tr>
                        <th scope="row" id="capacitor">${languageManager.currentLang.cheatSheetPage.capacitorRowHeading}</th>
                        <td id="capacitorResistance">$$0$$</td>
                        <td id="capacitorReactance">$$-\\frac{1}{ \\omega \\cdot C}$$</td>
                    </tr>
                    <tr>
                        <th scope="row" id="inductor">${languageManager.currentLang.cheatSheetPage.inductorRowHeading}</th>
                        <td id="inductorResistance">$$0$$</td>
                        <td id="inductorReactance">$$ \\omega \\cdot L$$</td>
                    </tr>
                    </tbody>
                </table>
            </div>
            <p id="pRX" style="color:${colors.currentForeground}">$$\\underline{Z} = R + j \\cdot X$$$$\\underline{Z} = R + j \\cdot (X_L + X_C)$$</p>
           
            <div 
                class="accordion accordion-flush m-5 mx-auto" 
                style="width: 100%">
                <div class="accordion-item">
				    <h2 class="accordion-header" style="width: 100%">
					    <button 
					        id="complexHeading" 
					        class="accordion-button collapsed" 
					        type="button" 
					        data-bs-toggle="collapse" 
					        data-bs-target="#complexExpanation" 
					        aria-expanded="false" 
					        aria-controls="complexExpanation"
					        style="
					            color: ${colors.currentForeground}; 
					            background-color: ${colors.currentBsBackground}; 
					            position: relative;
					            ">
					        ${languageManager.currentLang.cheatSheetPage.explanationHeading}
					    </button>
				    </h2>
				    <div 
				        id="complexExpanation" 
				        class="accordion-collapse collapse" 
				        data-bs-parent="#complexHeading">
                        <div 
                            class="accordion-body"  
                            style="
						        color: ${colors.currentForeground}; 
						        background-color: ${colors.currentBsBackground};
						        width: 100%;
						        text-align: left;
						        ">
						        <p id="complexText">${languageManager.currentLang.cheatSheetPage.complexText}</p>
	                        </div>
					</div>
				</div>
            </div>
        
        </div>
        `
    }

    setup() {
	    /** @type {HTMLTemplateElement} */
        let template = document.createElement("template");
        template.innerHTML = this.html.trim();
        return template.content.firstElementChild;
    }

    updateColor() {
        const table = document.getElementById(this.mainID).querySelector(".table");
        updateBsClassesTo(colors.currentBsColorScheme, "table", table);
        const button = document.getElementById(this.mainID).querySelector(".accordion-button");
        if (button) {
            button.style.color = colors.currentForeground;
            button.style.backgroundColor = colors.currentBsBackground;
        }
        const body = document.getElementById(this.mainID).querySelector(".accordion-body");
        if (body) {
            body.style.color = colors.currentForeground;
            body.style.backgroundColor = colors.currentBsBackground;
        }

    }
}

// *********************************************************************************************************************
// ************************************ Bundle: src\pages\cheatSheet\kirchhoffLaw.js ***********************************
// *********************************************************************************************************************
class KirchhoffLaw extends Content{
	constructor() {
		let idLangMap = new Map([
			["kirchhoffLawHeading", () => languageManager.currentLang.cheatSheetPage.kirchhoffLawHeading],
			["kirchhoffLawLoopHeading", () => languageManager.currentLang.cheatSheetPage.kirchhoffLawLoopHeading],
			["kirchhoffLawLoopText", () => languageManager.currentLang.cheatSheetPage.kirchhoffLawLoopText],
			["kirchhoffLawNodeHeading", () => languageManager.currentLang.cheatSheetPage.kirchhoffLawNodeHeading],
			["kirchhoffLawNodeText", () => languageManager.currentLang.cheatSheetPage.kirchhoffLawNodeText],
			["kirchHeading",()=>languageManager.currentLang.cheatSheetPage.explanationHeading],
		])
		super(idLangMap, "cheatSheet-kirchhoffLaw");
	}

	get html(){
		return `
        <div id=${this.mainID} class="container-fluid pb-3 mb-3" style="max-width: 600px;">
	        <p id="kirchhoffLawHeading" class="big-heading">${languageManager.currentLang.cheatSheetPage.kirchhoffLawHeading}</p>
			<div class="table-responsive">
		        <table class="table table-dark">
		            <thead>
		                <tr>
		                    <th scope="col" id="kirchhoffLawLoopHeading">${languageManager.currentLang.cheatSheetPage.kirchhoffLawLoopHeading}</th>
		                    <th scope="col" id="kirchhoffLawNodeHeading">${languageManager.currentLang.cheatSheetPage.kirchhoffLawNodeHeading}</th>
		                </tr>
		                </thead>
		                <tbody>
		                <tr>
		                    <td id="loopLawFormula">$$\\sum_{k=1}^{n} ${languageManager.currentLang.simplifier.voltageSymbol}_k\\ =0= -${languageManager.currentLang.simplifier.voltageSymbol}_1+${languageManager.currentLang.simplifier.voltageSymbol}_2+${languageManager.currentLang.simplifier.voltageSymbol}_3+\\dots $$</td>
		                    <td id="nodeLawFormula">$$ \\sum_{k=1}^{n} I_k\\ =0= I_{\\text{in}} - I_{\\text{out}_1} -I_{\\text{out}_2}-\\dots $$</td>
		                </tr>
		                </tbody>
		        </table>
		    </div>
	       
	        <div 
	            class="accordion accordion-flush mx-auto m-5" 
	            style="width: 100%">
	            <div class="accordion-item">
	                <h2 class="accordion-header" style="width: 100%">
	                    <button 
	                        id="kirchHeading" 
	                        class="accordion-button collapsed" 
	                        type="button" 
	                        data-bs-toggle="collapse" 
	                        data-bs-target="#kirchhoffExpanation" 
	                        aria-expanded="false" 
	                        aria-controls="kirchhoffExplanation" 
	                        style="
	                            color: ${colors.currentForeground}; 
	                            background-color: ${colors.currentBsBackground};
	                            position: relative;
	                            ">
	                        ${languageManager.currentLang.cheatSheetPage.explanationHeading}
						</button>
					</h2>
	                <div 
	                    id="kirchhoffExpanation" 
	                    class="accordion-collapse collapse" 
	                    data-bs-parent="explanationAccordion"> 
	                    <div
	                        class="accordion-body"  
                            style="
						        color: ${colors.currentForeground}; 
						        background-color: ${colors.currentBsBackground};
						        width: 100%;
						        text-align: left;
						        ">
	                        <h3 id="kirchhoffLawLoopHeading">${languageManager.currentLang.cheatSheetPage.kirchhoffLawLoopHeading}</h3>     
				            <p id="kirchhoffLawLoopText">${languageManager.currentLang.cheatSheetPage.kirchhoffLawLoopText}</p>
				            <h3 id="kirchhoffLawNodeHeading">${languageManager.currentLang.cheatSheetPage.kirchhoffLawNodeHeading}</h3>
				            <p id="kirchhoffLawNodeText">${languageManager.currentLang.cheatSheetPage.kirchhoffLawNodeText}</p>
				        </div>
				    </div>
			    </div>
		    </div> 
		    
		</div>
        `
	}

	setup() {
		/** @type {HTMLTemplateElement} */
		let template = document.createElement("template");
		template.innerHTML = this.html.trim();
		return template.content.firstElementChild
	}

	updateLang() {
		super.updateLang();
	}

	updateColor() {
		const table = document.getElementById(this.mainID).querySelector(".table");
		updateBsClassesTo(colors.currentBsColorScheme, "table", table);
		const formula = document.getElementById("pRX");
		formula.style.color = colors.currentForeground;
		const wheatFormula = document.getElementById("wheatstoneFormula");
		wheatFormula.style.color = colors.currentForeground;
        const button = document.getElementById(this.mainID).querySelector(".accordion-button");
        if (button) {
            button.style.color = colors.currentForeground;
            button.style.backgroundColor = colors.currentBsBackground;
        }
        const body = document.getElementById(this.mainID).querySelector(".accordion-body");
        if (body) {
            body.style.color = colors.currentForeground;
            body.style.backgroundColor = colors.currentBsBackground;
        }
	}

	addEventListeners() {

	}

	afterPyodideLoaded() {

	}





}

// *********************************************************************************************************************
// ******************************** Bundle: src\pages\cheatSheet\substitutionFormula.js ********************************
// *********************************************************************************************************************
class SubstitutionFormula extends Content{
    constructor() {
        let idLangMap = new Map([
            ["substitutionTableHeading", () => languageManager.currentLang.cheatSheetPage.subTableHeading],
            ["seriesHeading", () => languageManager.currentLang.cheatSheetPage.subTableSeriesHeading],
            ["parallelHeading", () => languageManager.currentLang.cheatSheetPage.subTableParallelHeading],
            ["subTableResHeading", () => languageManager.currentLang.cheatSheetPage.resistorRowHeading],
            ["subTableCapHeading", () => languageManager.currentLang.cheatSheetPage.capacitorRowHeading],
            ["subTableIndHeading", () => languageManager.currentLang.cheatSheetPage.inductorRowHeading],
	        ["resistorHeading", () => languageManager.currentLang.cheatSheetPage.resistorHeading],
	        ["capacitorHeading", () => languageManager.currentLang.cheatSheetPage.capacitorHeading],
	        ["inductorHeading", () => languageManager.currentLang.cheatSheetPage.inductorHeading],
	        ["subResistorText", () => languageManager.currentLang.cheatSheetPage.subResistorText],
	        ["subCapacitorText", () => languageManager.currentLang.cheatSheetPage.subCapacitorText],
	        ["subInductorText", () => languageManager.currentLang.cheatSheetPage.subInductorText],
	        ["subHeading",()=>languageManager.currentLang.cheatSheetPage.explanationHeading],
        ])
        super(idLangMap, "cheatSheet-substitutionFormula");
    }

    get html() {
        return `
        <div id=${this.mainID} class="container-fluid pb-3 mb-3" style="max-width: 600px;">
            <p id="substitutionTableHeading" class="big-heading">${languageManager.currentLang.cheatSheetPage.subTableHeading}</p>
            <div class="table-responsive">
                <table class="table table-dark">
                    <thead>
                    <tr>
                        <th scope="col" id=""></th>
                        <th scope="col" id="seriesHeading">${languageManager.currentLang.cheatSheetPage.subTableSeriesHeading}</th>
                        <th scope="col" id="parallelHeading">${languageManager.currentLang.cheatSheetPage.subTableParallelHeading}</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr>
                        <th scope="row" id="subTableResHeading">${languageManager.currentLang.cheatSheetPage.resistorRowHeading}</th>
                        <td id="resistorSeries">$$R = R1 + R2 + \\dots$$</td>
                        <td id="resistorParallel">$$\\frac{1}{R} = \\frac{1}{R1} + \\frac{1}{R2} + \\dots$$</td>
                    </tr>
                    <tr>
                        <th scope="row" id="subTableCapHeading">${languageManager.currentLang.cheatSheetPage.capacitorRowHeading}</th>
                        <td id="capacitorSeries">$$\\frac{1}{C} = \\frac{1}{C1} + \\frac{1}{C2} + \\dots$$</td>
                        <td id="capacitorParallel">$$C = C1 + C2 + \\dots$$</td>
                    </tr>
                    <tr>
                        <th scope="row" id="subTableIndHeading">${languageManager.currentLang.cheatSheetPage.inductorRowHeading}</th>
                        <td id="inductorSeries">$$L = L1 + L2 + \\dots$$</td>
                        <td id="inductorParallel">$$\\frac{1}{L} = \\frac{1}{L1} + \\frac{1}{L2} + \\dots$$</td>
                    </tr>
                    </tbody>
                </table>
            </div>
            
            <div 
                class="accordion accordion-flush m-5 mx-auto" 
                style="width: 100%">
                <div class="accordion-item">
				    <h2 class="accordion-header" style="width: 100%">
				    <button 
				        id="subHeading" 
				        class="accordion-button collapsed" 
				        type="button" 
				        data-bs-toggle="collapse" 
				        data-bs-target="#subExpanation" 
				        aria-expanded="false" 
				        aria-controls="subExpanation"
				        style="
				            color: ${colors.currentForeground}; 
				            background-color: ${colors.currentBsBackground}; 
				            position: relative;
				            ">
				        ${languageManager.currentLang.cheatSheetPage.explanationHeading}
				    </button>
				    </h2>
				    <div 
				        id="subExpanation" 
				        class="accordion-collapse collapse" 
				        data-bs-parent="#subHeading">
                        <div 
                            class="accordion-body"  
                            style="
						        color: ${colors.currentForeground}; 
						        background-color: ${colors.currentBsBackground};
						        width: 100%;
						        text-align: left;">
	                        <h3 id="resistorHeading">${languageManager.currentLang.cheatSheetPage.resistorHeading}</h3>     
				            <p id="subResistorText">${languageManager.currentLang.cheatSheetPage.subResistorText}</p>
				            <h3 id="capacitorHeading">${languageManager.currentLang.cheatSheetPage.capacitorHeading}</h3>
				            <p id="subCapacitorText">${languageManager.currentLang.cheatSheetPage.subCapacitorText}</p>
				            <h3 id="inductorHeading">${languageManager.currentLang.cheatSheetPage.inductorHeading}</h3>
				            <p id="subInductorText">${languageManager.currentLang.cheatSheetPage.subInductorText}</p>
				        </div>
					</div>
				</div>
            </div>             
		</div>
	`}

    setup() {
        let template = document.createElement("template");
        template.innerHTML = this.html.trim();
        return template.content.firstElementChild;
    }

    updateColor() {
        const table = document.getElementById(this.mainID).querySelector(".table");
        updateBsClassesTo(colors.currentBsColorScheme, "table", table);
        const button = document.getElementById(this.mainID).querySelector(".accordion-button");
        if (button) {
            button.style.color = colors.currentForeground;
            button.style.backgroundColor = colors.currentBsBackground;
        }
        const body = document.getElementById(this.mainID).querySelector(".accordion-body");
        if (body) {
            body.style.color = colors.currentForeground;
            body.style.backgroundColor = colors.currentBsBackground;
        }
    }
}

// *********************************************************************************************************************
// ********************************** Bundle: src\pages\cheatSheet\wheatstoneBridge.js *********************************
// *********************************************************************************************************************
class WheatstoneBridge extends Content{
    constructor() {
        let idLangMap = new Map([
            ["wheatstoneFormulaHeading", () => languageManager.currentLang.cheatSheetPage.wheatstoneFormulaHeading],
            ["wheatstoneFormula", () => `$$${languageManager.currentLang.simplifier.voltageSymbol}q \\cdot \\left(\\frac{R2}{R1 + R2} - \\frac{R4}{R3 + R4}\\right) = ${languageManager.currentLang.simplifier.voltageSymbol}m$$`],
	        ["wheatstoneText",()=>languageManager.currentLang.cheatSheetPage.wheatstoneText],
	        ["wheatHeading",()=>languageManager.currentLang.cheatSheetPage.explanationHeading],
        ])
        super(idLangMap, "cheatSheet-wheatstoneBridge");
    }
	currentVoltage = languageManager.currentLang.simplifier.voltageSymbol;
    get html(){
        return `
        <div id=${this.mainID} class="container-fluid pb-3 mb-3" style="max-width: 600px;">
            <p id="wheatstoneFormulaHeading" class="big-heading">${languageManager.currentLang.cheatSheetPage.wheatstoneFormulaHeading}</p>
            <p id="wheatstoneFormula" style="color:${colors.currentForeground}">$$${this.currentVoltage}q \\cdot \\left(\\frac{R2}{R1 + R2} - \\frac{R4}{R3 + R4}\\right) = ${this.currentVoltage}m$$</p>
			
			<div 
                class="accordion accordion-flush m-5 mx-auto" 
                style="width: 100%">
                <div class="accordion-item">
				    <h2 class="accordion-header" style="width: 100%">
				    <button 
				        id="wheatHeading" 
				        class="accordion-button collapsed" 
				        type="button" 
				        data-bs-toggle="collapse" 
				        data-bs-target="#wheatExpanation" 
				        aria-expanded="false" 
				        aria-controls="wheatExpanation"
				        style="
				            color: ${colors.currentForeground}; 
				            background-color: ${colors.currentBsBackground}; 
				            position: relative;
				            ">
				        ${languageManager.currentLang.cheatSheetPage.explanationHeading}
				    </button>
				    </h2>
				    <div 
				        id="wheatExpanation" 
				        class="accordion-collapse collapse" 
				        data-bs-parent="#wheatHeading">
                        <div 
                            class="accordion-body"  
                            style="
						        color: ${colors.currentForeground}; 
						        background-color: ${colors.currentBsBackground};
						        width: 100%;
						        text-align: left;">
						        <p id="wheatstoneText"> ${languageManager.currentLang.cheatSheetPage.wheatstoneText} </p>
	                        </div>
					</div>
				</div>
            </div> 
        </div>
         `
    }

    setup() {
        /** @type {HTMLTemplateElement} */
        let template = document.createElement("template");
        template.innerHTML = this.html.trim();

        return template.content.firstElementChild
    }

    updateColor() {
        const formula = document.getElementById("pRX");
        formula.style.color = colors.currentForeground;
        const wheatFormula = document.getElementById("wheatstoneFormula");
        wheatFormula.style.color = colors.currentForeground;
        const button = document.getElementById(this.mainID).querySelector(".accordion-button");
        if (button) {
            button.style.color = colors.currentForeground;
            button.style.backgroundColor = colors.currentBsBackground;
        }
        const body = document.getElementById(this.mainID).querySelector(".accordion-body");
        if (body) {
            body.style.color = colors.currentForeground;
            body.style.backgroundColor = colors.currentBsBackground;
        }
    }
}

// *********************************************************************************************************************
// *********************************** Bundle: src\pages\cheatSheet\cheatSheetPage.js **********************************
// *********************************************************************************************************************
/**
 * Displays formulas and explanations to the topics needed on the simplipfy.org page
 * @extends Page
 */
class CheatSheetPage extends Page{
    constructor() {
        let content = {
            substitutionFormula: new SubstitutionFormula(),
            complexImpedance: new ComplexImpedance(),
            wheatstoneBridge: new WheatstoneBridge(),
	        kirchhoffLaw: new KirchhoffLaw(),
        }
        // <pageName>-page-container (id of div on index.htlm)
        super(content, "cheat-sheet-container", "CheatSheetPage");
    }

    setup() {
        if (!super.beforeSetup()) return;
        let cheatSheetPage = document.getElementById(this.id);
        cheatSheetPage.appendChild(this.content.substitutionFormula.setup());
        cheatSheetPage.appendChild(this.content.complexImpedance.setup());
        cheatSheetPage.appendChild(this.content.wheatstoneBridge.setup());
	    cheatSheetPage.appendChild(this.content.kirchhoffLaw.setup());

        super.afterSetup();
        this.initialize();
    }

    updateLang() {
        super.updateLang();
        MathJax.typesetPromise();
    }

    setupEasterEggs() {
        addIDeclareMeme();
    }
}


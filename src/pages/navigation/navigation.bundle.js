// *********************************************************************************************************************
// ************************************** Bundle: src\pages\navigation\sideBar.js **************************************
// *********************************************************************************************************************
class SideBar extends Content{
    navHomeLink = null;
    navSelectLink = null;
    navCheatLink = null;
    navUploadLink = null;
    navToolsLink = null;
    navAboutLink = null;
    navSettingsLink = null;
    navLogo = null;
    selectEnglish = null;
    selectGerman = null;
    selectFrench = null;

    constructor() {
        let idLangMap = new Map([
            ["nav-home", () => languageManager.currentLang.navigation.home.toUpperCase()],
            ["nav-select", () => languageManager.currentLang.navigation.simplifier.toUpperCase()],
            ["nav-cheat", () => languageManager.currentLang.navigation.cheatsheet.toUpperCase()],
            ["nav-tools", () => languageManager.currentLang.navigation.tools.toUpperCase()],
            ["nav-about", () => languageManager.currentLang.navigation.about.toUpperCase()],
            ["darkmode-label", () => languageManager.currentLang.navigation.darkmode.toUpperCase()],
            ["game-label", () => languageManager.currentLang.navigation.gamemode.toUpperCase()],
            ["nav-dataprivacy", () => languageManager.currentLang.navigation.dataprivacy],
            ["nav-legal", () => languageManager.currentLang.navigation.legal],
            ["nav-settings", () => languageManager.currentLang.navigation.settings.toUpperCase()],
        ])
        super(idLangMap, "navbarSupportedContent");
    }

    updateLang() {
        super.updateLang();
    }

    setup() {
        this.updateLang();

        this.navHomeLink = document.getElementById("nav-home");
        this.navSelectLink = document.getElementById("nav-select");
        this.navCheatLink = document.getElementById("nav-cheat");
        this.navUploadLink = document.getElementById("nav-upload");
        this.navToolsLink = document.getElementById("nav-tools");
        this.navAboutLink = document.getElementById("nav-about");
        this.navSettingsLink = document.getElementById("nav-settings");
        this.navLogo = document.getElementById("nav-logo");
        this.selectEnglish = document.getElementById("select-english");
        this.selectGerman = document.getElementById("select-german");
        this.selectFrench = document.getElementById("select-french");

        this.navLogo.style.cursor = "default";
        this.navLogo.style.userSelect = "none";

        this.addEventListeners();
    }

    addEventListeners() {
        this.navHomeLink.addEventListener("click", () => {
            checkIfSimplifierPageNeedsReset();  // must be in front of page change
            pageManager.pages.newNavigation.close();
            pageManager.changePage(pageManager.pages.newLandingPage);
        })
        this.navSelectLink.addEventListener("click", async () => {
            checkIfSimplifierPageNeedsReset();  // must be in front of page change
            pageManager.pages.newNavigation.close();
            pageManager.changePage(pageManager.pages.newSelectPage);
        })
        this.navCheatLink.addEventListener("click", () => {
            checkIfSimplifierPageNeedsReset();
            pageManager.pages.newNavigation.close();
            pageManager.changePage(pageManager.pages.newCheatSheetPage);
        })
        this.navToolsLink.addEventListener("click", () => {
            checkIfSimplifierPageNeedsReset();
            pageManager.pages.newNavigation.close();
            pageManager.changePage(pageManager.pages.newToolPage);
        });
        this.navAboutLink.addEventListener("click", () => {
            checkIfSimplifierPageNeedsReset();
            pageManager.pages.newNavigation.close();
            pageManager.changePage(pageManager.pages.newAboutPage);
        })
        this.navSettingsLink.addEventListener("click", () => {
            checkIfSimplifierPageNeedsReset();
            pageManager.pages.newNavigation.close();
            pageManager.changePage(pageManager.pages.newSettingsPage);
        });
        this.navLogo.addEventListener("click", () => {
            checkIfSimplifierPageNeedsReset();  // must be in front of page change
            pageManager.pages.newNavigation.close();
            pageManager.changePage(pageManager.pages.newLandingPage);
        })
        this.selectEnglish.addEventListener("click",async () => {
            await languageManager.setLangEn();
            pageManager.updateLang();
        })
        this.selectGerman.addEventListener("click",async () => {
            await languageManager.setLangDe();
            pageManager.updateLang();
        })
        this.selectFrench.addEventListener("click",async () => {
            await languageManager.setLangFr();
            pageManager.updateLang();
        })
    }

    updateColor() {
        document.getElementById("navbarSupportedContent").style.backgroundColor = colors.currentBsBackground;

        // update nav links
        const navLinks = document.getElementsByClassName("nav-link");
        for (/** @type {HTMLElement} */ const navLink of navLinks) {
            navLink.style.color = colors.currentForeground;
        }

        // learning (nav to select page) color yellow
        /** @type {HTMLElement} */
        let navSelect = document.getElementById("nav-select");
        navSelect.style.color = colors.keyYellow;

        // languages select
        for (let elm of ["darkmode-label", "game-label", "Dropdown", "languagesDropdown",
            "select-english", "select-german", "select-french"]){
            document.getElementById(elm).style.color = colors.currentForeground
        }

        updateBsClassesTo(colors.currentBsColorScheme, "bg", document.getElementById("navbar"));
        updateBsClassesTo(colors.currentBsColorScheme, "navbar", document.getElementById("navbar"));

        document.getElementById("languagesDropdown").style.backgroundColor = colors.currentlanguagesBg;
    }
}

// *********************************************************************************************************************
// *********************************** Bundle: src\pages\navigation\navigationPage.js **********************************
// *********************************************************************************************************************
/**
 * This is the navigation that is always shown at the top of all Pages
 * @extends Page
 */
class NavigationPage extends Page{
    constructor() {
        let content = {
            navbar: new SideBar(),
        }
        super(content, "navbar", "NavigationPage");

        this.languageSelect = document.getElementById("Dropdown");
        this.darkModeSwitch = document.getElementById("darkmode-switch");
        this.gameModeSwitch = document.getElementById("game-switch");
        this.activeLangFlag = document.getElementById("activeLanguageFlag");
    }

    setup() {
        //no super.beforeSetup() because ths page shall not be hidden after setup
        this.content.navbar.setup();
        this.#setBodyPaddingForFixedTopNavbar();
        this.#setupDarkModeSwitch();
        this.#setupGameModeSwitch();

        super.afterSetup();
    }

    addEventListeners() {
        const toggler = document.getElementById("nav-toggler");
        toggler.addEventListener("click", () => {
            let newOpacity
            if (this.pageDiv.querySelector("button").classList.contains("collapsed")) {
                newOpacity = 1;
            }
            else{
                newOpacity = 0.3;
            }
            pageManager.updatePageOpacity(newOpacity, null, true);
        })
    }

    close() {
        const navbarToggler = document.getElementById("nav-toggler");
        navbarToggler.classList.add("collapsed");
        const navDropdown = document.getElementById("navbarSupportedContent");
        navDropdown.classList.remove("show");
        pageManager.updatePageOpacity(1, null, true)
    }

    disableSettings() {
        this.languageSelect.disabled = true;
        this.darkModeSwitch.disabled = true;
        this.gameModeSwitch.disabled = true;
        this.activeLangFlag.style.filter = "brightness(0.5)";
    }

    enableSettings() {
        this.languageSelect.disabled = false;
        this.darkModeSwitch.disabled = false;
        this.gameModeSwitch.disabled = false;
        this.activeLangFlag.style.filter = "brightness(1)";
    }

    opacity(newOpacity = 1) {
        //keep opacity as is
    }

    setupEasterEggs() {
        setupSmoothStarsEasterEgg();
    }

    #setBodyPaddingForFixedTopNavbar() {
        const navBar = document.getElementById("navbar");
        let height = navBar.offsetHeight;
        const body = document.getElementsByTagName("body")[0];
        body.style.paddingTop = height + "px";
    }

    #setupDarkModeSwitch() {
        const darkModeSwitch = document.getElementById("darkmode-switch");
        //darkModeSwitch.checked = true; not necessary, because default mode is set in beginning
        darkModeSwitch.addEventListener("change", () => {
            if (darkModeSwitch.checked) {
                colors.setDarkModeColors();
                pushDarkModeEventMatomo(configDarkModeValues.Dark)
            } else {
                colors.setLightModeColors();
                pushDarkModeEventMatomo(configDarkModeValues.Light)
            }
            pageManager.updateColor();
            pageManager.pages.newNavigation.close();
        });
    }

    #setupGameModeSwitch() {
        const gameModeSwitch = document.getElementById("game-switch");
        gameModeSwitch.addEventListener("change", () => {
            state.gamification = !!gameModeSwitch.checked;
            pageManager.pages.newNavigation.close();
            if (state.gamification) {
                //addLivesField();
                setupShakeAnimation();
            } else {
                //removeLivesAndShowLogo();
            }
        });
    }
}


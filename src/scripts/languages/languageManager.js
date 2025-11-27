function createFallbackProxy(primary, fallback, path = []) {
    return new Proxy(primary, {
        get(obj, prop) {
            const newPath = path + "." + prop;

            let value;
            let fromFallback = false;

            // Try primary first
            try {
                value = obj[prop];
            } catch {
                value = undefined;
            }

            // If missing in primary, try fallback
            if (value === undefined) {
                try {
                    value = fallback[prop];
                    if (value === undefined) {
                        throw Error();
                    }
                    fromFallback = true;
                    console.warn(`Value not set: {lang.${languageManager.langSymbol}.js}${newPath}`)
                } catch {
                    console.warn(`Fallback Value not set: {lang.en.js}${newPath}`)
                    value = " ! undefined ! "
                }
            }

            // Wrap nested objects so fallback works recursively
            if (value && typeof value === 'object') {
                const nextPrimary = fromFallback ? {} : value;
                const nextFallback = fromFallback ? value : (fallback[prop] || {});
                return createFallbackProxy(nextPrimary, nextFallback, newPath);
            }

            // If still undefined, return another proxy to keep chain alive
            if (value === undefined) {
                throw Error("Proxy error, value not found and no new object creatable");
            }

            return value;
        }
    });
}

class LanguageManager {
    #currentLang = window.english;
    symbolDefinitions = window.definitions.shortLanguageSymbols;
    //files that don't have other dependencies, fetched asynchronously
    /** @type {string} */
    deps
    loaded = ["en"];
    /** returns the language symbol of the language currently set should always be equal to this.langSymbol()*/
    #currLangSymbol = "en"

    constructor() {
        this.deps = `${window.location.href.split("#")[0]}/src/scripts/languages/<ls>/<ls>.bundle.js`;
    }

    /**
     * @returns {EnglishLang}
     */
    get currentLang(){
        return createFallbackProxy(this.#currentLang, window.english, "");
    }

    /**
     * Returns the language symbol of the language currently in use
     * @returns {string}
     */
    get langSymbol(){
        return this.#currLangSymbol
    }

    set currentLang(newLang) {
        this.#currentLang = newLang;
    }

    async fetchLangFiles(langSymbol){
        if(!(this.loaded.indexOf(langSymbol) > -1)){
            await loadFile(this.deps.replaceAll("<ls>", langSymbol))
            this.loaded.push(langSymbol);
        }
    }

    async setLangDe(){
        await this.fetchLangFiles(this.symbolDefinitions.german);
        this.#currLangSymbol = this.symbolDefinitions.german
        this.currentLang = german;
        storageManager.language.save(this.symbolDefinitions.german);
        pageManager.pages.newNavigation.activeLangFlag.setAttribute("src", "src/resources/navigation/germany.png");
        pageManager.pages.newNavigation.close();
        pushLanguageEventMatomo(configLanguageValues.German);
    }

    async setLangEn(){
        await this.fetchLangFiles(this.symbolDefinitions.english);
        this.#currLangSymbol = this.symbolDefinitions.english
        this.currentLang = english;
        storageManager.language.save(this.symbolDefinitions.english);
        pageManager.pages.newNavigation.activeLangFlag.setAttribute("src", "src/resources/navigation/uk.png");
        pageManager.pages.newNavigation.close();
        pushLanguageEventMatomo(configLanguageValues.English);
    }

    async setLangFr(){
        await this.fetchLangFiles(this.symbolDefinitions.french);
        this.#currLangSymbol = this.symbolDefinitions.french
        this.currentLang = french;
        storageManager.language.save(this.symbolDefinitions.french);
        pageManager.pages.newNavigation.activeLangFlag.setAttribute("src", "src/resources/navigation/french.png");
        pageManager.pages.newNavigation.close();
        pushLanguageEventMatomo(configLanguageValues.French);
    }

    async setLang(lang){
        if (lang === this.symbolDefinitions.german) {
            await this.setLangDe()
        } else if (lang === this.symbolDefinitions.french) {
            await this.setLangFr()
        } else if (lang === this.symbolDefinitions.english) {
            await this.setLangEn()
        }else {
            console.warn(`Cached language: ${lang} not recognized, using default (English)`)
            await this.setLangEn()
        }
    }

    async setBrowserLang(){
        // Use browser language
        var userLang = navigator.language.match("(?<lang>[a-z]{2})(-[a-zA-Z]*)?").groups["lang"];
        if (userLang === "de") {
            await this.setLang("de");
        } else if (userLang === "fr"){
            await this.setLang("fr");
        } else {
            await this.setLang("en");
        }
    }

    updateDataPrivacyPage() {
        const backBtn = document.getElementById('back-btn-data-privacy');
        backBtn.innerHTML = this.currentLang.dataLegal.dataPrivacyBackBtn;
    }

    updateLegalNoticePage() {
        const backBtn = document.getElementById('back-btn-legal');
        backBtn.innerHTML = this.currentLang.dataLegal.dataPrivacyBackBtn;
        const legalNoticeHeading = document.getElementById('legal-notice-heading');
        legalNoticeHeading.innerHTML = this.currentLang.dataLegal.legalNoticeHeading;
    }

}
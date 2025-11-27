// *********************************************************************************************************************
// ****************************************** Bundle: src\pages\about\about.js *****************************************
// *********************************************************************************************************************
class About extends Content{
    constructor() {
        let idLangMap = new Map([
            ["about-text", () => languageManager.currentLang.dataLegal.aboutText]
        ])
        super(idLangMap, "about-page-about");
    }

    get html() {
        return `
        <div id="about-page-about" class="container-fluid pb-5 mb-5" style="max-width: 600px;">
            <h1 style="color: #ffc107">simpliPFy</h1>
        </div>
        `
    }

    setup() {
        /** @type  {HTMLTemplateElement} */
        let template = document.createElement("template");
        template.innerHTML = this.html.trim();

        /** @type {HTMLParagraphElement} */
        let paragraph = document.createElement("p");
        paragraph.id = "about-text";
        paragraph.innerHTML = languageManager.currentLang.dataLegal.aboutText;

        template.content.firstElementChild.appendChild(paragraph);

        return template.content.firstElementChild;
    }

    updateColor() {
        /** @type {HTMLDivElement} */
        let about = document.getElementById(this.mainID);
        about.style.color = colors.currentForeground;
        about.style.backgroundColor = colors.currentBsBackground;
        /** @type {HTMLHeadingElement} */
        let aboutHeading = about.querySelector('h1');
        aboutHeading.style.color = colors.currentHeadingsForeground;
        aboutHeading.style.backgroundColor = colors.currentBsBackground;
        /** @type {HTMLHeadingElement} */
        let libsHeading = about.querySelector('h3');
        libsHeading.style.color = colors.currentForeground;
        libsHeading.style.backgroundColor = colors.currentBsBackground;
        this.#changeListColor();

        /** @type {HTMLParagraphElement} */
        const aboutText = document.getElementById("about-text");
        aboutText.style.color = colors.currentForeground;
    }

    afterPyodideLoaded() {

    }

    #changeListColor(){
        let usedLibs = document.getElementById(this.mainID).querySelector("ul");
        if (usedLibs) {
            usedLibs.style.color = colors.currentForeground;
            usedLibs.style.backgroundColor = colors.currentBsBackground;
        }
    }

}

// *********************************************************************************************************************
// ****************************************** Bundle: src\pages\about\news.js ******************************************
// *********************************************************************************************************************
class News extends Content{
    constructor() {
        let idLangMap = new Map([
            ["news-heading", () => languageManager.currentLang.newsPage.newsHeading]
        ])
        super(idLangMap, "about-page-news");
    }

    get html(){
        return `
        <div id="about-page-news" class="container-fluid pb-5 mb-5" style="max-width: 600px;">
            <h1 style="color: #ffc107" id="news-heading" class="mt-5">${languageManager.currentLang.newsPage.newsHeading}</h1>
        </div>
        `;
    }

    setup() {
        const newsText = document.createElement("div");
        newsText.id = "news-text";
        newsText.innerHTML = "";

        let table = document.createElement("table");
        table.classList.add("table");
        table.classList.add("table-dark");

        let tbody = document.createElement("tbody");
        for (let [i, news] of languageManager.currentLang.newsPage.newsList.entries()) {
            let date = news.date;
            let dateId = `news-date-${i}`;
            let feature = news.text;
            let featureId = `news-feature-${i}`;

            let tr = document.createElement("tr");
            let tdDate = document.createElement("td");
            tdDate.innerHTML = date;
            tdDate.id = dateId;
            tdDate.style.whiteSpace = "nowrap";
            tdDate.style.textAlign = "left";
            tdDate.style.verticalAlign = "top";
            let tdFeature = document.createElement("td");
            tdFeature.innerHTML = feature;
            tdFeature.id = featureId;
            tdFeature.style.textAlign = "left";
            tdFeature.style.verticalAlign = "top";
            tdFeature.style.whiteSpace = "pre-wrap"; // allows \n in text
            tr.appendChild(tdDate);
            tr.appendChild(tdFeature);
            tbody.appendChild(tr);
        }
        table.appendChild(tbody);
        newsText.appendChild(table);

        let template = document.createElement("template");
        template.innerHTML = this.html.trim();

        const news = template.content.firstElementChild;
        news.appendChild(newsText);

        return news;
    }

    updateLang() {
        super.updateLang();

        for (let [i, news] of languageManager.currentLang.newsPage.newsList.entries()) {
            let date = news.date;
            let feature = news.text;

            let tdDate = document.getElementById(`news-date-${i}`);
            let tdFeature = document.getElementById(`news-feature-${i}`);
            tdDate.innerHTML = date;
            tdFeature.innerHTML = feature;
        }
    }

    updateColor() {
        /** @type {HTMLElement} */
        let heading = document.getElementById("news-heading");
        heading.style.color = colors.currentHeadingsForeground;
        heading.style.background = colors.currentBsBackground;

        /** @type {HTMLTableElement} */
        const table = document.getElementById(this.mainID).querySelector(".table");
        updateBsClassesTo(colors.currentBsColorScheme, "table", table);
    }

    addEventListeners() {

    }

    afterPyodideLoaded() {

    }

}

// *********************************************************************************************************************
// **************************************** Bundle: src\pages\about\aboutPage.js ***************************************
// *********************************************************************************************************************
/**
 * Displays news and some information about the project
 * @extends Page
 */
class AboutPage extends Page{
    constructor() {
        let content = {
            about: new About(),
            news: new News(),
        }
        // <pageName>-page-container (id of div on index.htlm)
        super(content, "about-page-container", "AboutPage");
    }

    setup() {
        if (!super.beforeSetup()) return;
        let page = document.getElementById(this.id)

        page.appendChild(this.content.about.setup());
        page.appendChild(this.content.news.setup());

        super.afterSetup();
    }
}


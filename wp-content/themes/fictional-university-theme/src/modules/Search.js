import axios from 'axios';

class Search {
    // 1. Properties
    constructor() {
        this.addSearchHTML();
        this.openButton = document.querySelector('.search-trigger');
        this.closeButton = document.querySelector('.search-overlay__close');
        this.searchOverlay = document.querySelector('.search-overlay');
        this.searchField = document.getElementById('search-term');
        this.resultsDiv = document.getElementById('search-overlay__results');
        this.isOverlayOpen = false;
        this.isSpinnerVisible = false;
        this.previousSeachedValue;
        this.typingTimer;
        this.events();
    }

    // 2. Events
    events() {
        this.openButton.addEventListener('click', () => this.openOverlay());
        this.closeButton.addEventListener('click', () => this.closeOverlay());

        // press S, avoid triggering while use is typing
        document.addEventListener('keydown', (e) => {
            const isTyping =
                e.target.matches('input, textarea, select') || e.target.isContentEditable;

            if (e.key.toLowerCase() === 's' && !isTyping && !this.isOverlayOpen) {
                this.openOverlay();
            }
        });

        // close hitting Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOverlayOpen) {
                this.closeOverlay();
            }
        });

        this.searchField.addEventListener('keyup', (e) => {
            this.typingLogic();
        });
    }

    // 3. Methods
    typingLogic() {
        // check search input value is the the same on previous typed searched value, this matters when user uses arrow keys, tab, and so on other than letters
        if (this.searchField.value != this.previousSeachedValue) {
            // resets timer, to only have 1 timer at time
            clearTimeout(this.typingTimer);

            // check search input empty or users delete the searched value or hit backspace
            if (this.searchField.value) {
                if (!this.isSpinnerVisible) {
                    this.resultsDiv.innerHTML = '<div class="spinner-loader"></div>';
                    this.isSpinnerVisible = true;
                }
                // set timer after 2sec to get result and set previous typed searched value to a variable, this will help us when users press arrow keys and so on
                this.typingTimer = setTimeout(() => {
                    this.getResults();
                    this.previousSeachedValue = this.searchField.value;
                }, 750);
            } else {
                this.resultsDiv.innerHTML = '';
                this.isSpinnerVisible = false;
            }
        }
    }

    async getResults() {
        try {
            const response = await axios.get(
                universityData.root_url +
                    '/wp-json/university/v1/search?term=' +
                    this.searchField.value,
            );
            const results = response.data;

            this.resultsDiv.innerHTML = `
                <div class="row">
                    <div class="one-third">
                        <h2 class="search-overlay__section-title">General Information</h2>
                        ${results.generalInfo.length ? '<ul class="link-list min-list">' : '<p>No general information matches that search.</p>'}
                        ${results.generalInfo.map((item) => `<li><a href="${item.permalink}">${item.title}</a> ${item.type == 'post' ? `by ${item.authorName}` : ''}</li>`).join('')}
                        ${results.generalInfo.length ? '</ul>' : ''}
                    </div>
                </div>
                <div class="row">
                    <div class="one-third">
                        <h2 class="search-overlay__section-title">Programs</h2>
                        ${results.programs.length ? `<ul class="link-list min-list">` : `<p>No programs match that search. <a href=${universityData.root_url}/programs/>View all programs</a></p>`}
                        ${results.programs.map((item) => `<li"><a href="${item.permalink}">${item.title}</a></li>`).join('')}
                        ${results.programs.length ? '</ul>' : ''}

                        <h2 class="search-overlay__section-title">Professors</h2>
                        ${results.professors.length ? '<ul class="professor-cards">' : `<p>No professors match that search. <a href=${universityData.root_url}/professors/>View all professors</a></p>`}
                        ${results.professors
                            .map(
                                (item) => `
                            <li class="professor-card__list-item">
                                <a class="professor-card" href="${item.permalink}">
                                    <img class="professor-card__image" src="${item.photo}" alt="${item.photo_alt}">
                                    <span class="professor-card__name">${item.title}</span>
                                </a>
                            </li>`,
                            )
                            .join('')}
                        ${results.professors.length ? '</ul>' : ''}
                    </div>
                </div>
                <div class="row">
                    <div class="one-third">
                        <h2 class="search-overlay__section-title">Locations</h2>
                        ${results.locations.length ? `<ul class="link-list min-list">` : `<p>No locations match that search. <a href=${universityData.root_url}/locations/>View all locations</a></p>`}
                        ${results.locations.map((item) => `<li><a href="${item.permalink}">${item.title}</a></li>`).join('')}
                        ${results.locations.length ? '</ul>' : ''}

                        <h2 class="search-overlay__section-title">Events</h2>
                        ${results.events.length ? '' : `<p>No events match that search. <a href=${universityData.root_url}/events/>View all events</a></p>`}
                        ${results.events
                            .map(
                                (item) => `
                                <div class="event-summary">
                                    <a class="event-summary__date event-summary__date t-center" href=${item.permalink}>
                                        <span class="event-summary__month">${item.month}</span>
                                        <span class="event-summary__day">${item.day}</span>
                                    </a>
                                    <div class="event-summary__content">
                                        <h5 class="event-summary__title headline headline--tiny">
                                            <a href=${item.permalink}>${item.title}</a>
                                        </h5>
                                        ${item.exerpt ? item.exerpt : item.description.slice(0, 60) + '...'}
                                        <a href=${item.permalink} class="nu gray">Read more</a>
                                    </div>
                                </div>`,
                            )
                            .join('')}
                    </div>
                </div>`;

            this.isSpinnerVisible = false;
        } catch (error) {
            console.error('Error fetching search results:', error);
        }
    }

    openOverlay() {
        this.searchOverlay.classList.add('search-overlay--active');
        document.body.classList.add('body-no-scroll');
        this.searchField.value = '';
        setTimeout(() => this.searchField.focus(), 301);
        this.isOverlayOpen = true;
    }

    closeOverlay() {
        this.searchOverlay.classList.remove('search-overlay--active');
        this.searchField.value = '';
        document.body.classList.remove('body-no-scroll');
        this.isOverlayOpen = false;
    }

    addSearchHTML() {
        document.body.insertAdjacentHTML(
            'beforeend',
            `
            <div class="search-overlay">
                <div class="search-overlay__top">
                    <div class="container">
                        <i class="fa fa-search search-overlay__icon" aria-hidden="true"></i>
                        <input type="text" class="search-term" placeholder="What are you looking for?" id="search-term">
                        <i class="fa fa-window-close search-overlay__close" aria-hidden="true"></i>
                    </div>
                </div>

                <div class="container">
                    <div id="search-overlay__results"></div>
                </div>
            </div>`,
        );
    }
}

export default Search;

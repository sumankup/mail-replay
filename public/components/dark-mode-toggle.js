// Dark Mode Toggle Component
class DarkModeToggle extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.render();
    }

    connectedCallback() {
        this.setupEventListeners();
        this.applyInitialTheme();
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                .theme-toggle {
                    display: flex;
                    align-items: center;
                    cursor: pointer;
                    padding: 5px 10px;
                    border-radius: 20px;
                    background: var(--header-bg, #fff);
                    border: 1px solid var(--input-border, #e0e0e0);
                    transition: all 0.3s ease;
                    margin-left: 10px;
                }
                
                .theme-toggle:hover {
                    transform: translateY(-2px);
                }
                
                .theme-toggle i {
                    font-size: 1.2rem;
                    color: var(--primary-color, #4ECDC4);
                    transition: color 0.3s ease;
                }
                
                .theme-toggle .moon {
                    display: block;
                }
                
                .theme-toggle .sun {
                    display: none;
                }
                
                :host([dark]) .theme-toggle .moon {
                    display: none;
                }
                
                :host([dark]) .theme-toggle .sun {
                    display: block;
                    color: #FFD700;
                }
            </style>
            <div class="theme-toggle" title="Toggle dark mode">
                <i class="fas fa-moon moon"></i>
                <i class="fas fa-sun sun"></i>
            </div>
        `;
    }

    setupEventListeners() {
        const toggle = this.shadowRoot.querySelector('.theme-toggle');
        toggle.addEventListener('click', () => this.toggleTheme());
    }

    applyInitialTheme() {
        // Check if user preference exists in localStorage
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            this.setAttribute('dark', '');
        } else {
            document.documentElement.removeAttribute('data-theme');
            this.removeAttribute('dark');
        }
    }

    toggleTheme() {
        if (document.documentElement.getAttribute('data-theme') === 'dark') {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            this.removeAttribute('dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            this.setAttribute('dark', '');
        }
    }
}

customElements.define('dark-mode-toggle', DarkModeToggle);
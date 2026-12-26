/* Main Application Entry Point */
import { initI18n } from './i18n.js';
import { initNavigation } from './navigation.js';
import { initInteractions } from './interactions.js';
import { initContact } from './contact.js';

document.documentElement.classList.add('js');

initI18n();
initNavigation();
initInteractions();
initContact();

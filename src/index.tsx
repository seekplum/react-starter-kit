import * as React from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';
import styles from './index.scss';
import { sessionStore } from './store/session';

sessionStore.init().then(() => {
    const el = document.createElement('div');
    el.className = styles.root;
    // eslint-disable-next-line unicorn/prefer-dom-node-append
    document.body?.appendChild(el) || document.documentElement?.append(el);
    createRoot(el).render(<App />);
});

import * as React from 'react';
import { Route, Router, Switch } from 'react-router-dom';
import { ROUTER } from '~/layouts/constants';

import { LoginLayout, MainLayout } from './layouts';
import SudoKuPage from './pages/sudoku';
import { historyStore } from './store/history';

export const App: React.FC = function () {
    return (
        <Router history={historyStore}>
            <Switch>
                <Route path={ROUTER.LOGIN} exact>
                    <LoginLayout />
                </Route>
                <Route path="/sudoku">
                    <SudoKuPage />
                </Route>
                <Route path="/">
                    <MainLayout />
                </Route>
            </Switch>
        </Router>
    );
};

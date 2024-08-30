import { Flex } from 'antd';
import { Observer } from 'mobx-react-lite';
import * as React from 'react';
import { Redirect, Route, Switch } from 'react-router';
import { Div } from '~/components';
import { ROUTER } from '~/layouts/constants';
import Home from '~/pages/home';
import { sessionStore } from '~/store/session';

import styles from './MainLayout.scss';

export const MainLayout: React.FC = function () {
    return (
        <Observer>
            {() => {
                if (!sessionStore.isLoggedIn) {
                    const queryParams = new URLSearchParams();
                    queryParams.set('redirect', `${location.pathname}${location.search}`);
                    const redirectPath = `${ROUTER.LOGIN}?${queryParams.toString()}`;
                    return <Redirect to={redirectPath} />;
                }
                return (
                    <Div>
                        <Flex className={styles.content}>
                            <Flex vertical className={styles.contentWrapper}>
                                <Switch>
                                    <Route path="/" exact>
                                        <Redirect to={ROUTER.HOME} />
                                    </Route>
                                    <Route path={ROUTER.HOME} exact>
                                        <Home />
                                    </Route>
                                    <Redirect path="*" to="/" />
                                </Switch>
                            </Flex>
                        </Flex>
                    </Div>
                );
            }}
        </Observer>
    );
};

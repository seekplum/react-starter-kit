import { Button, Flex, Typography } from 'antd';
import { Observer } from 'mobx-react-lite';
import * as React from 'react';
import { sessionStore } from '~/store/session';

import styles from './index.scss';

export default function Home() {
    return (
        <Observer>
            {() => {
                return (
                    <Flex vertical className={styles.container}>
                        <Typography.Title level={2}>
                            Hello {sessionStore.user?.name || 'Guest'}!
                        </Typography.Title>
                        <Button type="primary" onClick={() => sessionStore.logout()}>
                            Logout
                        </Button>
                    </Flex>
                );
            }}
        </Observer>
    );
}

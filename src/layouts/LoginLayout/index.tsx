import { Button, Flex, Input, Typography } from 'antd';
import { observer } from 'mobx-react-lite';
import * as React from 'react';

import styles from './index.scss';
import vm from './index.vm';

export const LoginLayout: React.FC = observer(() => {
    const renderLoginBody = () => {
        return (
            <Flex className={styles.loginBody} justify="center">
                <Flex vertical className={styles.loginContainer} align="center" gap={8}>
                    <Typography.Title level={3}>账号登录</Typography.Title>
                    <Input
                        status={vm.errInput === 'mobile' ? 'error' : undefined}
                        className={styles.input}
                        value={vm.mobile}
                        onChange={(e) => vm.handleMobileChange(e.target.value)}
                        placeholder="手机号码"
                    />
                    <Input
                        status={vm.errInput === 'code' ? 'error' : undefined}
                        className={styles.input}
                        value={vm.verifyCode}
                        onChange={(e) => vm.handleVerifyCodeChange(e.target.value)}
                        placeholder="验证码"
                        suffix={
                            <Typography.Text
                                className={
                                    vm.sendCoolDown <= 0
                                        ? styles.sendMsgCode
                                        : styles.sendMsgCodeCoolDown
                                }
                                onClick={vm.sendCoolDown <= 0 ? vm.handleSendMsgCode : undefined}
                            >
                                {vm.getMsgSendText()}
                            </Typography.Text>
                        }
                    />

                    <Flex className={styles.verifyCodeHintRow}>
                        <Typography.Text className={styles.errMsg} type="danger">
                            {vm.errMsg}
                        </Typography.Text>
                    </Flex>
                    <Button
                        type="primary"
                        onClick={vm.mobile && vm.verifyCode ? vm.handleVerifyCode : undefined}
                        className={
                            vm.mobile && vm.verifyCode ? styles.loginBtn : styles.disabledLoginBtn
                        }
                    >
                        登录
                    </Button>
                </Flex>
            </Flex>
        );
    };

    return (
        <Flex vertical className={styles.loginLayout}>
            {renderLoginBody()}
        </Flex>
    );
});

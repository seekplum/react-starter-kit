import { AxiosError } from 'axios';
import { makeAutoObservable } from 'mobx';
import api from '~/api';
import { VERIFY_CODE_TYPE } from '~/common/constants';
import { ROUTER } from '~/layouts/constants';
import { historyStore } from '~/store/history';
import { sessionStore } from '~/store/session';

const SEND_INTERVAL = 60; // 验证码发送间隔

const isMobile = (mobile: string): boolean => {
    return /^1[3-9]\d{9}$/.test(mobile);
};

export class LoginLayoutVM {
    constructor() {
        makeAutoObservable(this);
    }

    hasSendCode: boolean = false;
    mobile: string = '';
    verifyCode: string = '';
    sendCoolDown: number = 0;
    errMsg: string = '';
    errInput: 'mobile' | 'code' | null = null;
    sendCDTimer: NodeJS.Timeout | null = null;
    redirect: string = '';

    clearStatus = (): void => {
        this.mobile = '';
        this.verifyCode = '';
        this.sendCoolDown = 0;
        this.errMsg = '';
        this.errInput = null;
        if (this.sendCDTimer) {
            clearInterval(this.sendCDTimer);
            this.sendCDTimer = null;
        }
    };

    handleMobileChange = (val: typeof this.mobile): void => {
        if (val && !/\d+$/.test(val)) return;
        this.mobile = val;
        if (this.errInput === 'mobile') {
            this.handleErrMsgChange('', null);
        }
    };

    handleVerifyCodeChange = (val: typeof this.verifyCode): void => {
        if (val && !/\d+$/.test(val)) return;
        this.verifyCode = val;
        if (this.errInput === 'code') {
            this.handleErrMsgChange('', null);
        }
    };

    handleErrMsgChange = (val: typeof this.errMsg, errInput: typeof this.errInput): void => {
        this.errMsg = val;
        this.errInput = errInput;
    };

    checkMobile = (): boolean => {
        if (!this.mobile) {
            this.handleErrMsgChange('请输入手机号', 'mobile');
            return false;
        }
        if (!isMobile(this.mobile)) {
            this.handleErrMsgChange('请输入正确的手机号', 'mobile');
            return false;
        }
        return true;
    };

    checkCode = (): boolean => {
        if (!/^[1-9]\d{3}$/.test(this.verifyCode)) {
            this.handleErrMsgChange('请输入4位数字验证码', 'code');
            return false;
        }
        return true;
    };

    handleSendMsgCode = async (): Promise<void> => {
        if (!this.checkMobile()) return;
        if (this.sendCDTimer) return;
        try {
            await api.user.loginCode({
                mobile: this.mobile,
                verify_type: VERIFY_CODE_TYPE.SELLER_LOGIN,
            });
        } catch (error) {
            if (error instanceof AxiosError) {
                this.handleErrMsgChange(error.response?.data.data.errorMessage, 'mobile');
            }
            this.handleErrMsgChange((error as API.DataStruct<string>).errorMessage || '', 'mobile');
            return;
        }
        this.hasSendCode = true;
        this.sendCoolDown = SEND_INTERVAL;
        this.sendCDTimer = setInterval(() => {
            if (this.sendCoolDown <= 0) {
                if (this.sendCDTimer) {
                    clearInterval(this.sendCDTimer);
                    this.sendCDTimer = null;
                }
                return;
            }
            this.sendCoolDown -= 1;
        }, 1001);
    };

    handleVerifyCode = async (): Promise<void> => {
        if (!this.checkMobile()) return;
        if (!this.checkCode()) return;
        try {
            await api.user.loginVerify({
                mobile: this.mobile,
                code: this.verifyCode,
                verify_type: VERIFY_CODE_TYPE.SELLER_LOGIN,
            });
        } catch (error) {
            if (error instanceof AxiosError) {
                this.handleErrMsgChange(error.response?.data.data.errorMessage, 'code');
            }
            this.handleErrMsgChange((error as API.DataStruct<string>).errorMessage || '', 'code');
            return;
        }
        sessionStore.init().then(() => {
            this.clearStatus();
            historyStore.push(this.redirect || ROUTER.HOME);
        });
    };

    getMsgSendText = (): string => {
        if (!this.sendCoolDown) {
            if (this.hasSendCode) return '重新发送';
            return '发送验证码';
        }
        return `${this.sendCoolDown}s`;
    };
}

const vm = new LoginLayoutVM();
export default vm;

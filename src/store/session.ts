import { action, computed, makeAutoObservable } from 'mobx';
import api from '~/api';

import { historyStore } from './history';

export class SessionStore {
    user?: API.User.UserInfo;
    name: string = '';

    constructor() {
        makeAutoObservable(this);
    }

    get isLoggedIn(): boolean {
        return this.user != null;
    }

    @action
    logout = (): void => {
        this.user = undefined;
        api.user.logout();
        historyStore.push('/');
    };

    // 处理掉登录以后的逻辑
    @action
    authFailed = (): void => {
        this.user = undefined;
    };

    login = async (): Promise<void> => {
        historyStore.push('/');
    };

    async init(): Promise<void> {
        try {
            const { data } = await api.user.me();
            this.user = data;
        } catch {
            this.authFailed();
        }
    }

    @computed
    get isStaff(): boolean {
        return !!this.user?.is_staff;
    }
}

export const sessionStore = new SessionStore();

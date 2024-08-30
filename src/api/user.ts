import request from '~/common/request';

export const loginCode = (params: API.User.LoginParams) => {
    return request.post('/user/login_code', params, {
        headers: {
            Silence: 'true',
        },
    });
};

export const loginVerify = (params: API.User.LoginVerifyParams) => {
    return request.post('/user/login_verify', params, {
        headers: {
            Silence: 'true',
        },
    });
};

export const me = (): API.ApiResponse<API.User.UserInfo> => {
    return request.get('/user/me', {
        headers: {
            Silence: 'true',
        },
    });
};

export const logout = () => {
    return request.post('/user/logout');
};

import request from '~/common/request';

export const allShops = (): API.ApiResponse<API.Staff.User.SearchShopResult> => {
    return request.post('/staff/user/all_shops');
};

export const createUser = (params: API.Staff.User.CreateUserParams) => {
    return request.post('/staff/user/create', params);
};

export const genSign = (params: API.Staff.User.GenSignParams) => {
    return request.post('/staff/user/gen/sign', params);
};

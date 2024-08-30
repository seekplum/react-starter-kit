import { message as AntdMessage } from 'antd';
import Axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';

const BASE_URL = '/api';

const request = Axios.create({
    // const install = (request: AxiosInstance) => {
    baseURL: BASE_URL, //   request.interceptors.response.use(
    timeout: 10000, //     async ({ data, config }) => {
});

const install = (request: AxiosInstance) => {
    request.interceptors.response.use(
        async ({ data, config }) => {
            if (data.success) {
                return data;
            }
            if (config.headers.has('Silence')) {
                throw data;
            }
            if (data.errorCode && data.errorCode !== -401) {
                AntdMessage.open({
                    type: 'error',
                    content: data.msg || data.errorMessage || 'Unknown Error',
                });
                throw data;
            }
            throw data;
        },
        async (error) => {
            if (!error.config.headers.has('Silence')) {
                AntdMessage.open({
                    type: 'error',
                    content: error.message || 'Unknown Error',
                });
                throw error;
            }
            throw error;
        },
    );
};

if (__MOCK__) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    require('./request-mock').initMock();
}

install(request);

export async function axiosRequest<RespInterface = any>(
    option: AxiosRequestConfig,
    silence = false,
): Promise<RespInterface> {
    const resp = await Axios.request(option);
    if (resp.status !== 200 || !resp.data.success) {
        // eslint-disable-next-line no-empty
        if (resp.data.errorCode === -401) {
        } else {
            !silence &&
                AntdMessage.open({
                    type: 'error',
                    content: resp.data.msg || resp.data.errorMessage || '参数校验错误',
                });
        }
        throw resp.data;
    }
    return resp.data;
}

export async function get<RespInterface = any>(
    url: string,
    option?: AxiosRequestConfig,
    silence = false,
): Promise<RespInterface> {
    return axiosRequest(
        {
            ...option,
            url: BASE_URL + url,
            method: 'GET',
        },
        silence,
    );
}

export async function del(
    url: string,
    option?: AxiosRequestConfig,
    silence = false,
): Promise<void> {
    return axiosRequest<void>(
        {
            ...option,
            url: BASE_URL + url,
            method: 'DELETE',
        },
        silence,
    );
}

export async function post<RespInterface = any, BodyType = Record<string, unknown>>(
    url: string,
    data: BodyType,
    option?: AxiosRequestConfig,
    silence = false,
): Promise<RespInterface> {
    return axiosRequest(
        {
            ...option,
            url: BASE_URL + url,
            data,
            method: 'POST',
        },
        silence,
    );
}

export async function patch<BodyType>(
    url: string,
    data: BodyType,
    option?: AxiosRequestConfig,
    silence = false,
): Promise<void> {
    return axiosRequest(
        {
            ...option,
            url: BASE_URL + url,
            data,
            method: 'PATCH',
        },
        silence,
    );
}

export async function put<BodyType>(
    url: string,
    data: BodyType,
    option?: AxiosRequestConfig,
    silence = false,
): Promise<void> {
    return axiosRequest(
        {
            ...option,
            url: BASE_URL + url,
            data,
            method: 'PUT',
        },
        silence,
    );
}

export default request;

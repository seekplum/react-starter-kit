import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';

export function initMock(axios: AxiosInstance): void {
    const mock = new MockAdapter(axios, {
        onNoMatch: 'passthrough',
    });

    mock.onGet('/api/me').reply(200, {
        name: 'Me',
    });
    mock.onPost('/api/login').reply(200, {
        name: 'Me',
    });
}

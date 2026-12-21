import { AxiosError } from 'axios';
import { useAuthStore } from '@/stores/authStore';
import { api } from './apiClient';

const USER = { _id: 'user-1', name: 'Test Customer', role: 'customer' };
const NEW_SESSION = { user: USER, accessToken: 'new-token' };

/**
 * Stands in for the network. `handler(config)` returns `[status, body]` for
 * each request, and every request that was sent is recorded in `requests`.
 */
function fakeServer(handler) {
  const requests = [];

  api.defaults.adapter = async (config) => {
    requests.push({
      method: config.method,
      url: config.url,
      token: config.headers.Authorization,
    });

    const [status, data] = handler(config);
    const response = { status, statusText: '', data, headers: {}, config };

    if (status >= 400) throw new AxiosError('Request failed', null, config, null, response);
    return response;
  };

  return requests;
}

const refreshCalls = (requests) => requests.filter((request) => request.url === '/auth/refresh');

describe('api client', () => {
  beforeEach(() => {
    useAuthStore.getState().setSession({ user: USER, accessToken: 'old-token' });
  });

  it('sends the access token with every request', async () => {
    const requests = fakeServer(() => [200, { success: true, data: [] }]);

    await api.get('/orders');

    expect(requests[0].token).toBe('Bearer old-token');
  });

  it('refreshes the session and repeats the request when the access token has expired', async () => {
    const requests = fakeServer((config) => {
      if (config.url === '/auth/refresh') return [200, { success: true, data: NEW_SESSION }];
      const tokenIsFresh = config.headers.Authorization === 'Bearer new-token';
      return tokenIsFresh ? [200, { success: true, data: ['order'] }] : [401, {}];
    });

    const response = await api.get('/orders');

    expect(response.data.data).toEqual(['order']);
    expect(requests.map((request) => request.url)).toEqual(['/orders', '/auth/refresh', '/orders']);
    expect(useAuthStore.getState().accessToken).toBe('new-token');
  });

  it('uses a single refresh for requests that fail at the same moment', async () => {
    const requests = fakeServer((config) => {
      if (config.url === '/auth/refresh') return [200, { success: true, data: NEW_SESSION }];
      return config.headers.Authorization === 'Bearer new-token'
        ? [200, { data: 'ok' }]
        : [401, {}];
    });

    await Promise.all([api.get('/orders'), api.get('/cart'), api.get('/users/me')]);

    expect(refreshCalls(requests)).toHaveLength(1);
  });

  it('signs the user out when the session cannot be refreshed', async () => {
    const requests = fakeServer(() => [401, { message: 'Session expired' }]);

    await expect(api.get('/orders')).rejects.toMatchObject({ response: { status: 401 } });

    expect(refreshCalls(requests)).toHaveLength(1);
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('retries a request only once', async () => {
    const requests = fakeServer((config) =>
      config.url === '/auth/refresh' ? [200, { success: true, data: NEW_SESSION }] : [401, {}],
    );

    await expect(api.get('/orders')).rejects.toMatchObject({ response: { status: 401 } });

    expect(requests.map((request) => request.url)).toEqual(['/orders', '/auth/refresh', '/orders']);
  });

  it('does not refresh after a wrong password: that 401 is the real answer', async () => {
    const requests = fakeServer(() => [401, { message: 'Invalid email or password' }]);

    await expect(api.post('/auth/login', {})).rejects.toMatchObject({
      response: { data: { message: 'Invalid email or password' } },
    });

    expect(refreshCalls(requests)).toHaveLength(0);
  });
});

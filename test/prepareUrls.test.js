jest.mock('os', () => ({ networkInterfaces: jest.fn(() => ({})) }));

const os = require('os');
const prepareUrls = require('../prepareUrls');
const options = { protocol: 'http', host: '0.0.0.0', port: 3000 };

it('uses an interface that became available after the module loaded', () => {
  os.networkInterfaces.mockReturnValue({ eth0: [{ family: 'IPv4', address: '192.168.0.10' }] });
  expect(prepareUrls(options)).toEqual({
    ip: '192.168.0.10',
    localUrl: 'http://localhost:3000/',
    lanUrl: 'http://192.168.0.10:3000/',
  });
});

it('updates the LAN URL when switching networks and falls back when offline', () => {
  os.networkInterfaces
    .mockReturnValueOnce({ eth0: [{ family: 'IPv4', address: '192.168.0.10' }] })
    .mockReturnValueOnce({ wlan0: [{ family: 'IPv4', address: '192.168.1.10' }] })
    .mockReturnValueOnce({});
  expect(prepareUrls(options).lanUrl).toBe('http://192.168.0.10:3000/');
  expect(prepareUrls(options).lanUrl).toBe('http://192.168.1.10:3000/');
  expect(prepareUrls(options).lanUrl).toBe('http://127.0.0.1:3000/');
});

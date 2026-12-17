import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '15s', target: 50 },  // Beban rendah: 50 user
    { duration: '15s', target: 100 }, // Beban sedang: 100 user
    { duration: '15s', target: 200 }, // Beban tinggi: 200 user
  ],
};

export default function () {
  const res = http.get('http://100.124.115.43:3002/health');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}

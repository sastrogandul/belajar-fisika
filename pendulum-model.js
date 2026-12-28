/* Pure nonlinear pendulum model; radians and SI units internally. */
(function (root) {
  const g = 9.81;
  function period(length, amplitude) {
    let a = 1, b = Math.cos(amplitude / 2);
    for (let i = 0; i < 20 && Math.abs(a - b) > 1e-15; i++) {
      const next = (a + b) / 2; b = Math.sqrt(a * b); a = next;
    }
    return 2 * Math.PI * Math.sqrt(length / g) / a;
  }
  function step(theta, omega, dt, length) {
    const accel = t => -g / length * Math.sin(t);
    const a1 = omega, b1 = accel(theta);
    const a2 = omega + dt * b1 / 2, b2 = accel(theta + dt * a1 / 2);
    const a3 = omega + dt * b2 / 2, b3 = accel(theta + dt * a2 / 2);
    const a4 = omega + dt * b3, b4 = accel(theta + dt * a3);
    return [theta + dt * (a1 + 2*a2 + 2*a3 + a4) / 6, omega + dt * (b1 + 2*b2 + 2*b3 + b4) / 6];
  }
  function trajectory(length, degrees) {
    const amplitude = degrees * Math.PI / 180, T = period(length, amplitude), duration = 2 * T;
    const count = Math.ceil(duration * 300), dt = duration / count;
    const samples = [{t:0,theta:amplitude,omega:0}];
    let theta = amplitude, omega = 0;
    for (let i = 1; i <= count; i++) {
      [theta, omega] = step(theta, omega, dt, length);
      samples.push({t:i*dt,theta,omega});
    }
    return {length, amplitude, T, duration, dt, samples};
  }
  function stateAt(data, t) {
    const pos = Math.max(0, Math.min(t / data.dt, data.samples.length - 1));
    const i = Math.min(Math.floor(pos), data.samples.length - 2), u = pos - i;
    const a = data.samples[i], b = data.samples[i+1];
    return {t,theta:a.theta+(b.theta-a.theta)*u,omega:a.omega+(b.omega-a.omega)*u};
  }
  const model = {g,period,step,trajectory,stateAt};
  if (typeof module !== 'undefined' && module.exports) module.exports = model;
  else root.PendulumModel = model;
})(typeof window !== 'undefined' ? window : globalThis);

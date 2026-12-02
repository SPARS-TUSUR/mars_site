(() => {
  const formulas = new Map([
    ['Uист = R·i + L·di/dt + Uc;  i = C·dUc/dt', String.raw`\begin{aligned}U_{\text{ист}} &= R\,i + L\,\frac{\mathrm{d}i}{\mathrm{d}t} + U_C \\ i &= C\,\frac{\mathrm{d}U_C}{\mathrm{d}t}\end{aligned}`],
    ['e(t) = r(t) − y(t);  u(t) = Kp·e(t) + Ki·∫e(t)dt + Kd·de/dt', String.raw`\begin{aligned}e(t) &= r(t)-y(t) \\ u(t) &= K_p\,e(t)+K_i\!\int e(t)\,\mathrm{d}t+K_d\,\frac{\mathrm{d}e}{\mathrm{d}t}\end{aligned}`],
    ['Фазовый график: X = x(t),  Y = v(t)', String.raw`X=x(t),\qquad Y=v(t)`],
    ['dm/dt = ṁвх − ṁвых;  для постоянных ρ и A: dh/dt = (ṁвх − ṁвых)/(ρ·A)', String.raw`\begin{aligned}\frac{\mathrm{d}m}{\mathrm{d}t} &= \dot m_{\text{вх}}-\dot m_{\text{вых}} \\ \frac{\mathrm{d}h}{\mathrm{d}t} &= \frac{\dot m_{\text{вх}}-\dot m_{\text{вых}}}{\rho\,A}\quad(\rho,A=\mathrm{const})\end{aligned}`],
  ]);
  window.marsMath = {
    tex: text => formulas.get(text.trim()) || (text.trim().startsWith('$$') && text.trim().endsWith('$$') ? text.trim().slice(2, -2) : text),
    render: element => {
      const text = element.dataset.tex ?? element.textContent.trim();
      const tex = element.hasAttribute('data-tex') ? window.marsMath.tex(text) : formulas.get(text) || (text.startsWith('$$') && text.endsWith('$$') ? text.slice(2, -2) : null);
      if (!tex || !window.katex) return;
      try {
        element.innerHTML = window.katex.renderToString(tex, { displayMode: true, throwOnError: true, trust: false, maxExpand: 1000, maxSize: 20 });
        element.classList.add('math-formula');
      } catch (error) { element.textContent = text; element.dataset.mathError = 'true'; }
    },
  };
  document.querySelectorAll('.rich-content p, .example-detail__formula p, [data-tex]').forEach(window.marsMath.render);
})();

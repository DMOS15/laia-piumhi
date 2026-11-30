// Interações da interface: contadores animados, entrada escalonada, barra de marcas e botão "topo".
(function () {
	const reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	// Barra de marcas ganha sombra ao rolar + botão voltar ao topo.
	const barra = document.querySelector('.marca-bar');
	const topo = document.createElement('button');
	topo.className = 'topo-btn';
	topo.type = 'button';
	topo.setAttribute('aria-label', 'Voltar ao topo');
	topo.textContent = '↑';
	topo.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduz ? 'auto' : 'smooth' }));
	document.addEventListener('DOMContentLoaded', () => document.body.appendChild(topo));
	const aoRolar = () => {
		if (barra) barra.classList.toggle('rolou', window.scrollY > 8);
		topo.classList.toggle('visivel', window.scrollY > 500);
	};
	window.addEventListener('scroll', aoRolar, { passive: true });
	aoRolar();

	// Entrada escalonada: define --i nos filhos novos dos containers dinâmicos.
	function escalonar(container) {
		[...container.children].forEach((el, i) => el.style.setProperty('--i', Math.min(i, 14)));
	}
	['.cards-container', '#atividades-container', '#resultados-container', '.indicadores-dashboard'].forEach(seletor => {
		document.addEventListener('DOMContentLoaded', () => {
			const container = document.querySelector(seletor);
			if (!container) return;
			escalonar(container);
			new MutationObserver(() => escalonar(container)).observe(container, { childList: true });
		});
	});

	// Contadores animados nos indicadores da página inicial.
	function animarContador(el) {
		const alvo = parseInt(el.textContent.replace(/\D/g, ''), 10);
		if (reduz || Number.isNaN(alvo) || alvo === 0 || el.dataset.animando) return;
		const texto = el.textContent;
		el.dataset.animando = '1';
		const inicio = performance.now();
		const duracao = 900;
		const formatar = n => new Intl.NumberFormat('pt-BR').format(n);
		const passo = agora => {
			const t = Math.min((agora - inicio) / duracao, 1);
			const suave = 1 - Math.pow(1 - t, 3);
			el.textContent = formatar(Math.round(alvo * suave));
			if (t < 1) requestAnimationFrame(passo);
			else { el.textContent = texto; setTimeout(() => delete el.dataset.animando, 50); }
		};
		requestAnimationFrame(passo);
	}
	document.addEventListener('DOMContentLoaded', () => {
		document.querySelectorAll('.indicador strong').forEach(el => {
			new MutationObserver(() => {
				if (!el.dataset.animando) animarContador(el);
			}).observe(el, { childList: true, characterData: true, subtree: true });
		});
	});
})();

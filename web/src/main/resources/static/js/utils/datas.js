// Datas (o backend manda LocalDate "2026-10-21" e LocalDateTime "2026-10-21T14:30:05").
// Lidas à mão: new Date('2026-10-21') seria meia-noite UTC e mostraria o dia anterior no Brasil.

function partesData(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(iso ?? '');
    return m ? { ano: m[1], mes: m[2], dia: m[3], hora: m[4], minuto: m[5] } : null;
}

export function formatarData(iso) {
    const p = partesData(iso);
    return p ? `${p.dia}/${p.mes}/${p.ano}` : null;
}

export function formatarDataHora(iso) {
    const p = partesData(iso);
    if (!p) return null;
    return p.hora ? `${p.dia}/${p.mes}/${p.ano} · ${p.hora}:${p.minuto}` : `${p.dia}/${p.mes}/${p.ano}`;
}

// Data de hoje no formato do backend (LocalDate), no fuso do navegador
export function hojeIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Dias inteiros entre duas datas ISO (só a parte da data), positivo se 'ate' é depois de 'de'
export function diasEntre(de, ate) {
    const a = partesData(de);
    const b = partesData(ate);
    if (!a || !b) return null;
    return Math.round((Date.UTC(b.ano, b.mes - 1, b.dia) - Date.UTC(a.ano, a.mes - 1, a.dia)) / 86400000);
}

// "hoje", "ontem", "há 4 dias"
export function tempoDesde(iso) {
    const dias = diasEntre(iso, hojeIso());
    if (dias === null) return null;
    if (dias <= 0) return 'hoje';
    return dias === 1 ? 'ontem' : `há ${dias} dias`;
}

// "quarta-feira, 21 de outubro"
export function dataPorExtenso(data = new Date()) {
    return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(data);
}

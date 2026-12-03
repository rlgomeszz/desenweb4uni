// Lê um valor aninhado usando um caminho como "Categoria.nome".
function obterValor(objeto, caminho) {
  if (!objeto || !caminho) return undefined;
  return caminho.split('.').reduce((atual, chave) => (atual == null ? undefined : atual[chave]), objeto);
}

// Valor que o campo do formulário deve exibir: o que foi digitado, o do registro ou o padrão.
function valorDoCampo(registro, campo) {
  if (Object.prototype.hasOwnProperty.call(registro, campo.nome)) return registro[campo.nome];
  const valorDoRegistro = obterValor(registro, campo.caminho || campo.nome);
  if (valorDoRegistro !== undefined && valorDoRegistro !== null) return valorDoRegistro;
  if (!registro.id && campo.padrao !== undefined) {
    return typeof campo.padrao === 'function' ? campo.padrao() : campo.padrao;
  }
  return '';
}

function formatarData(textoIso) {
  if (!textoIso) return '—';
  const [ano, mes, dia] = String(textoIso).slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

module.exports = { obterValor, valorDoCampo, formatarData };

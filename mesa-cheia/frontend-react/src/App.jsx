import { useEffect, useMemo, useState } from 'react';

const URL_DA_API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function App() {
  const [alimentos, setAlimentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mensagemDeErro, setMensagemDeErro] = useState('');
  const [textoDaBusca, setTextoDaBusca] = useState('');

  useEffect(() => {
    async function buscarAlimentos() {
      try {
        const resposta = await fetch(`${URL_DA_API}/api/alimentos`);
        if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
        setAlimentos(await resposta.json());
      } catch (erro) {
        setMensagemDeErro('Não foi possível carregar os alimentos. Confira se o servidor está rodando.');
      } finally {
        setCarregando(false);
      }
    }
    buscarAlimentos();
  }, []);

  const alimentosFiltrados = useMemo(() => {
    const termo = textoDaBusca.trim().toLowerCase();
    if (!termo) return alimentos;
    return alimentos.filter((alimento) =>
      `${alimento.nome} ${alimento.Categoria?.nome ?? ''}`.toLowerCase().includes(termo));
  }, [alimentos, textoDaBusca]);

  return (
    <main className="pagina">
      <header className="cabecalho">
        <p className="marca">Mesa Cheia</p>
        <h1>Alimentos aceitos para doação</h1>
        <p className="subtitulo">Consulte o que as instituições recebem antes de separar uma doação.</p>
      </header>

      <label className="busca">
        <span>Buscar por nome ou categoria</span>
        <input
          type="search"
          value={textoDaBusca}
          onChange={(evento) => setTextoDaBusca(evento.target.value)}
          placeholder="Ex.: arroz, hortifrúti"
        />
      </label>

      {carregando && <p className="aviso">Carregando alimentos…</p>}
      {mensagemDeErro && <p className="aviso aviso-erro" role="alert">{mensagemDeErro}</p>}

      {!carregando && !mensagemDeErro && (
        <>
          <p className="contagem">{alimentosFiltrados.length} de {alimentos.length} alimentos</p>
          <div className="tabela-container">
            <table>
              <thead>
                <tr>
                  <th>Alimento</th>
                  <th>Categoria</th>
                  <th>Unidade</th>
                  <th>Perecível</th>
                </tr>
              </thead>
              <tbody>
                {alimentosFiltrados.length === 0 && (
                  <tr><td colSpan="4" className="vazio">Nenhum alimento encontrado para essa busca.</td></tr>
                )}
                {alimentosFiltrados.map((alimento) => (
                  <tr key={alimento.id}>
                    <td>{alimento.nome}</td>
                    <td>{alimento.Categoria?.nome ?? '—'}</td>
                    <td>{alimento.unidadeMedida}</td>
                    <td>
                      <span className={alimento.perecivel ? 'selo selo-alerta' : 'selo'}>
                        {alimento.perecivel ? 'Sim' : 'Não'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  );
}

import type { Id } from '../dados/tipos';
import { useDados } from '../estado/Dados';
import { enderecoObra, nomeMontador, porId } from '../estado/consultas';
import { ir, useComputador } from '../estado/uteis';
import { formatarData } from '../regras/datas';
import { itensDaObra, plural } from '../regras/exclusao';
import { linkMapa, linkTelefone, linkWhatsApp } from '../regras/mascaras';
import { Icone } from '../componentes/Icone';
import { Selo } from '../componentes/Selo';
import { Esqueleto, Vazio } from '../componentes/Estados';
import { useConfirmar } from '../componentes/Confirmar';
import { SecaoVisitas } from './obra/SecaoVisitas';
import { SecaoPendencias } from './obra/SecaoPendencias';
import { SecaoFotos } from './obra/SecaoFotos';

export function ObraDetalhe({ id }: { id: Id }) {
  const dados = useDados();
  const { obras, clientes, montadores, status, carregando, executar } = dados;
  const computador = useComputador();
  const confirmar = useConfirmar();
  const obra = porId(obras, id);

  if (carregando) return <div className="obra"><Esqueleto linhas={4} altura={120} /></div>;
  if (!obra) return <Vazio titulo="Obra não encontrada" texto="Ela pode ter sido excluída."><a className="botao" href="#/obras">Ver obras</a></Vazio>;

  const cliente = porId(clientes, obra.cliente_id);
  const endereco = enderecoObra(obra);

  const excluirObra = async () => {
    const itens = itensDaObra(obra.id, dados.visitas, dados.pendencias, dados.fotos);
    const ok = await confirmar({
      titulo: 'Excluir esta obra?',
      texto: `Saem junto ${plural(itens.visitas.length, 'visita', 'visitas')}, ${plural(itens.pendencias.length, 'pendência', 'pendências')} e ${plural(itens.fotos.length, 'foto', 'fotos')}. Não dá para desfazer.`,
      confirmar: 'Excluir',
      perigo: true,
    });
    if (!ok) return;
    ir('obras');
    executar([
      ...itens.fotos.map((fid) => ({ op: 'excluir' as const, colecao: 'fotos' as const, id: fid })),
      ...itens.pendencias.map((pid) => ({ op: 'excluir' as const, colecao: 'pendencias' as const, id: pid })),
      ...itens.visitas.map((vid) => ({ op: 'excluir' as const, colecao: 'visitas' as const, id: vid })),
      { op: 'excluir', colecao: 'obras', id: obra.id },
    ]);
  };

  return (
    <div className="obra">
      <section className="cartao obra-cabecalho">
        <div className="obra-titulo">
          <h2>{cliente?.nome ?? 'Cliente removido'}</h2>
          <Selo status={status.get(obra.id)!} />
        </div>
        <div className="linha-acao">
          <Icone nome="mapa" tamanho={18} />
          <span>{endereco || 'Sem endereço'}{obra.cep && <span className="suave"> · CEP {obra.cep}</span>}</span>
        </div>
        {cliente?.telefone && (
          <div className="linha-acao">
            <Icone nome="telefone" tamanho={18} />
            <span>{cliente.telefone}</span>
          </div>
        )}
        <div className="acoes-contato">
          {endereco && <a className="botao pequeno" href={linkMapa(`${endereco}, RS`)} target="_blank" rel="noreferrer"><Icone nome="mapa" tamanho={16} /> Mapa</a>}
          {cliente?.telefone && <a className="botao pequeno" href={linkTelefone(cliente.telefone)}><Icone nome="telefone" tamanho={16} /> Ligar</a>}
          {cliente?.telefone && <a className="botao pequeno" href={linkWhatsApp(cliente.telefone)} target="_blank" rel="noreferrer"><Icone nome="whatsapp" tamanho={16} /> WhatsApp</a>}
        </div>
      </section>

      <div className="obra-colunas">
      <div className="obra-col">
      <section className="cartao">
        <h3 className="secao-titulo">Dados</h3>
        <dl className="dados">
          <div><dt>Cômodos</dt><dd>{obra.comodos}</dd></div>
          <div><dt>Contrato</dt><dd>{formatarData(obra.data_contrato)}</dd></div>
          <div><dt>Montagem</dt><dd>{formatarData(obra.data_montagem)}</dd></div>
          <div><dt>Montador</dt><dd>{nomeMontador(montadores, obra.montador_id)}</dd></div>
          {obra.observacao && <div className="dados-largo"><dt>Observação</dt><dd>{obra.observacao}</dd></div>}
        </dl>
      </section>

      <SecaoVisitas obra={obra} />
      </div>
      <div className="obra-col">
      <SecaoPendencias obra={obra} />
      <SecaoFotos obra={obra} />
      </div>
      </div>

      {computador && (
        <section className="obra-excluir">
          <button className="botao perigo-texto" onClick={excluirObra}><Icone nome="lixeira" tamanho={18} /> Excluir obra</button>
        </section>
      )}
    </div>
  );
}

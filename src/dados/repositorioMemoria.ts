// Implementação de exemplo: dados em memória, gravados no localStorage
// para sobreviverem ao recarregar a página. Cada operação tem atraso simulado de 300 a 600 ms.
import type { Colecoes, Foto, Id, NomeColecao } from './tipos';
import type { EnderecoCep, OpcoesEnvioFoto, Repositorio } from './repositorio';
import { novoId } from './repositorio';
import { criarDadosExemplo, type DadosExemplo } from './exemplo';

const CHAVE_DADOS = 'tpv.dados.v2'; // v2: dados de exemplo com várias visitas por dia
const CHAVE_SESSAO = 'tpv.sessao';

const esperar = (ms = 300 + Math.random() * 300) => new Promise((r) => setTimeout(r, ms));
const copiar = <T>(v: T): T => JSON.parse(JSON.stringify(v));

export class RepositorioMemoria implements Repositorio {
  private dados: DadosExemplo;

  constructor() {
    this.dados = this.carregar();
  }

  private carregar(): DadosExemplo {
    try {
      localStorage.removeItem('tpv.dados.v1');
      const salvo = localStorage.getItem(CHAVE_DADOS);
      if (salvo) return JSON.parse(salvo);
    } catch {
      /* dados corrompidos: recomeça */
    }
    const novos = criarDadosExemplo();
    this.dados = novos;
    this.salvar();
    return novos;
  }

  private salvar() {
    try {
      localStorage.setItem(CHAVE_DADOS, JSON.stringify(this.dados));
    } catch {
      // Sem espaço: guarda as fotos enviadas só com a miniatura e tenta de novo.
      const enxuto = { ...this.dados, fotos: this.dados.fotos.map((f) => ({ ...f, url: f.miniatura_url })) };
      localStorage.setItem(CHAVE_DADOS, JSON.stringify(enxuto));
    }
  }

  private lista<C extends NomeColecao>(colecao: C): Colecoes[C][] {
    return this.dados[colecao] as unknown as Colecoes[C][];
  }

  async listar<C extends NomeColecao>(colecao: C) {
    await esperar();
    return copiar(this.lista(colecao));
  }

  async obter<C extends NomeColecao>(colecao: C, id: Id) {
    await esperar();
    const item = this.lista(colecao).find((i) => i.id === id);
    return item ? copiar(item) : null;
  }

  async inserir<C extends NomeColecao>(colecao: C, item: Omit<Colecoes[C], 'id'> & { id?: Id }) {
    await esperar();
    const novo = { ...item, id: item.id ?? novoId() } as Colecoes[C];
    this.lista(colecao).push(copiar(novo));
    this.salvar();
    return copiar(novo);
  }

  async atualizar<C extends NomeColecao>(colecao: C, id: Id, campos: Partial<Colecoes[C]>) {
    await esperar();
    const lista = this.lista(colecao);
    const i = lista.findIndex((x) => x.id === id);
    if (i < 0) throw new Error('Registro não encontrado.');
    lista[i] = { ...lista[i], ...copiar(campos), id };
    this.salvar();
    return copiar(lista[i]);
  }

  async excluir(colecao: NomeColecao, id: Id) {
    await esperar();
    const lista = this.dados[colecao] as { id: Id }[];
    const i = lista.findIndex((x) => x.id === id);
    if (i >= 0) lista.splice(i, 1);
    this.salvar();
  }

  async enviarFoto(obraId: Id, comodo: string, arquivo: Blob, opcoes: OpcoesEnvioFoto = {}): Promise<Foto> {
    // Simula o progresso do envio.
    for (let p = 0.1; p < 1; p += 0.15 + Math.random() * 0.1) {
      opcoes.aoProgredir?.(Math.min(p, 0.95));
      await esperar(120 + Math.random() * 180);
    }
    const url = await blobParaDataUrl(arquivo);
    const miniatura_url = await gerarMiniatura(url, 360);
    const foto: Foto = {
      id: novoId('f'),
      obra_id: obraId,
      comodo,
      montador_id: opcoes.montadorId ?? null,
      url,
      miniatura_url,
      criada_em: new Date().toISOString(),
    };
    this.dados.fotos.push(foto);
    this.salvar();
    opcoes.aoProgredir?.(1);
    return copiar(foto);
  }

  async entrar(senha: string) {
    await esperar();
    // Modo de exemplo: qualquer senha entra. No banco real, verificar aqui.
    const ok = senha.length > 0;
    if (ok) localStorage.setItem(CHAVE_SESSAO, '1');
    return ok;
  }

  async sair() {
    localStorage.removeItem(CHAVE_SESSAO);
  }

  sessaoAtiva() {
    return localStorage.getItem(CHAVE_SESSAO) === '1';
  }

  async buscarCep(_cep: string): Promise<EnderecoCep | null> {
    // Ponto de encaixe: no banco real, consultar um serviço de CEP aqui.
    return null;
  }

  async restaurarExemplo() {
    await esperar();
    this.dados = criarDadosExemplo();
    this.salvar();
  }
}

function blobParaDataUrl(blob: Blob): Promise<string> {
  return new Promise((ok, erro) => {
    const leitor = new FileReader();
    leitor.onload = () => ok(String(leitor.result));
    leitor.onerror = () => erro(new Error('Não foi possível ler a foto.'));
    leitor.readAsDataURL(blob);
  });
}

function gerarMiniatura(url: string, lado: number): Promise<string> {
  return new Promise((ok) => {
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, lado / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * escala);
      c.height = Math.round(img.height * escala);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      ok(c.toDataURL('image/jpeg', 0.6));
    };
    img.onerror = () => ok(url);
    img.src = url;
  });
}
